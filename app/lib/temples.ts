// app/lib/temples.ts — วัดในเครือข่ายงานศพปลอดเหล้า (ตาราง Temple) ใช้ร่วม client/server (ไม่ import prisma)
// แอดมินลงข้อมูล (ผู้ใช้ตัดสินใจ 14 ธ.ค. 2026) · ขึ้น /map เมื่อเผยแพร่ · เบอร์/LINE สาธารณะเฉพาะ contactPublic (วัดยินยอม)
// ค่าใช้จ่ายจริง = จากหมุดครอบครัวที่เลือกวัดนี้ (FuneralPin.templeId) — ไม่ใช่ราคาที่วัดกำหนด

/** ข้อตกลงของวัด (ชิปติ๊ก) */
export const TEMPLE_AGREEMENTS = {
  no_alcohol: 'ไม่เลี้ยงเหล้าในเขตวัด',
  no_gambling: 'ไม่เล่นการพนัน',
  less_takeaway: 'ลดของห่อ',
  fewer_nights: 'จำกัดจำนวนคืน',
  less_cost: 'ลดค่าใช้จ่าย',
} as const;
export type TempleAgreement = keyof typeof TEMPLE_AGREEMENTS;

/** สิ่งที่วัดช่วยญาติโยมได้ — รายการตั้งต้น (เพิ่มรายการอื่นเองได้ key = custom + label) */
export const TEMPLE_SERVICES = [
  { key: 'sala', label: 'ศาลาบำเพ็ญกุศล', terms: 'free' },
  { key: 'crematorium', label: 'เมรุ / ฌาปนกิจ', terms: 'donation' },
  { key: 'cooler', label: 'ตู้เย็นเก็บศพ', terms: 'lend' },
  { key: 'tent', label: 'เต็นท์ โต๊ะ เก้าอี้', terms: 'lend' },
  { key: 'kitchen', label: 'ภาชนะ ชุดครัว', terms: 'lend' },
  { key: 'coffin', label: 'หีบศพ', terms: 'fee' },
  { key: 'hearse', label: 'รถรับ-ส่งศพ', terms: 'lend' },
  { key: 'fund', label: 'กองทุนช่วยงานศพ', terms: 'money' },
] as const;

/** เงื่อนไขของแต่ละบริการ · free/lend = ช่วยลดรายจ่าย (สีเขียวบนแผง) */
export const SERVICE_TERMS = {
  free: 'ไม่เก็บค่าใช้จ่าย',
  lend: 'ให้ยืม',
  donation: 'ตามศรัทธา',
  fee: 'มีค่าใช้จ่าย',
  money: 'ช่วยเป็นเงิน',
} as const;
export type ServiceTerms = keyof typeof SERVICE_TERMS;
export const HELPFUL_TERMS: ServiceTerms[] = ['free', 'lend', 'money'];

export const COST_UNITS = {
  night: 'ต่อคืน',
  monk_night: 'ต่อรูป/คืน',
  event: 'ต่องาน',
  item: 'ต่อชุด',
} as const;
export type CostUnit = keyof typeof COST_UNITS;

export const CONTACT_ROLES = ['ไวยาวัจกร', 'สำนักงานวัด', 'กรรมการวัด', 'เจ้าอาวาส', 'ผู้ประสานงาน'] as const;

export const TEMPLE_LIMITS = { photos: 5, fileMB: 15, services: 20, costs: 20, about: 1000 } as const;

export interface TempleService {
  key: string; // คีย์ใน TEMPLE_SERVICES หรือ custom
  label: string;
  terms: ServiceTerms;
  note: string | null;
}
export interface TempleCost {
  label: string;
  amount: number | null; // null = ตามศรัทธา
  unit: CostUnit;
}

/** ข้อมูลวัดที่ส่งออกสาธารณะได้ (แผนที่) — ไม่มีเบอร์ถ้าวัดไม่ยินยอม ไม่มีบันทึกความยินยอม/ผู้ลงข้อมูล */
export interface PublicTemple {
  id: number;
  name: string;
  district: string;
  amphoe: string;
  province: string;
  latitude: number;
  longitude: number;
  agreements: TempleAgreement[];
  agreementNote: string | null;
  services: TempleService[];
  costs: TempleCost[];
  about: string | null;
  /** null = วัดไม่ได้ให้ช่องทางติดต่อสาธารณะ → "ติดต่อผ่านเครือข่าย" */
  contact: { name: string | null; role: string | null; phone: string | null; line: string | null } | null;
  photos: number[];
  updatedAt: string;
  /** จากหมุดครอบครัวที่เลือกวัดนี้ */
  familyCount: number;
  /** มัธยฐานค่าใช้จ่ายจริง (เฉพาะหมุดที่กรอกค่าใช้จ่าย) */
  medianCost: number | null;
  costCount: number;
}

export const PUBLIC_TEMPLE_SELECT = {
  id: true,
  name: true,
  district: true,
  amphoe: true,
  province: true,
  latitude: true,
  longitude: true,
  agreements: true,
  agreementNote: true,
  services: true,
  costs: true,
  about: true,
  contactName: true,
  contactRole: true,
  contactPhone: true,
  contactLine: true,
  contactPublic: true,
  updatedAt: true,
  files: { select: { id: true }, orderBy: { id: 'asc' } },
  funeralPins: { where: { hidden: false }, select: { totalCost: true } },
} as const;

type TempleRow = {
  id: number;
  name: string;
  district: string;
  amphoe: string;
  province: string;
  latitude: number;
  longitude: number;
  agreements: unknown;
  agreementNote: string | null;
  services: unknown;
  costs: unknown;
  about: string | null;
  contactName: string | null;
  contactRole: string | null;
  contactPhone: string | null;
  contactLine: string | null;
  contactPublic: boolean;
  updatedAt: Date;
  files: { id: number }[];
  funeralPins: { totalCost: number | null }[];
};

export function median(xs: number[]): number | null {
  if (xs.length === 0) return null;
  const s = [...xs].sort((a, b) => a - b);
  const m = s.length >> 1;
  return s.length % 2 ? s[m] : Math.round((s[m - 1] + s[m]) / 2);
}

export function cleanAgreements(v: unknown): TempleAgreement[] {
  return Array.isArray(v) ? v.filter((x): x is TempleAgreement => typeof x === 'string' && Object.hasOwn(TEMPLE_AGREEMENTS, x)) : [];
}

export function cleanServices(v: unknown): TempleService[] {
  if (!Array.isArray(v)) return [];
  const out: TempleService[] = [];
  for (const raw of v) {
    if (!raw || typeof raw !== 'object') continue;
    const r = raw as Record<string, unknown>;
    const preset = TEMPLE_SERVICES.find((s) => s.key === r.key);
    const label = preset?.label ?? (typeof r.label === 'string' ? r.label.trim().slice(0, 60) : '');
    const terms = typeof r.terms === 'string' && Object.hasOwn(SERVICE_TERMS, r.terms) ? (r.terms as ServiceTerms) : null;
    if (!label || !terms) continue;
    const note = typeof r.note === 'string' ? r.note.trim().slice(0, 120) || null : null;
    out.push({ key: preset ? preset.key : 'custom', label, terms, note });
    if (out.length >= TEMPLE_LIMITS.services) break;
  }
  return out;
}

export function cleanCosts(v: unknown): TempleCost[] {
  if (!Array.isArray(v)) return [];
  const out: TempleCost[] = [];
  for (const raw of v) {
    if (!raw || typeof raw !== 'object') continue;
    const r = raw as Record<string, unknown>;
    const label = typeof r.label === 'string' ? r.label.trim().slice(0, 80) : '';
    if (!label) continue;
    const n = r.amount === '' || r.amount == null ? null : Number(r.amount);
    const amount = n != null && Number.isInteger(n) && n >= 0 && n <= 10_000_000 ? n : null;
    const unit = typeof r.unit === 'string' && Object.hasOwn(COST_UNITS, r.unit) ? (r.unit as CostUnit) : 'event';
    out.push({ label, amount, unit });
    if (out.length >= TEMPLE_LIMITS.costs) break;
  }
  return out;
}

export function toPublicTemple(t: TempleRow): PublicTemple {
  const costs = t.funeralPins.map((p) => p.totalCost).filter((x): x is number => x != null && x > 0);
  const hasContact = t.contactPublic && !!(t.contactPhone || t.contactLine);
  return {
    id: t.id,
    name: t.name,
    district: t.district,
    amphoe: t.amphoe,
    province: t.province,
    latitude: t.latitude,
    longitude: t.longitude,
    agreements: cleanAgreements(t.agreements),
    agreementNote: t.agreementNote,
    services: cleanServices(t.services),
    costs: cleanCosts(t.costs),
    about: t.about,
    contact: hasContact ? { name: t.contactName, role: t.contactRole, phone: t.contactPhone, line: t.contactLine } : null,
    photos: t.files.map((f) => f.id),
    updatedAt: t.updatedAt.toISOString(),
    familyCount: t.funeralPins.length,
    medianCost: median(costs),
    costCount: costs.length,
  };
}

/** ลิงก์โทรออก — ตัดทุกอย่างที่ไม่ใช่ตัวเลข/+ */
export const telHref = (phone: string) => `tel:${phone.replace(/[^\d+]/g, '')}`;
