// QA: วัดในเครือข่าย (14 ธ.ค. 2026) — แอดมินเพิ่มวัด (API + ฟอร์ม) → หมุดวัดบน /map → แผงข้าง → เบอร์แสดงเฉพาะวัดยินยอม
// → ครอบครัวเลือกวัดตอนปักหมุด → แผงวัดนับครอบครัว+มัธยฐาน → ลบทุกอย่างที่สร้างเองตอนจบ
// รัน: mkdir -p /tmp/sdn-qa && node ~/.claude/skills/browser-automation/browser.mjs http://localhost:3000/ --script scripts/qa/temples.mjs
const SHOT = '/tmp/sdn-qa';
const BASE = 'http://localhost:3000';
const AREA = { district: 'ในเมือง', amphoe: 'เมืองอุบลราชธานี', province: 'อุบลราชธานี' };
// PNG 1×1 สำหรับทดสอบรูป
const PNG = Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==', 'base64');

async function login(page, email) {
  await page.context().clearCookies();
  await page.goto(`${BASE}/auth/signin`, { waitUntil: 'domcontentloaded' });
  await page.fill('#email', email);
  await page.fill('#password', '12345');
  await page.click('button[type=submit]');
  await page.waitForURL((u) => !u.pathname.includes('signin'), { timeout: 25000 }).catch(() => {});
}

const templeData = (over = {}) => ({
  name: 'วัดทดสอบ QA',
  ...AREA,
  pin: null,
  agreements: ['no_alcohol', 'less_takeaway'],
  agreementNote: 'ตกลงร่วมกับกรรมการหมู่บ้าน',
  services: [
    { key: 'sala', terms: 'free', note: '' },
    { key: 'tent', terms: 'lend', note: 'เก้าอี้ 100 ตัว' },
    { key: 'custom', label: 'ข้าวสารให้ยืม', terms: 'lend', note: '' },
  ],
  costs: [
    { label: 'ค่าไฟ น้ำ ศาลา', amount: '500', unit: 'night' },
    { label: 'ค่าเมรุ', amount: '', unit: 'event' },
  ],
  about: 'ข้อมูลทดสอบ',
  contactName: 'นายทดสอบ',
  contactRole: 'ไวยาวัจกร',
  contactPhone: '081-234-5678',
  contactLine: 'qa-line',
  contactPublic: false,
  contactConsentNote: 'ทดสอบ',
  isPublished: true,
  ...over,
});

async function openTemple(page, id) {
  await page.goto(`${BASE}/map?temple=${id}`, { waitUntil: 'domcontentloaded' });
  await page.waitForSelector('.sdn-temple-pin', { timeout: 25000 });
  await page.waitForSelector('aside[aria-label^="ข้อมูลวัดทดสอบ"]', { timeout: 10000 }).catch(() => {});
  await page.waitForTimeout(1500);
  return (await page.locator('aside[aria-label^="ข้อมูลวัดทดสอบ"]').innerText().catch(() => '')).replace(/\s+/g, ' ');
}

export default async function run(page) {
  const out = {};
  let templeId = null;
  let pinId = null;
  await page.setViewportSize({ width: 1440, height: 900 });
  try {
    // ── A. แอดมินเพิ่มวัดผ่าน API (ไม่ยินยอมแสดงเบอร์)
    await login(page, 'admin@test.sdn');
    const r = await page.request.post(`${BASE}/api/admin/temples`, {
      multipart: { data: JSON.stringify(templeData()), photos: { name: 'a.png', mimeType: 'image/png', buffer: PNG } },
    });
    const j = await r.json();
    out.A1_create = r.status();
    templeId = j.id;
    // member ห้ามเพิ่ม
    await login(page, 'somchai@test.sdn');
    const r2 = await page.request.post(`${BASE}/api/admin/temples`, { multipart: { data: JSON.stringify(templeData()) } });
    out.A2_memberForbidden = r2.status() === 403;

    // ── B. สาธารณะ (ไม่ login): หมุดวัด + แผงข้าง ไม่มีเบอร์
    await page.context().clearCookies();
    const pub = await openTemple(page, templeId);
    out.B1_panel = pub.includes('วัดทดสอบ QA');
    out.B2_services = /ศาลาบำเพ็ญกุศล ไม่เก็บค่าใช้จ่าย/.test(pub) && pub.includes('ข้าวสารให้ยืม');
    out.B3_costs = /500 บาท ต่อคืน/.test(pub) && pub.includes('ตามศรัทธา');
    out.B4_noPhone = !pub.includes('081-234-5678') && pub.includes('ยังไม่ได้เปิดเผยเบอร์');
    out.B5_noEditButton = !pub.includes('แก้ไขข้อมูลวัด');
    out.B6_legend = await page.getByText('วัดในเครือข่าย').first().isVisible();
    out.B7_photo = await page.locator('aside img').count();
    await page.screenshot({ path: `${SHOT}/temple-panel-public.png` });

    // ── C. แอดมินติ๊กยินยอม → เบอร์ขึ้น
    await login(page, 'admin@test.sdn');
    const r3 = await page.request.patch(`${BASE}/api/admin/temples/${templeId}`, {
      multipart: { data: JSON.stringify(templeData({ contactPublic: true })) },
    });
    out.C1_patch = r3.status();
    await page.context().clearCookies();
    const pub2 = await openTemple(page, templeId);
    out.C2_phoneShown = pub2.includes('081-234-5678') && pub2.includes('โทรปรึกษา');

    // ── D. ครอบครัวเลือกวัดตอนปักหมุด → แผงวัดนับ
    await login(page, 'somchai@test.sdn');
    const list = await (await page.request.get(`${BASE}/api/temples?province=${encodeURIComponent(AREA.province)}`)).json();
    out.D1_listed = list.temples.some((t) => t.id === templeId);
    const pr = await page.request.post(`${BASE}/api/pins`, {
      data: { relation: 'father', place: 'temple', templeId, ...AREA, answers: { days: '3', alcohol: 'none' }, totalCost: 42000 },
    });
    const pj = await pr.json();
    out.D2_pin = pr.status();
    pinId = pj.pin?.id ?? null;
    out.D3_pinTemple = pj.pin?.temple?.id === templeId;
    const pub3 = await openTemple(page, templeId);
    out.D4_family = /ปักหมุดแล้ว 1 ครอบครัว/.test(pub3) && pub3.includes('42,000');
    await page.screenshot({ path: `${SHOT}/temple-panel-member.png` });

    // ── E. หน้าแอดมิน + ฟอร์ม (จอใหญ่ + มือถือ)
    await login(page, 'admin@test.sdn');
    await page.goto(`${BASE}/dashboard/temples`, { waitUntil: 'networkidle' });
    out.E1_list = await page.getByText('วัดทดสอบ QA').first().isVisible();
    await page.screenshot({ path: `${SHOT}/temple-list.png`, fullPage: true });
    await page.goto(`${BASE}/dashboard/temples/${templeId}/edit`, { waitUntil: 'networkidle' });
    out.E2_editName = await page.locator('input').first().inputValue();
    await page.screenshot({ path: `${SHOT}/temple-edit.png`, fullPage: true });
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto(`${BASE}/dashboard/temples/new`, { waitUntil: 'networkidle' });
    out.E3_mobileOverflow = await page.evaluate(() => document.documentElement.scrollWidth > window.innerWidth + 1);
    await page.screenshot({ path: `${SHOT}/temple-new-mobile.png`, fullPage: true });
    await page.context().clearCookies();
    await openTemple(page, templeId);
    await page.screenshot({ path: `${SHOT}/temple-panel-mobile.png` });
  } finally {
    // ── ลบของทดสอบ
    await page.setViewportSize({ width: 1440, height: 900 });
    if (pinId) {
      await login(page, 'somchai@test.sdn');
      out.Z1_pinDeleted = (await page.request.delete(`${BASE}/api/pins/${pinId}`)).status();
    }
    if (templeId) {
      await login(page, 'admin@test.sdn');
      out.Z2_templeDeleted = (await page.request.delete(`${BASE}/api/admin/temples/${templeId}`)).status();
    }
  }
  return out;
}
