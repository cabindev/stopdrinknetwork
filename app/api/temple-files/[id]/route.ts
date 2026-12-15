// app/api/temple-files/[id]/route.ts — รูปวัด: สาธารณะเมื่อวัดเผยแพร่ · วัดที่ยังเป็นร่าง = แอดมินเท่านั้น
import fs from 'fs/promises';
import { NextRequest, NextResponse } from 'next/server';
import prisma from '@/app/lib/db';
import { NO_STORE } from '@/app/lib/activityFiles';
import { getAdminUser } from '@/app/lib/adminAuth';
import { templeFileAbs } from '@/app/lib/templeServer';

export async function GET(_req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const n = Number((await params).id);
  const file = Number.isInteger(n) && n > 0
    ? await prisma.templeFile.findUnique({ where: { id: n }, select: { filePath: true, fileName: true, mimeType: true, temple: { select: { isPublished: true } } } })
    : null;
  if (!file) return NextResponse.json({ error: 'ไม่พบไฟล์' }, { status: 404, headers: NO_STORE });
  const isPublic = file.temple.isPublished;
  if (!isPublic && !(await getAdminUser())) return NextResponse.json({ error: 'ไม่มีสิทธิ์' }, { status: 403, headers: NO_STORE });
  let buf: Buffer;
  try {
    buf = await fs.readFile(templeFileAbs(file.filePath));
  } catch {
    return NextResponse.json({ error: 'ไม่พบไฟล์' }, { status: 404, headers: NO_STORE });
  }
  return new NextResponse(new Uint8Array(buf), {
    headers: {
      'Content-Type': file.mimeType,
      'X-Content-Type-Options': 'nosniff',
      'Content-Disposition': `inline; filename*=UTF-8''${encodeURIComponent(file.fileName)}`,
      'Cache-Control': isPublic ? 'public, max-age=86400' : 'private, no-store',
    },
  });
}
