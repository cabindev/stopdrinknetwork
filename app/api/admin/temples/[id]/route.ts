// app/api/admin/temples/[id]/route.ts — แอดมินแก้ (multipart: `data` + `photos` + `removeFiles`) / ลบวัด
// ลบวัด = หมุดครอบครัวที่เลือกวัดนี้ไว้ templeId กลับเป็น null (FK SetNull) ไม่ลบหมุด
import fs from 'fs/promises';
import { NextRequest, NextResponse } from 'next/server';
import prisma from '@/app/lib/db';
import { getAdminUser } from '@/app/lib/adminAuth';
import { writeAuditLog } from '@/app/lib/audit';
import { TEMPLE_LIMITS } from '@/app/lib/temples';
import {
  TempleInputError,
  parseTempleFields,
  readTempleRequest,
  removeTempleDir,
  saveTempleFile,
  templeFileAbs,
} from '@/app/lib/templeServer';

const headers = { 'Cache-Control': 'no-store' };
type Ctx = { params: Promise<{ id: string }> };

const LABELS: Record<string, string> = {
  name: 'ชื่อวัด',
  district: 'ตำบล',
  amphoe: 'อำเภอ',
  province: 'จังหวัด',
  agreements: 'ข้อตกลง',
  services: 'สิ่งที่วัดช่วยได้',
  costs: 'ค่าใช้จ่าย',
  about: 'ข้อมูลเพิ่มเติม',
  links: 'เรื่องราว/วิดีโอ',
  contactName: 'ผู้ติดต่อ',
  contactPublic: 'แสดงช่องทางติดต่อสาธารณะ',
  isPublished: 'เผยแพร่บนแผนที่',
};

export async function PATCH(req: NextRequest, { params }: Ctx) {
  const admin = await getAdminUser();
  if (!admin) return NextResponse.json({ error: 'ไม่มีสิทธิ์' }, { status: 403, headers });
  const id = Number((await params).id);
  const before = Number.isInteger(id) ? await prisma.temple.findUnique({ where: { id }, include: { files: true } }) : null;
  if (!before) return NextResponse.json({ error: 'ไม่พบวัด' }, { status: 404, headers });
  try {
    const { body, photos, removeFiles } = await readTempleRequest(req);
    const removing = before.files.filter((f) => removeFiles.includes(f.id));
    if (before.files.length - removing.length + photos.length > TEMPLE_LIMITS.photos)
      throw new TempleInputError(`รูปรวมกันได้ไม่เกิน ${TEMPLE_LIMITS.photos} รูป`);
    const fields = parseTempleFields(body);
    await prisma.temple.update({ where: { id }, data: fields });
    for (const f of removing) {
      await prisma.templeFile.delete({ where: { id: f.id } });
      await fs.rm(templeFileAbs(f.filePath), { force: true }).catch(() => {});
    }
    for (const f of photos) await saveTempleFile(id, f);

    // audit: ช่องที่เปลี่ยน (เบอร์/LINE ไม่ลง log — เก็บแค่ว่าเปิด/ปิดการแสดง)
    const changes: string[] = [];
    const prev = before as unknown as Record<string, unknown>;
    const next = fields as unknown as Record<string, unknown>;
    for (const k of Object.keys(LABELS)) {
      if (JSON.stringify(prev[k] ?? null) !== JSON.stringify(next[k] ?? null)) changes.push(`แก้${LABELS[k]}`);
    }
    if (before.contactPhone !== fields.contactPhone || before.contactLine !== fields.contactLine) changes.push('แก้ช่องทางติดต่อ');
    if (removing.length) changes.push(`ลบรูป ${removing.length} รูป`);
    if (photos.length) changes.push(`เพิ่มรูป ${photos.length} รูป`);
    if (changes.length)
      await writeAuditLog({ action: 'UPDATE', entityType: 'Temple', entityId: id, entityName: fields.name, userId: admin.id, changes });
    return NextResponse.json({ ok: true, id }, { headers });
  } catch (e) {
    if (e instanceof TempleInputError) return NextResponse.json({ error: e.message }, { status: 400, headers });
    console.error('[api/admin/temples] update failed', e);
    return NextResponse.json({ error: 'บันทึกไม่สำเร็จ ลองอีกครั้ง' }, { status: 500, headers });
  }
}

export async function DELETE(_req: NextRequest, { params }: Ctx) {
  const admin = await getAdminUser();
  if (!admin) return NextResponse.json({ error: 'ไม่มีสิทธิ์' }, { status: 403, headers });
  const id = Number((await params).id);
  const row = Number.isInteger(id) ? await prisma.temple.findUnique({ where: { id }, select: { name: true } }) : null;
  if (!row) return NextResponse.json({ error: 'ไม่พบวัด' }, { status: 404, headers });
  await prisma.temple.delete({ where: { id } });
  await removeTempleDir(id);
  await writeAuditLog({ action: 'DELETE', entityType: 'Temple', entityId: id, entityName: row.name, userId: admin.id });
  return NextResponse.json({ ok: true }, { headers });
}
