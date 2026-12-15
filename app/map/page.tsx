// app/map/page.tsx — แผนที่รวมการดำเนินงานทั้งองค์กร
// ทีมงานที่อนุมัติแล้ว = ข้อมูลเต็ม · ไม่ล็อกอิน/รออนุมัติ (pending) = โหมดสาธารณะ (ผู้ใช้ตัดสินใจ ต.ค. 2026): ทุกงานแต่กรองฝั่ง server —
//   ไม่มีชื่อเจ้าหน้าที่/ชื่อสถานที่/หมุดจริง (ใช้จุดกลางตำบล) · คลิกหมุดงานที่เผยแพร่แล้ว → /stories/[id]
import { getServerSession } from 'next-auth/next';
import authOptions from '@/app/lib/configs/auth/authOptions';
import prisma from '@/app/lib/db';
import MapView from './components/MapView';
import type { MapActivity } from './components/MapView';
import { getTambonCoords } from '@/app/lib/tambonCoords';
import { isStaffRole, POLICY_LEVELS } from '@/app/lib/activityMeta';
import { FOCUS_SUB, FOCUS_WHERE } from '@/app/lib/focus';
import { FUNERAL_SUB } from '@/app/lib/farewellAgreements';
import { PUBLIC_PIN_SELECT, toPublicPin } from '@/app/lib/funeralPins';
import { PUBLIC_TEMPLE_SELECT, toPublicTemple } from '@/app/lib/temples';

export const metadata = { title: 'แผนที่รวม — Stop Drink Network' };

export default async function MapPage() {
  const session = await getServerSession(authOptions);
  const isPublic = !isStaffRole(session?.user?.role);
  const myId = Number(session?.user?.id ?? 0);
  // หมุดครอบครัวของผู้ชมเอง (มีปุ่มแก้ไขในแผงข้าง) — ส่งแค่ id ไม่ส่ง userId ของหมุดอื่นออกไป
  const myPinIds = myId
    ? (await prisma.funeralPin.findMany({ where: { userId: myId, hidden: false }, select: { id: true } })).map((p) => p.id)
    : [];
  const [rows, categories, pinRows, subLogoRows, templeRows] = await Promise.all([
    prisma.activity.findMany({
      where: FOCUS_WHERE, // เว็บนี้เน้นงานศพปลอดเหล้า — ประเด็นอื่นซ่อน (lib/focus.ts)
      include: {
        category: { select: { name: true } },
        subCategory: { select: { name: true } },
        user: { select: { firstName: true, lastName: true } },
        members: { where: { userId: myId }, select: { userId: true } },
        areas: { orderBy: { sortOrder: 'asc' } },
        policies: { select: { level: true, type: true } },
      },
      orderBy: { createdAt: 'desc' },
    }),
    prisma.workCategory.findMany({
      where: { isActive: true, ...(FOCUS_SUB ? { subCategories: { some: { name: FOCUS_SUB } } } : {}) },
      select: { id: true, name: true, logo: true },
      orderBy: { name: 'asc' },
    }),
    prisma.funeralPin.findMany({ where: { hidden: false }, select: PUBLIC_PIN_SELECT, orderBy: { createdAt: 'asc' } }),
    prisma.workSubCategory.findMany({
      where: { logo: { not: null } },
      select: { id: true, name: true, logo: true, category: { select: { name: true } } },
    }),
    // วัดในเครือข่ายที่เผยแพร่ — เบอร์คัดใน toPublicTemple (แสดงเฉพาะวัดยินยอม) ห้ามส่ง row ดิบ
    prisma.temple.findMany({ where: { isPublished: true }, select: PUBLIC_TEMPLE_SELECT, orderBy: { name: 'asc' } }),
  ]);

  const activities: MapActivity[] = rows.map((a) => {
    const base = {
      id: a.id,
      title: a.title,
      status: a.status,
      category: a.category.name,
      subCategory: a.subCategory?.name ?? null,
      district: a.district,
      amphoe: a.amphoe,
      province: a.province,
      region: a.region,
      createdAt: a.createdAt.toISOString(),
      published: a.isPublished,
      // ระดับนโยบายสูงสุดของงาน (งานเดียวติ๊กได้หลายระดับ) → สี/ขนาดหมุด · ข้อมูลเดียวกับแผนที่ข้อตกลงสาธารณะ
      policyCount: a.policies.length, // จำนวนระดับนโยบาย/ข้อตกลงของงาน — นับในโหมดสรุปรายจังหวัด
      policies: a.policies.map((p) => ({ level: p.level, type: p.type })), // พายระดับ + รูปแบบนโยบายในโหมดสรุป (ข้อมูลสาธารณะเดียวกับ /dashboard/policies ระดับรวม)
      policyLevel:
        [...POLICY_LEVELS].reverse().find((l) => a.policies.some((p) => p.level === l.value))?.value ?? null,
      // พื้นที่ที่เกี่ยวข้อง → หมุดรอง · สาธารณะ: จุดกลางตำบล ไม่มีชื่อสถานที่ (กติกาเดียวกับพื้นที่หลัก)
      extraAreas: a.areas.map((x) => {
        if (!isPublic) {
          return {
            areaName: x.areaName,
            district: x.district,
            amphoe: x.amphoe,
            province: x.province,
            latitude: x.latitude,
            longitude: x.longitude,
            locationSource: x.locationSource,
            note: x.note,
          };
        }
        const c =
          x.locationSource === 'TAMBON'
            ? x.latitude != null && x.longitude != null
              ? { lat: x.latitude, lng: x.longitude }
              : null
            : getTambonCoords(x.district, x.amphoe, x.province);
        return {
          areaName: null,
          district: x.district,
          amphoe: x.amphoe,
          province: x.province,
          latitude: c?.lat ?? null,
          longitude: c?.lng ?? null,
          locationSource: 'TAMBON',
          note: a.isPublished ? x.note : null,
        };
      }),
    };
    if (isPublic) {
      // หมุดจริงอาจเป็นบ้านคน/ที่ทำงานผู้ประสานงาน → สาธารณะเห็นแค่จุดกลางตำบล (กติกาเดียวกับ /stories)
      const c =
        a.locationSource === 'TAMBON'
          ? a.latitude != null && a.longitude != null
            ? { lat: a.latitude, lng: a.longitude }
            : null
          : getTambonCoords(a.district, a.amphoe, a.province);
      return {
        ...base,
        userName: '',
        areaName: null,
        latitude: c?.lat ?? null,
        longitude: c?.lng ?? null,
        locationSource: 'TAMBON',
        mine: false,
      };
    }
    return {
      ...base,
      userName: `${a.user.firstName} ${a.user.lastName}`,
      areaName: a.areaName,
      latitude: a.latitude,
      longitude: a.longitude,
      locationSource: a.locationSource,
      mine: a.userId === myId || a.members.length > 0, // งานของตัวเอง/ทีมไม่นับเป็น "งานใหม่"
    };
  });

  // /api/files ต้อง login → สาธารณะใช้ /api/public-logo
  const logoUrl = (kind: 'category' | 'sub', id: number, logo: string) =>
    isPublic ? `/api/public-logo/${kind}/${id}` : `/api/files/${logo}`;

  return (
    <main className="bg-white">
      <MapView
        activities={activities}
        pins={pinRows.map(toPublicPin)}
        temples={templeRows.map(toPublicTemple)}
        myPinIds={myPinIds}
        canManagePins={['admin', 'superadmin'].includes(String(session?.user?.role ?? ''))}
        publicView={isPublic}
        categories={categories.map((c) => c.name)}
        // หมวดที่มีโลโก้ → หมุดบนแผนที่เป็นวงกลมโลโก้แทนจุดสี
        categoryLogos={Object.fromEntries(
          categories.filter((c) => c.logo).map((c) => [c.name, logoUrl('category', c.id, c.logo!)])
        )}
        // โลโก้ประเด็นย่อย key = "ประเด็น|ประเด็นย่อย" — ใช้ก่อนโลโก้ประเด็นหลัก
        subCategoryLogos={Object.fromEntries(
          // งานศพ: หมุดใช้สัญลักษณ์ล้วน (ไม่มีกรอบข้อความ ด้านในโปร่ง) จาก public/brand แทนโลโก้เต็มที่อัปโหลด — ระบายสีตามระดับนโยบายใน MapView
          subLogoRows.map((s) => [
            `${s.category.name}|${s.name}`,
            s.name === FUNERAL_SUB ? '/brand/rip-symbol.svg' : logoUrl('sub', s.id, s.logo!),
          ])
        )}
      />
    </main>
  );
}
