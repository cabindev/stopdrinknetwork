// app/api/admin/temples/route.ts — แอดมินเพิ่มวัด (multipart: `data` JSON + `photos` ≤5)
import { NextRequest, NextResponse } from 'next/server';
import prisma from '@/app/lib/db';
import { getAdminUser } from '@/app/lib/adminAuth';
import { writeAuditLog } from '@/app/lib/audit';
import { TEMPLE_LIMITS } from '@/app/lib/temples';
import { TempleInputError, parseTempleFields, readTempleRequest, removeTempleDir, saveTempleFile } from '@/app/lib/templeServer';

const headers = { 'Cache-Control': 'no-store' };

export async function POST(req: NextRequest) {
  const admin = await getAdminUser();
  if (!admin) return NextResponse.json({ error: 'ไม่มีสิทธิ์' }, { status: 403, headers });
  try {
    const { body, photos } = await readTempleRequest(req);
    if (photos.length > TEMPLE_LIMITS.photos) throw new TempleInputError(`แนบรูปได้ไม่เกิน ${TEMPLE_LIMITS.photos} รูป`);
    const fields = parseTempleFields(body);
    const row = await prisma.temple.create({ data: { ...fields, createdById: admin.id }, select: { id: true, name: true } });
    try {
      for (const f of photos) await saveTempleFile(row.id, f);
    } catch (err) {
      await prisma.temple.delete({ where: { id: row.id } }).catch(() => {});
      await removeTempleDir(row.id);
      throw err instanceof TempleInputError ? err : new TempleInputError('บันทึกรูปไม่สำเร็จ');
    }
    await writeAuditLog({
      action: 'CREATE',
      entityType: 'Temple',
      entityId: row.id,
      entityName: row.name,
      userId: admin.id,
      changes: [fields.isPublished ? 'เพิ่มวัดและเผยแพร่บนแผนที่' : 'เพิ่มวัด (ร่าง)', ...(fields.contactPublic ? ['แสดงช่องทางติดต่อสาธารณะ (วัดยินยอม)'] : [])],
    });
    return NextResponse.json({ ok: true, id: row.id }, { headers });
  } catch (e) {
    if (e instanceof TempleInputError) return NextResponse.json({ error: e.message }, { status: 400, headers });
    console.error('[api/admin/temples] create failed', e);
    return NextResponse.json({ error: 'บันทึกไม่สำเร็จ ลองอีกครั้ง' }, { status: 500, headers });
  }
}
