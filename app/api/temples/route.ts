// app/api/temples/route.ts — รายชื่อวัดที่เผยแพร่ (สาธารณะ) ให้ฟอร์มปักหมุดครอบครัวเลือก "จัดที่วัดไหน"
// ?province=<จังหวัด> · ส่งแค่ชื่อ + ตำบล/อำเภอ
import { NextRequest, NextResponse } from 'next/server';
import prisma from '@/app/lib/db';

export async function GET(req: NextRequest) {
  const province = (req.nextUrl.searchParams.get('province') ?? '').trim().slice(0, 100);
  if (!province) return NextResponse.json({ temples: [] }, { headers: { 'Cache-Control': 'no-store' } });
  const temples = await prisma.temple.findMany({
    where: { isPublished: true, province },
    select: { id: true, name: true, district: true, amphoe: true },
    orderBy: [{ amphoe: 'asc' }, { name: 'asc' }],
  });
  return NextResponse.json({ temples }, { headers: { 'Cache-Control': 'no-store' } });
}
