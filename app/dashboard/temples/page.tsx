// app/dashboard/temples/page.tsx — วัดในเครือข่าย (แอดมิน): รายการวัด + สถานะเผยแพร่ + ครอบครัวที่จัดงาน
import Link from 'next/link';
import { Plus, Pencil, Phone, MapPinned } from 'lucide-react';
import prisma from '@/app/lib/db';
import { median } from '@/app/lib/temples';

export const metadata = { title: 'วัดในเครือข่าย' };

export default async function TemplesPage() {
  const rows = await prisma.temple.findMany({
    select: {
      id: true,
      name: true,
      district: true,
      amphoe: true,
      province: true,
      isPublished: true,
      contactPublic: true,
      contactPhone: true,
      contactLine: true,
      updatedAt: true,
      funeralPins: { where: { hidden: false }, select: { totalCost: true } },
    },
    orderBy: [{ province: 'asc' }, { name: 'asc' }],
  });
  const published = rows.filter((t) => t.isPublished).length;
  return (
    <main className="p-4 sm:p-6">
      <div className="mb-5 flex flex-wrap items-start justify-between gap-3">
        <div>
          <h1 className="text-xl font-semibold text-gray-900">วัดในเครือข่าย</h1>
          <p className="mt-1 text-sm text-gray-500">
            แอดมินลงข้อมูล · เผยแพร่ {published} จาก {rows.length} วัด — วัดที่เผยแพร่ขึ้นบนแผนที่ และให้ครอบครัวเลือกตอนปักหมุด
          </p>
        </div>
        <Link href="/dashboard/temples/new" className="inline-flex min-h-10 items-center gap-1.5 rounded-full bg-gray-900 px-4 text-sm font-medium text-white hover:bg-gray-700">
          <Plus className="w-4 h-4" /> เพิ่มวัด
        </Link>
      </div>
      {rows.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-gray-300 p-10 text-center">
          <p className="text-sm text-gray-600">ยังไม่มีวัดในเครือข่าย</p>
          <Link href="/dashboard/temples/new" className="mt-3 inline-flex min-h-10 items-center gap-1.5 rounded-full bg-gray-900 px-4 text-sm font-medium text-white hover:bg-gray-700">
            <Plus className="w-4 h-4" /> เพิ่มวัดแรก
          </Link>
        </div>
      ) : (
        <div className="overflow-x-auto rounded-2xl border border-gray-200">
          <table className="w-full text-left text-sm">
            <thead className="bg-gray-50 text-xs text-gray-600">
              <tr>
                <th className="px-4 py-3 font-medium">วัด</th>
                <th className="hidden px-4 py-3 font-medium sm:table-cell">ครอบครัวที่จัดงาน</th>
                <th className="hidden px-4 py-3 font-medium md:table-cell">ติดต่อ</th>
                <th className="px-4 py-3 font-medium">สถานะ</th>
                <th className="px-4 py-3 font-medium"><span className="sr-only">จัดการ</span></th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {rows.map((t) => {
                const costs = t.funeralPins.map((p) => p.totalCost).filter((x): x is number => x != null && x > 0);
                const m = median(costs);
                const hasContact = !!(t.contactPhone || t.contactLine);
                return (
                  <tr key={t.id}>
                    <td className="px-4 py-3">
                      <p className="font-medium text-gray-900">{t.name}</p>
                      <p className="text-xs text-gray-500">ต.{t.district} อ.{t.amphoe} จ.{t.province}</p>
                    </td>
                    <td className="hidden px-4 py-3 tabular-nums text-gray-900 sm:table-cell">
                      {t.funeralPins.length} ครอบครัว
                      {m != null && <span className="block text-xs text-gray-500">มัธยฐาน {m.toLocaleString('th-TH')} บาท</span>}
                    </td>
                    <td className="hidden px-4 py-3 md:table-cell">
                      {hasContact ? (
                        <span className="inline-flex items-center gap-1 text-xs text-gray-700">
                          <Phone className="w-3.5 h-3.5" /> {t.contactPublic ? 'แสดงสาธารณะ' : 'แอดมินเห็นเท่านั้น'}
                        </span>
                      ) : (
                        <span className="text-xs text-gray-500">ไม่มี</span>
                      )}
                    </td>
                    <td className="px-4 py-3">
                      <span className={`inline-flex rounded-full px-2.5 py-0.5 text-xs font-medium ${t.isPublished ? 'bg-gray-900 text-white' : 'bg-gray-100 text-gray-700'}`}>
                        {t.isPublished ? 'เผยแพร่' : 'ร่าง'}
                      </span>
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex justify-end gap-1">
                        {t.isPublished && (
                          <Link href={`/map?temple=${t.id}`} aria-label={`ดู ${t.name} บนแผนที่`} className="rounded-lg p-2 text-gray-700 hover:bg-gray-100">
                            <MapPinned className="w-4 h-4" />
                          </Link>
                        )}
                        <Link href={`/dashboard/temples/${t.id}/edit`} aria-label={`แก้ไข ${t.name}`} className="rounded-lg p-2 text-gray-700 hover:bg-gray-100">
                          <Pencil className="w-4 h-4" />
                        </Link>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </main>
  );
}
