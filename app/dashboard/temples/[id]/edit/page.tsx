// app/dashboard/temples/[id]/edit/page.tsx — แอดมินแก้ไขวัด
import Link from 'next/link';
import { notFound } from 'next/navigation';
import prisma from '@/app/lib/db';
import { cleanAgreements, cleanCosts, cleanLinks, cleanServices } from '@/app/lib/temples';
import type { PinSource } from '@/app/activity/components/LocationPicker';
import TempleForm from '../../TempleForm';

export const metadata = { title: 'แก้ไขวัด' };

export default async function EditTemplePage({ params }: { params: Promise<{ id: string }> }) {
  const id = Number((await params).id);
  const t = Number.isInteger(id) ? await prisma.temple.findUnique({ where: { id }, include: { files: { select: { id: true }, orderBy: { id: 'asc' } } } }) : null;
  if (!t) notFound();
  return (
    <main className="mx-auto max-w-3xl p-4 sm:p-6">
      <Link href="/dashboard/temples" className="text-sm text-gray-600 hover:text-gray-900">← วัดในเครือข่าย</Link>
      <h1 className="mb-5 mt-1 text-2xl font-semibold text-gray-900">แก้ไข {t.name}</h1>
      <TempleForm
        initial={{
          id: t.id,
          name: t.name,
          district: t.district,
          amphoe: t.amphoe,
          province: t.province,
          pin: t.locationSource !== 'TAMBON' ? { lat: t.latitude, lng: t.longitude, source: t.locationSource as PinSource } : null,
          agreements: cleanAgreements(t.agreements),
          agreementNote: t.agreementNote,
          services: cleanServices(t.services),
          costs: cleanCosts(t.costs),
          about: t.about,
          links: cleanLinks(t.links),
          contactName: t.contactName,
          contactRole: t.contactRole,
          contactPhone: t.contactPhone,
          contactLine: t.contactLine,
          contactPublic: t.contactPublic,
          contactConsentNote: t.contactConsentNote,
          isPublished: t.isPublished,
          photos: t.files.map((f) => f.id),
        }}
      />
    </main>
  );
}
