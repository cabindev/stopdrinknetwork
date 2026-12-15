// app/lib/templeServer.ts — อ่าน/ตรวจฟอร์มวัด + ไฟล์รูปวัด (server เท่านั้น) ใช้ร่วม POST/PATCH /api/admin/temples
// รูปเข้ารหัสใหม่ด้วย sharp (ลบ EXIF/GPS + ยืนยันว่าเป็นรูปจริง) เก็บ uploads/temples/<id>/ เสิร์ฟผ่าน /api/temple-files/[id]
import path from 'path';
import fs from 'fs/promises';
import sharp from 'sharp';
import type { NextRequest } from 'next/server';
import prisma from '@/app/lib/db';
import { UPLOAD_ROOT, filesFrom } from '@/app/lib/activityFiles';
import { findRegion } from '@/app/lib/regionLookup';
import { resolveCoords } from '@/app/lib/provinceGeo';
import { provinceHealthZones } from '@/app/utils/healthZones';
import { TEMPLE_LIMITS, cleanAgreements, cleanCosts, cleanLinks, cleanServices } from '@/app/lib/temples';

export class TempleInputError extends Error {}
const str = (v: unknown, max: number) => (typeof v === 'string' ? v.trim().slice(0, max) || null : null);
const IMAGE_IN = ['image/jpeg', 'image/png', 'image/webp', 'image/gif', 'image/heic', 'image/heif'];

/** multipart: `data` = JSON ของฟอร์ม + `photos` + `removeFiles` (JSON id[]) */
export async function readTempleRequest(req: NextRequest) {
  const fd = await req.formData().catch(() => null);
  if (!fd) throw new TempleInputError('ข้อมูลไม่ถูกต้อง');
  let body: Record<string, unknown> | null = null;
  try {
    body = JSON.parse(String(fd.get('data') ?? ''));
  } catch {
    body = null;
  }
  if (!body || typeof body !== 'object') throw new TempleInputError('ข้อมูลไม่ถูกต้อง');
  const photos = filesFrom(fd, 'photos');
  let removeFiles: number[] = [];
  try {
    const r = JSON.parse(String(fd.get('removeFiles') ?? '[]'));
    if (Array.isArray(r)) removeFiles = r.map(Number).filter((n) => Number.isInteger(n) && n > 0);
  } catch {
    /* ไม่มีรายการลบ */
  }
  for (const f of photos) {
    if (!IMAGE_IN.includes(f.type)) throw new TempleInputError(`"${f.name}" ไม่ใช่ไฟล์รูป`);
    if (f.size > TEMPLE_LIMITS.fileMB * 1024 * 1024) throw new TempleInputError(`"${f.name}" ใหญ่เกิน ${TEMPLE_LIMITS.fileMB}MB`);
  }
  return { body, photos, removeFiles };
}

/** ตรวจและแปลงช่องของฟอร์ม → ข้อมูลที่บันทึกได้ */
export function parseTempleFields(b: Record<string, unknown>) {
  const name = str(b.name, 150);
  if (!name) throw new TempleInputError('กรุณากรอกชื่อวัด');
  const district = str(b.district, 100) ?? '';
  const amphoe = str(b.amphoe, 100) ?? '';
  const province = str(b.province, 100) ?? '';
  if (!findRegion(district, amphoe, province)) throw new TempleInputError('กรุณาค้นหาและเลือกที่ตั้งวัด');

  const pin = (b.pin && typeof b.pin === 'object' ? b.pin : {}) as Record<string, unknown>;
  const c = resolveCoords({ source: String(pin.source ?? ''), lat: pin.lat ?? null, lng: pin.lng ?? null }, district, amphoe, province);
  if ('error' in c) throw new TempleInputError(c.error);
  if (c.latitude == null || c.longitude == null) throw new TempleInputError('ไม่พบพิกัดของตำบลนี้ กรุณาปักหมุดตำแหน่งวัด');

  const about = str(b.about, 4000);
  if (about && about.length > TEMPLE_LIMITS.about) throw new TempleInputError(`ข้อมูลเพิ่มเติมยาวเกิน ${TEMPLE_LIMITS.about.toLocaleString()} ตัวอักษร`);

  let links;
  try {
    links = cleanLinks(b.links, true);
  } catch (e) {
    throw new TempleInputError((e as Error).message);
  }

  const contactPhone = str(b.contactPhone, 40);
  if (contactPhone && !/^[\d\s+()-]{6,40}$/.test(contactPhone)) throw new TempleInputError('เบอร์โทรไม่ถูกต้อง');
  const contactLine = str(b.contactLine, 60);
  const contactPublic = b.contactPublic === true;
  if (contactPublic && !contactPhone && !contactLine) throw new TempleInputError('ติ๊กให้แสดงเบอร์แล้ว แต่ยังไม่ได้กรอกเบอร์โทรหรือ LINE');

  return {
    name,
    district,
    amphoe,
    province,
    region: provinceHealthZones[province] ?? null,
    latitude: c.latitude,
    longitude: c.longitude,
    locationSource: c.locationSource,
    agreements: cleanAgreements(b.agreements),
    agreementNote: str(b.agreementNote, 255),
    services: cleanServices(b.services),
    costs: cleanCosts(b.costs),
    about,
    links,
    contactName: str(b.contactName, 120),
    contactRole: str(b.contactRole, 60),
    contactPhone,
    contactLine,
    contactPublic,
    contactConsentNote: str(b.contactConsentNote, 255),
    isPublished: b.isPublished === true,
  };
}

/** รูป → JPEG ≤2000px ไม่มี metadata */
export async function saveTempleFile(templeId: number, file: File) {
  const input = Buffer.from(await file.arrayBuffer());
  let out: Buffer;
  try {
    out = await sharp(input, { failOn: 'error' })
      .rotate()
      .resize({ width: 2000, height: 2000, fit: 'inside', withoutEnlargement: true })
      .jpeg({ quality: 82, mozjpeg: true })
      .toBuffer();
  } catch {
    throw new TempleInputError(`เปิดรูป "${file.name}" ไม่ได้ ลองส่งเป็น JPG หรือ PNG`);
  }
  const name = `photo-${Date.now()}-${Math.random().toString(36).slice(2, 8)}.jpg`;
  const rel = ['temples', String(templeId), name].join('/');
  const abs = path.join(UPLOAD_ROOT, rel);
  await fs.mkdir(path.dirname(abs), { recursive: true });
  await fs.writeFile(abs, out);
  return prisma.templeFile.create({
    data: { templeId, filePath: rel, fileName: file.name.slice(0, 255) || name, mimeType: 'image/jpeg', size: out.length },
  });
}

export const templeFileAbs = (rel: string) => {
  const abs = path.join(UPLOAD_ROOT, rel);
  if (!abs.startsWith(path.join(UPLOAD_ROOT, 'temples') + path.sep)) throw new Error('bad path');
  return abs;
};

export async function removeTempleDir(templeId: number) {
  await fs.rm(path.join(UPLOAD_ROOT, 'temples', String(templeId)), { recursive: true, force: true }).catch(() => {});
}
