// app/dashboard/temples/new/page.tsx — แอดมินเพิ่มวัด
import Link from 'next/link';
import TempleForm from '../TempleForm';

export const metadata = { title: 'เพิ่มวัด' };

export default function NewTemplePage() {
  return (
    <main className="mx-auto max-w-3xl p-4 sm:p-6">
      <Link href="/dashboard/temples" className="text-sm text-gray-600 hover:text-gray-900">← วัดในเครือข่าย</Link>
      <h1 className="mt-1 text-2xl font-semibold text-gray-900">เพิ่มข้อมูลวัด</h1>
      <p className="mb-5 mt-1 text-sm text-gray-600">ข้อมูลขึ้นแผนที่สาธารณะเมื่อติ๊ก “เผยแพร่” · เบอร์โทรแสดงเฉพาะเมื่อวัดยินยอม</p>
      <TempleForm />
    </main>
  );
}
