'use client';
// ฟอร์มวัด (แอดมิน) — เพิ่ม/แก้ไข · ตามแบบร่างที่ผู้ใช้เห็นชอบ 14 ธ.ค. 2026
// 1 ข้อมูลวัด+ที่ตั้ง (LocationField ตัวเดียวกับฟอร์มงาน) · 2 ข้อตกลง · 3 สิ่งที่วัดช่วยได้ · 4 ค่าใช้จ่าย · 5 เรื่องราว/วิดีโอ (ลิงก์) · 6 ผู้ติดต่อ (+ยินยอมแสดงเบอร์) · เผยแพร่
import { useEffect, useRef, useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { Check, ImagePlus, Plus, Trash2, X } from 'lucide-react';
import { toast } from 'react-hot-toast';
import LocationField from '@/app/activity/components/LocationField';
import type { PinValue } from '@/app/activity/components/LocationPicker';
import type { RegionData } from '@/app/types/region';
import { prepareUpload } from '@/app/lib/prepareUpload';
import { MAX_LINK_TITLE, MAX_URL } from '@/app/lib/activityLinks';
import {
  CONTACT_ROLES,
  COST_UNITS,
  SERVICE_TERMS,
  TEMPLE_AGREEMENTS,
  TEMPLE_LIMITS,
  TEMPLE_SERVICES,
  type CostUnit,
  type ServiceTerms,
  type TempleAgreement,
  type TempleCost,
  type TempleLink,
  type TempleService,
} from '@/app/lib/temples';

export interface TempleInitial {
  id: number;
  name: string;
  district: string;
  amphoe: string;
  province: string;
  pin: PinValue | null;
  agreements: TempleAgreement[];
  agreementNote: string | null;
  services: TempleService[];
  costs: TempleCost[];
  about: string | null;
  links: TempleLink[];
  contactName: string | null;
  contactRole: string | null;
  contactPhone: string | null;
  contactLine: string | null;
  contactPublic: boolean;
  contactConsentNote: string | null;
  isPublished: boolean;
  photos: number[];
}

type ServiceRow = { key: string; label: string; on: boolean; terms: ServiceTerms; note: string };
type CostRow = { label: string; amount: string; unit: CostUnit };

const inputCls =
  'h-11 w-full rounded-xl border border-gray-300 px-3 text-base text-gray-900 focus:border-gray-900 focus:outline-none focus:ring-1 focus:ring-gray-900';
const smallInput =
  'h-10 w-full min-w-0 rounded-lg border border-gray-300 px-2.5 text-sm text-gray-900 focus:border-gray-900 focus:outline-none focus:ring-1 focus:ring-gray-900 disabled:border-gray-200 disabled:bg-gray-50';
const card = 'rounded-2xl border border-gray-200 bg-white p-5 sm:p-6';

function regionOf(t: TempleInitial): RegionData {
  return { district: t.district, amphoe: t.amphoe, province: t.province, zipcode: '', district_code: 0, amphoe_code: 0, province_code: 0, zone: '' };
}

function initialServices(saved: TempleService[]): ServiceRow[] {
  const rows: ServiceRow[] = TEMPLE_SERVICES.map((p) => {
    const s = saved.find((x) => x.key === p.key);
    return { key: p.key, label: p.label, on: !!s, terms: s?.terms ?? p.terms, note: s?.note ?? '' };
  });
  for (const s of saved.filter((x) => x.key === 'custom')) rows.push({ key: 'custom', label: s.label, on: true, terms: s.terms, note: s.note ?? '' });
  return rows;
}

/** ตัวอย่างในช่องหมายเหตุ เปลี่ยนตามเงื่อนไขที่เลือก — มีค่าใช้จ่าย = ชวนระบุจำนวนเงินเลย */
const NOTE_HINT: Record<ServiceTerms, string> = {
  free: 'เช่น ไม่เก็บค่าเมรุ',
  lend: 'เช่น เก้าอี้ 100 ตัว',
  donation: 'เช่น ทำบุญตามกำลัง',
  fee: 'ค่าใช้จ่าย เช่น 1,500 บาท',
  money: 'จำนวน เช่น 3,000 บาท',
};

export default function TempleForm({ initial }: { initial?: TempleInitial }) {
  const router = useRouter();
  const [hydrated, setHydrated] = useState(false);
  useEffect(() => setHydrated(true), []);

  const [name, setName] = useState(initial?.name ?? '');
  const [location, setLocation] = useState<RegionData | null>(initial ? regionOf(initial) : null);
  const [pin, setPin] = useState<PinValue | null>(initial?.pin ?? null);
  const [areaName, setAreaName] = useState(initial?.name ?? '');
  const [agreements, setAgreements] = useState<TempleAgreement[]>(initial?.agreements ?? ['no_alcohol']);
  const [agreementNote, setAgreementNote] = useState(initial?.agreementNote ?? '');
  const [services, setServices] = useState<ServiceRow[]>(() => initialServices(initial?.services ?? []));
  const [costs, setCosts] = useState<CostRow[]>(
    initial?.costs.length
      ? initial.costs.map((c) => ({ label: c.label, amount: c.amount == null ? '' : String(c.amount), unit: c.unit }))
      : [{ label: 'ค่าไฟ น้ำ ศาลา', amount: '', unit: 'night' }]
  );
  const [about, setAbout] = useState(initial?.about ?? '');
  const [links, setLinks] = useState<{ url: string; title: string }[]>(initial?.links.length ? initial.links.map((l) => ({ url: l.url, title: l.title })) : [{ url: '', title: '' }]);
  const [contactName, setContactName] = useState(initial?.contactName ?? '');
  const [contactRole, setContactRole] = useState(initial?.contactRole ?? CONTACT_ROLES[0]);
  const [contactPhone, setContactPhone] = useState(initial?.contactPhone ?? '');
  const [contactLine, setContactLine] = useState(initial?.contactLine ?? '');
  const [contactPublic, setContactPublic] = useState(initial?.contactPublic ?? false);
  const [consentNote, setConsentNote] = useState(initial?.contactConsentNote ?? '');
  const [isPublished, setIsPublished] = useState(initial?.isPublished ?? true);
  const [keptPhotos, setKeptPhotos] = useState<number[]>(initial?.photos ?? []);
  const [photos, setPhotos] = useState<{ file: File; url: string }[]>([]);
  const photosRef = useRef(photos);
  photosRef.current = photos;
  useEffect(() => () => photosRef.current.forEach((p) => URL.revokeObjectURL(p.url)), []);
  const photoInput = useRef<HTMLInputElement>(null);
  const [preparing, setPreparing] = useState(false);
  const [saving, setSaving] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [error, setError] = useState('');

  // ชื่อวัดว่าง + เลือกสถานที่จาก GISTDA ได้ชื่อมา → เติมให้
  const onAreaName = (v: string) => {
    setAreaName(v);
    if (!name.trim() && v) setName(v);
  };

  const addPhotos = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const picked = Array.from(e.target.files ?? []); // อ่านก่อนล้างค่า input
    e.target.value = '';
    if (!picked.length) return;
    const room = TEMPLE_LIMITS.photos - keptPhotos.length - photos.length;
    const take = picked.slice(0, Math.max(0, room));
    if (picked.length > take.length) setError(`แนบรูปได้ไม่เกิน ${TEMPLE_LIMITS.photos} รูป`);
    setPreparing(true);
    try {
      const ready = await Promise.all(take.map(prepareUpload));
      setPhotos((p) => [...p, ...ready.map((file) => ({ file, url: URL.createObjectURL(file) }))]);
    } catch {
      setError('เปิดรูปบางรูปไม่ได้ ลองเลือก JPG/PNG');
    } finally {
      setPreparing(false);
    }
  };

  const setService = (i: number, patch: Partial<ServiceRow>) => setServices((s) => s.map((r, j) => (j === i ? { ...r, ...patch } : r)));
  const setLink = (i: number, patch: Partial<{ url: string; title: string }>) => setLinks((s) => s.map((r, j) => (j === i ? { ...r, ...patch } : r)));
  const setCost = (i: number, patch: Partial<CostRow>) => setCosts((s) => s.map((r, j) => (j === i ? { ...r, ...patch } : r)));

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    if (!name.trim()) return setError('กรุณากรอกชื่อวัด');
    if (!location) return setError('กรุณาค้นหาและเลือกที่ตั้งวัด');
    if (contactPublic && !contactPhone.trim() && !contactLine.trim()) return setError('ติ๊กให้แสดงเบอร์แล้ว แต่ยังไม่ได้กรอกเบอร์โทรหรือ LINE');
    const data = {
      name: name.trim(),
      district: location.district,
      amphoe: location.amphoe,
      province: location.province,
      pin,
      agreements,
      agreementNote,
      services: services.filter((s) => s.on && s.label.trim()).map((s) => ({ key: s.key, label: s.label, terms: s.terms, note: s.note })),
      costs: costs.filter((c) => c.label.trim()).map((c) => ({ label: c.label, amount: c.amount.replace(/[,\s]/g, ''), unit: c.unit })),
      about,
      links: links.filter((l) => l.url.trim()),
      contactName,
      contactRole,
      contactPhone,
      contactLine,
      contactPublic,
      contactConsentNote: consentNote,
      isPublished,
    };
    const fd = new FormData();
    fd.set('data', JSON.stringify(data));
    photos.forEach((p) => fd.append('photos', p.file));
    if (initial) fd.set('removeFiles', JSON.stringify(initial.photos.filter((id) => !keptPhotos.includes(id))));
    setSaving(true);
    try {
      const r = await fetch(initial ? `/api/admin/temples/${initial.id}` : '/api/admin/temples', { method: initial ? 'PATCH' : 'POST', body: fd });
      const j = await r.json().catch(() => ({}));
      if (!r.ok) throw new Error(j.error || 'บันทึกไม่สำเร็จ');
      toast.success(initial ? 'บันทึกการแก้ไขแล้ว' : 'เพิ่มวัดแล้ว');
      router.push('/dashboard/temples');
      router.refresh();
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setSaving(false);
    }
  };

  const remove = async () => {
    if (!initial) return;
    if (!deleting) return setDeleting(true);
    const r = await fetch(`/api/admin/temples/${initial.id}`, { method: 'DELETE' });
    if (!r.ok) return setError('ลบไม่สำเร็จ');
    toast.success('ลบวัดแล้ว');
    router.push('/dashboard/temples');
    router.refresh();
  };

  return (
    <form onSubmit={submit} noValidate>
      <fieldset disabled={!hydrated} className="space-y-5">
        {/* 1 · ข้อมูลวัด */}
        <section className={card}>
          <h2 className="text-base font-semibold text-gray-900">1 · ข้อมูลวัด</h2>
          <div className="mt-4 space-y-4">
            <label className="block text-sm font-medium text-gray-900">
              ชื่อวัด
              <input value={name} onChange={(e) => setName(e.target.value)} placeholder="เช่น วัดบ้าน…" className={`mt-1.5 ${inputCls}`} maxLength={150} />
            </label>
            <div>
              <p className="text-sm font-medium text-gray-900">ที่ตั้ง</p>
              <p className="mb-1.5 text-xs text-gray-500">ค้นหาชื่อวัด (GISTDA) · ปักหมุด · วางลิงก์ Google Maps — ไม่ปัก = จุดกลางตำบล</p>
              <LocationField location={location} pin={pin} areaName={areaName} onLocation={setLocation} onPin={setPin} onAreaName={onAreaName} />
            </div>
            <div>
              <p className="text-sm font-medium text-gray-900">
                รูปวัด / ศาลา <span className="font-normal text-gray-500">(ไม่บังคับ ≤{TEMPLE_LIMITS.photos} รูป · ขึ้นแผนที่สาธารณะ)</span>
              </p>
              <div className="mt-2 flex flex-wrap gap-2">
                {keptPhotos.map((id) => (
                  <div key={id} className="relative h-24 w-32 overflow-hidden rounded-xl border border-gray-200">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={`/api/temple-files/${id}`} alt="" className="h-full w-full object-cover" />
                    <button type="button" aria-label="ลบรูปนี้" onClick={() => setKeptPhotos((k) => k.filter((x) => x !== id))} className="absolute right-1 top-1 rounded-full bg-white/90 p-1 text-gray-900 hover:bg-white">
                      <X className="w-3.5 h-3.5" />
                    </button>
                  </div>
                ))}
                {photos.map((p, i) => (
                  <div key={p.url} className="relative h-24 w-32 overflow-hidden rounded-xl border border-gray-200">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={p.url} alt="" className="h-full w-full object-cover" />
                    <button
                      type="button"
                      aria-label="ลบรูปนี้"
                      onClick={() => {
                        URL.revokeObjectURL(p.url);
                        setPhotos((s) => s.filter((_, j) => j !== i));
                      }}
                      className="absolute right-1 top-1 rounded-full bg-white/90 p-1 text-gray-900 hover:bg-white"
                    >
                      <X className="w-3.5 h-3.5" />
                    </button>
                  </div>
                ))}
                {keptPhotos.length + photos.length < TEMPLE_LIMITS.photos && (
                  <button
                    type="button"
                    onClick={() => photoInput.current?.click()}
                    className="flex h-24 w-32 flex-col items-center justify-center gap-1 rounded-xl border border-dashed border-gray-300 text-xs text-gray-600 hover:bg-gray-50"
                  >
                    <ImagePlus className="w-5 h-5" />
                    {preparing ? 'กำลังเตรียมรูป…' : 'เพิ่มรูป'}
                  </button>
                )}
              </div>
              <input ref={photoInput} type="file" accept="image/*,.heic,.heif" multiple hidden onChange={addPhotos} />
            </div>
          </div>
        </section>

        {/* 2 · ข้อตกลง */}
        <section className={card}>
          <h2 className="text-base font-semibold text-gray-900">2 · ข้อตกลงของวัด</h2>
          <div className="mt-3 flex flex-wrap gap-2">
            {(Object.keys(TEMPLE_AGREEMENTS) as TempleAgreement[]).map((k) => {
              const on = agreements.includes(k);
              return (
                <button
                  key={k}
                  type="button"
                  aria-pressed={on}
                  onClick={() => setAgreements((a) => (on ? a.filter((x) => x !== k) : [...a, k]))}
                  className={`inline-flex min-h-10 items-center gap-1.5 rounded-full px-4 text-sm ${on ? 'border border-gray-900 bg-gray-900 text-white' : 'border border-gray-300 text-gray-900 hover:bg-gray-50'}`}
                >
                  {on && <Check className="w-4 h-4" />}
                  {TEMPLE_AGREEMENTS[k]}
                </button>
              );
            })}
          </div>
          <label className="mt-4 block text-sm font-medium text-gray-900">
            รายละเอียดข้อตกลง <span className="font-normal text-gray-500">(ไม่บังคับ)</span>
            <input value={agreementNote} onChange={(e) => setAgreementNote(e.target.value)} maxLength={255} placeholder="เช่น ตกลงร่วมกับกรรมการหมู่บ้านตั้งแต่ปี 2567" className={`mt-1.5 ${inputCls}`} />
          </label>
        </section>

        {/* 3 · สิ่งที่วัดช่วยได้ */}
        <section className={card}>
          <h2 className="text-base font-semibold text-gray-900">3 · สิ่งที่วัดช่วยญาติโยมได้</h2>
          <p className="mt-1 text-sm text-gray-500">ติ๊กรายการที่วัดมี แล้วเลือกเงื่อนไข — รายการที่ไม่ติ๊กจะไม่แสดง</p>
          <div className="mt-3 divide-y divide-gray-100 rounded-xl border border-gray-200">
            {services.map((s, i) => (
              <div key={`${s.key}-${i}`} className="grid grid-cols-[auto_minmax(0,1fr)] items-center gap-x-3 gap-y-2 p-3 sm:grid-cols-[auto_minmax(0,1fr)_170px_minmax(0,1fr)]">
                <input type="checkbox" checked={s.on} onChange={(e) => setService(i, { on: e.target.checked })} aria-label={s.label || 'รายการอื่น'} className="h-5 w-5 accent-gray-900" />
                {s.key === 'custom' ? (
                  <input value={s.label} onChange={(e) => setService(i, { label: e.target.value })} placeholder="ชื่อรายการ" maxLength={60} className={smallInput} />
                ) : (
                  <span className={`text-sm ${s.on ? 'text-gray-900' : 'text-gray-500'}`}>{s.label}</span>
                )}
                <select value={s.terms} disabled={!s.on} onChange={(e) => setService(i, { terms: e.target.value as ServiceTerms })} aria-label={`เงื่อนไข ${s.label}`} className={`${smallInput} col-start-2 sm:col-start-auto`}>
                  {(Object.keys(SERVICE_TERMS) as ServiceTerms[]).map((t) => (
                    <option key={t} value={t}>
                      {SERVICE_TERMS[t]}
                    </option>
                  ))}
                </select>
                <input value={s.note} disabled={!s.on} onChange={(e) => setService(i, { note: e.target.value })} placeholder={NOTE_HINT[s.terms]} maxLength={120} aria-label={`หมายเหตุ ${s.label}`} className={`${smallInput} col-start-2 sm:col-start-auto`} />
              </div>
            ))}
          </div>
          <button
            type="button"
            onClick={() => setServices((s) => [...s, { key: 'custom', label: '', on: true, terms: 'lend', note: '' }])}
            disabled={services.length >= TEMPLE_SERVICES.length + 8}
            className="mt-3 inline-flex min-h-10 items-center gap-1.5 rounded-full border border-gray-300 px-4 text-sm text-gray-900 hover:bg-gray-50"
          >
            <Plus className="w-4 h-4" /> เพิ่มรายการอื่น
          </button>
        </section>

        {/* 4 · ค่าใช้จ่าย */}
        <section className={card}>
          <h2 className="text-base font-semibold text-gray-900">4 · ค่าใช้จ่ายโดยประมาณ (วัดแจ้ง)</h2>
          <p className="mt-1 text-sm text-gray-500">เว้นจำนวนเงินว่าง = “ตามศรัทธา” · ค่าใช้จ่ายจริงคำนวณเองจากหมุดครอบครัวที่เลือกวัดนี้</p>
          <div className="mt-3 space-y-2">
            {costs.map((c, i) => (
              <div key={i} className="grid grid-cols-[minmax(0,1fr)_44px] gap-2 sm:grid-cols-[minmax(0,2fr)_minmax(0,1fr)_minmax(0,1fr)_44px]">
                <input value={c.label} onChange={(e) => setCost(i, { label: e.target.value })} placeholder="รายการ" maxLength={80} aria-label="รายการ" className={smallInput} />
                <button type="button" onClick={() => setCosts((s) => s.filter((_, j) => j !== i))} aria-label="ลบรายการ" className="row-span-2 flex h-10 items-center justify-center rounded-lg border border-gray-200 text-gray-600 hover:bg-gray-50 sm:order-last sm:row-span-1">
                  <Trash2 className="w-4 h-4" />
                </button>
                <div className="grid grid-cols-2 gap-2 sm:contents">
                  <input value={c.amount} onChange={(e) => setCost(i, { amount: e.target.value })} inputMode="numeric" placeholder="ตามศรัทธา" aria-label="จำนวนเงิน (บาท)" className={`${smallInput} tabular-nums`} />
                  <select value={c.unit} onChange={(e) => setCost(i, { unit: e.target.value as CostUnit })} aria-label="หน่วย" className={smallInput}>
                    {(Object.keys(COST_UNITS) as CostUnit[]).map((u) => (
                      <option key={u} value={u}>
                        {COST_UNITS[u]}
                      </option>
                    ))}
                  </select>
                </div>
              </div>
            ))}
          </div>
          <button
            type="button"
            onClick={() => setCosts((s) => [...s, { label: '', amount: '', unit: 'event' }])}
            disabled={costs.length >= TEMPLE_LIMITS.costs}
            className="mt-3 inline-flex min-h-10 items-center gap-1.5 rounded-full border border-gray-300 px-4 text-sm text-gray-900 hover:bg-gray-50"
          >
            <Plus className="w-4 h-4" /> เพิ่มรายการ
          </button>
        </section>

        {/* 5 · เรื่องราวและวิดีโอ */}
        <section className={card}>
          <h2 className="text-base font-semibold text-gray-900">
            5 · เรื่องราวและวิดีโอ <span className="font-normal text-gray-500">(ไม่บังคับ)</span>
          </h2>
          <label className="mt-4 block text-sm font-medium text-gray-900">
            ข้อมูลเพิ่มเติมเกี่ยวกับวัด <span className="font-normal text-gray-500">(ไม่บังคับ ≤{TEMPLE_LIMITS.about.toLocaleString()} ตัวอักษร)</span>
            <textarea value={about} onChange={(e) => setAbout(e.target.value)} rows={3} className="mt-1.5 w-full rounded-xl border border-gray-300 p-3 text-base text-gray-900 focus:border-gray-900 focus:outline-none focus:ring-1 focus:ring-gray-900" />
            <span className={`mt-1 block text-right text-xs ${about.length > TEMPLE_LIMITS.about ? 'text-red-600' : 'text-gray-500'}`}>{about.length.toLocaleString()}/{TEMPLE_LIMITS.about.toLocaleString()}</span>
          </label>
          <p className="mt-2 text-sm font-medium text-gray-900">
            ลิงก์เรื่องราว <span className="font-normal text-gray-500">(≤{TEMPLE_LIMITS.links} ลิงก์ · YouTube เล่นในแผงวัดบนแผนที่ได้เลย · Facebook/TikTok/ข่าว = ปุ่มเปิดลิงก์)</span>
          </p>
          <div className="mt-2 space-y-2">
            {links.map((l, i) => (
              <div key={i} className="grid grid-cols-[minmax(0,1fr)_44px] gap-2 sm:grid-cols-[minmax(0,3fr)_minmax(0,2fr)_44px]">
                <input value={l.url} onChange={(e) => setLink(i, { url: e.target.value })} inputMode="url" placeholder="วางลิงก์ เช่น https://youtu.be/…" maxLength={MAX_URL} aria-label={`ลิงก์ที่ ${i + 1}`} className={smallInput} />
                <button type="button" onClick={() => setLinks((s) => s.filter((_, j) => j !== i))} aria-label="ลบลิงก์" className="row-span-2 flex h-10 items-center justify-center rounded-lg border border-gray-200 text-gray-600 hover:bg-gray-50 sm:order-last sm:row-span-1">
                  <Trash2 className="w-4 h-4" />
                </button>
                <input value={l.title} onChange={(e) => setLink(i, { title: e.target.value })} placeholder="ชื่อเรื่อง เช่น คุยกับพระอาจารย์" maxLength={MAX_LINK_TITLE} aria-label={`ชื่อเรื่องของลิงก์ที่ ${i + 1}`} className={smallInput} />
              </div>
            ))}
          </div>
          <button
            type="button"
            onClick={() => setLinks((s) => [...s, { url: '', title: '' }])}
            disabled={links.length >= TEMPLE_LIMITS.links}
            className="mt-3 inline-flex min-h-10 items-center gap-1.5 rounded-full border border-gray-300 px-4 text-sm text-gray-900 hover:bg-gray-50 disabled:opacity-50"
          >
            <Plus className="w-4 h-4" /> เพิ่มลิงก์
          </button>
        </section>

        {/* 6 · ผู้ติดต่อ */}
        <section className={card}>
          <h2 className="text-base font-semibold text-gray-900">
            6 · ผู้ติดต่อปรึกษา <span className="font-normal text-gray-500">(ไม่บังคับ)</span>
          </h2>
          <div className="mt-4 grid gap-4 sm:grid-cols-2">
            <label className="block text-sm font-medium text-gray-900">
              ชื่อ
              <input value={contactName} onChange={(e) => setContactName(e.target.value)} maxLength={120} className={`mt-1.5 ${inputCls}`} />
            </label>
            <label className="block text-sm font-medium text-gray-900">
              บทบาท
              <select value={contactRole} onChange={(e) => setContactRole(e.target.value)} className={`mt-1.5 ${inputCls}`}>
                {CONTACT_ROLES.map((r) => (
                  <option key={r}>{r}</option>
                ))}
              </select>
            </label>
            <label className="block text-sm font-medium text-gray-900">
              เบอร์โทร
              <input type="tel" value={contactPhone} onChange={(e) => setContactPhone(e.target.value)} maxLength={40} className={`mt-1.5 ${inputCls}`} />
            </label>
            <label className="block text-sm font-medium text-gray-900">
              LINE
              <input value={contactLine} onChange={(e) => setContactLine(e.target.value)} maxLength={60} className={`mt-1.5 ${inputCls}`} />
            </label>
          </div>
          <label className={`mt-4 flex cursor-pointer items-start gap-3 rounded-xl border p-4 text-sm ${contactPublic ? 'border-gray-900' : 'border-gray-300'}`}>
            <input type="checkbox" checked={contactPublic} onChange={(e) => setContactPublic(e.target.checked)} className="mt-0.5 h-5 w-5 shrink-0 accent-gray-900" />
            <span>
              <span className="font-semibold text-gray-900">วัดยินยอมให้แสดงเบอร์/LINE นี้บนแผนที่สาธารณะ</span>
              <span className="mt-0.5 block text-gray-600">ไม่ติ๊ก = เก็บไว้ให้แอดมินเห็นเท่านั้น หน้าแผนที่จะแสดง “ติดต่อผ่านเครือข่ายงดเหล้า” แทน</span>
            </span>
          </label>
          <label className="mt-4 block text-sm font-medium text-gray-900">
            ได้รับความยินยอมจาก / วันที่ <span className="font-normal text-gray-500">(แอดมินเห็นเท่านั้น)</span>
            <input value={consentNote} onChange={(e) => setConsentNote(e.target.value)} maxLength={255} placeholder="เช่น พระครู… อนุญาตทางโทรศัพท์ 10 ธ.ค. 2569" className={`mt-1.5 ${inputCls}`} />
          </label>
        </section>

        {/* เผยแพร่ + บันทึก */}
        <section className={`${card} flex flex-wrap items-center gap-3`}>
          <label className="flex min-w-[240px] flex-1 cursor-pointer items-center gap-3 text-sm">
            <input type="checkbox" checked={isPublished} onChange={(e) => setIsPublished(e.target.checked)} className="h-5 w-5 accent-gray-900" />
            <span>
              <span className="font-semibold text-gray-900">เผยแพร่บนแผนที่</span>
              <span className="text-gray-600"> · ไม่ติ๊ก = เก็บเป็นร่าง</span>
            </span>
          </label>
          {initial && (
            <button type="button" onClick={remove} className={`inline-flex min-h-11 items-center gap-1.5 rounded-full px-4 text-sm ${deleting ? 'bg-red-600 text-white hover:bg-red-700' : 'border border-gray-300 text-gray-900 hover:bg-gray-50'}`}>
              <Trash2 className="w-4 h-4" /> {deleting ? 'กดอีกครั้งเพื่อลบ' : 'ลบวัด'}
            </button>
          )}
          <Link href="/dashboard/temples" className="inline-flex min-h-11 items-center rounded-full border border-gray-300 px-5 text-sm text-gray-900 hover:bg-gray-50">
            ยกเลิก
          </Link>
          <button type="submit" disabled={saving || preparing} className="inline-flex min-h-11 items-center rounded-full bg-gray-900 px-6 text-sm font-semibold text-white hover:bg-gray-700 disabled:opacity-60">
            {saving ? 'กำลังบันทึก…' : 'บันทึก'}
          </button>
          {error && (
            <p role="alert" className="w-full text-sm text-red-700">
              {error}
            </p>
          )}
        </section>
      </fieldset>
    </form>
  );
}
