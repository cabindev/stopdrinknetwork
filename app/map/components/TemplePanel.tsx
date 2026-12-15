'use client';
// แผงข้างของหมุดวัดบน /map — ตามแบบร่างที่ผู้ใช้เห็นชอบ 14 ธ.ค. 2026 (ขวาบนจอใหญ่ · แผ่นล่างบนมือถือ เหมือน FamilyPinPanel)
// ลำดับ: ป้ายตรวจแล้ว+วันที่ → ชื่อ/ที่ตั้ง → โทรปรึกษา/นำทาง → วิดีโอ YouTube (เล่นในแผง) → รูป → ข้อตกลง → สิ่งที่ช่วยได้ → ค่าใช้จ่าย (วัดแจ้ง) → ครอบครัวที่จัดงานที่นี่ → ติดต่อ
import Link from 'next/link';
import { Check, Navigation, Pencil, Phone, X } from 'lucide-react';
import ImageGallery from '@/app/components/ImageGallery';
import LinkList from '@/app/components/LinkList';
import { COST_UNITS, HELPFUL_TERMS, SERVICE_TERMS, TEMPLE_AGREEMENTS, telHref, youtubeId, type PublicTemple } from '@/app/lib/temples';

/** รูปหลังคาวัด (เส้น 24×24) ใช้ทั้งหมุดบนแผนที่และไอคอนในคำอธิบาย */
export const TEMPLE_ICON_PATH = 'M12 2.5l-1.6 2.5h3.2zM3.5 10.5 12 5.5l8.5 5M6 10.5V19M18 10.5V19M10 13.5V19M14 13.5V19M3.5 20.5h17';

const baht = (n: number) => n.toLocaleString('th-TH');

export default function TemplePanel({ temple: t, canEdit, onClose }: { temple: PublicTemple; canEdit: boolean; onClose: () => void }) {
  const updated = new Date(t.updatedAt).toLocaleDateString('th-TH', { month: 'short', year: 'numeric', timeZone: 'Asia/Bangkok' });
  const navUrl = `https://www.google.com/maps/dir/?api=1&destination=${t.latitude},${t.longitude}`;
  const phone = t.contact?.phone ?? null;
  const videos = t.links.flatMap((l) => {
    const id = youtubeId(l.url);
    return id ? [{ id, title: l.title }] : [];
  });
  const otherLinks = t.links.filter((l) => !youtubeId(l.url)).map((l, i) => ({ id: i, url: l.url, title: l.title || null, kind: l.kind }));

  return (
    <aside
      aria-label={`ข้อมูล${t.name}`}
      className="absolute z-[1001] max-sm:z-[1150] overflow-auto rounded-2xl border border-gray-200 bg-white shadow-xl max-sm:inset-x-2 max-sm:bottom-2 max-sm:max-h-[55%] sm:bottom-4 sm:right-4 sm:top-16 sm:w-[380px]"
    >
      <div className="sticky top-0 z-10 flex items-start justify-between gap-2 border-b border-gray-200 bg-white/95 p-4 backdrop-blur">
        <div className="min-w-0">
          <div className="flex flex-wrap gap-1.5">
            <span className="inline-flex items-center gap-1 rounded-full bg-gray-900 px-2 py-0.5 text-xs font-medium text-white">
              <Check className="w-3.5 h-3.5" /> วัดในเครือข่าย
            </span>
            <span className="rounded-full bg-gray-100 px-2 py-0.5 text-xs text-gray-600">อัปเดต {updated}</span>
          </div>
          <h2 className="mt-1.5 text-lg font-bold leading-snug text-gray-900">{t.name}</h2>
          <p className="mt-0.5 text-xs text-gray-600">
            ต.{t.district} อ.{t.amphoe} จ.{t.province}
          </p>
        </div>
        <button type="button" onClick={onClose} className="shrink-0 rounded-lg p-1.5 text-gray-500 hover:bg-gray-100" aria-label="ปิด">
          <X className="w-4 h-4" />
        </button>
      </div>

      <div className="space-y-5 p-4">
        <div className="grid grid-cols-2 gap-2">
          {phone ? (
            <a href={telHref(phone)} className="inline-flex min-h-11 items-center justify-center gap-1.5 rounded-full bg-gray-900 px-4 text-sm font-semibold text-white hover:bg-gray-700">
              <Phone className="w-4 h-4" /> โทรปรึกษา
            </a>
          ) : (
            <a href="#temple-contact" className="inline-flex min-h-11 items-center justify-center gap-1.5 rounded-full bg-gray-900 px-4 text-sm font-semibold text-white hover:bg-gray-700">
              <Phone className="w-4 h-4" /> ติดต่อ
            </a>
          )}
          <a href={navUrl} target="_blank" rel="noopener noreferrer" className="inline-flex min-h-11 items-center justify-center gap-1.5 rounded-full border border-gray-300 px-4 text-sm font-semibold text-gray-900 hover:bg-gray-50">
            <Navigation className="w-4 h-4" /> นำทาง
          </a>
        </div>

        {videos.map((v) => (
          <figure key={v.id}>
            <div className="aspect-video overflow-hidden rounded-xl bg-gray-900">
              <iframe
                src={`https://www.youtube-nocookie.com/embed/${v.id}?rel=0`}
                title={v.title || `วิดีโอ${t.name}`}
                loading="lazy"
                allow="accelerometer; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                allowFullScreen
                referrerPolicy="strict-origin-when-cross-origin"
                className="h-full w-full"
              />
            </div>
            {v.title && <figcaption className="mt-1.5 text-sm text-gray-700">{v.title}</figcaption>}
          </figure>
        ))}

        {t.photos.length > 0 && (
          <ImageGallery
            thumbClassName="h-40 w-full object-cover"
            images={t.photos.map((id, i) => ({ id, thumb: `/api/temple-files/${id}`, full: `/api/temple-files/${id}`, alt: `รูป${t.name} ${i + 1}` }))}
          />
        )}

        {(t.agreements.length > 0 || t.agreementNote) && (
          <section>
            <h3 className="text-sm font-semibold text-gray-900">ข้อตกลงของวัด</h3>
            <div className="mt-2 flex flex-wrap gap-1.5">
              {t.agreements.map((a) => (
                <span key={a} className="rounded-full border border-gray-900 px-2.5 py-1 text-xs text-gray-900">
                  {TEMPLE_AGREEMENTS[a]}
                </span>
              ))}
            </div>
            {t.agreementNote && <p className="mt-2 text-sm text-gray-600">{t.agreementNote}</p>}
          </section>
        )}

        {t.services.length > 0 && (
          <section>
            <h3 className="text-sm font-semibold text-gray-900">สิ่งที่วัดช่วยญาติโยมได้</h3>
            <dl className="mt-2 divide-y divide-gray-100 rounded-xl border border-gray-200 text-sm">
              {t.services.map((s, i) => (
                <div key={`${s.key}-${i}`} className="flex items-baseline justify-between gap-3 px-3 py-2">
                  <dt className="min-w-0 text-gray-900">
                    {s.label}
                    {s.note && <span className="block text-xs text-gray-500">{s.note}</span>}
                  </dt>
                  <dd className={`shrink-0 text-right font-semibold ${HELPFUL_TERMS.includes(s.terms) ? 'text-emerald-700' : 'text-gray-900'}`}>
                    {SERVICE_TERMS[s.terms]}
                  </dd>
                </div>
              ))}
            </dl>
          </section>
        )}

        {t.costs.length > 0 && (
          <section>
            <h3 className="text-sm font-semibold text-gray-900">
              ค่าใช้จ่ายโดยประมาณ <span className="font-normal text-gray-500">(วัดแจ้ง)</span>
            </h3>
            <dl className="mt-2 space-y-1.5 text-sm">
              {t.costs.map((c, i) => (
                <div key={i} className="flex items-baseline justify-between gap-3">
                  <dt className="text-gray-600">{c.label}</dt>
                  <dd className="shrink-0 tabular-nums text-gray-900">
                    {c.amount == null ? 'ตามศรัทธา' : `${baht(c.amount)} บาท ${COST_UNITS[c.unit]}`}
                  </dd>
                </div>
              ))}
            </dl>
          </section>
        )}

        <section className="rounded-xl border border-gray-200 bg-gray-50 p-3">
          <h3 className="text-sm font-semibold text-gray-900">ครอบครัวที่จัดงานที่วัดนี้</h3>
          {t.familyCount > 0 ? (
            <>
              <div className="mt-2 grid grid-cols-2 gap-2">
                <div className="rounded-lg border border-gray-200 bg-white p-2.5">
                  <p className="text-xs text-gray-500">ปักหมุดแล้ว</p>
                  <p className="text-xl font-bold tabular-nums text-gray-900">{t.familyCount}</p>
                  <p className="text-xs text-gray-500">ครอบครัว</p>
                </div>
                <div className="rounded-lg border border-gray-200 bg-white p-2.5">
                  <p className="text-xs text-gray-500">ใช้จ่ายจริง (มัธยฐาน)</p>
                  <p className="text-xl font-bold tabular-nums text-gray-900">{t.medianCost != null ? baht(t.medianCost) : '–'}</p>
                  <p className="text-xs text-gray-500">{t.costCount > 0 ? `บาทต่องาน · จาก ${t.costCount} งาน` : 'ยังไม่มีครอบครัวบอกค่าใช้จ่าย'}</p>
                </div>
              </div>
              <p className="mt-2 text-xs text-gray-600">ตัวเลขจากหมุดของครอบครัวที่เลือกวัดนี้ — ไม่ใช่ราคาที่วัดกำหนด</p>
            </>
          ) : (
            <p className="mt-1 text-sm text-gray-600">ยังไม่มีครอบครัวปักหมุดงานที่วัดนี้</p>
          )}
          <Link href="/pin" className="mt-2 inline-block text-sm font-medium text-gray-900 underline underline-offset-2">
            เคยจัดงานที่นี่? ปักหมุดของบ้านคุณ
          </Link>
        </section>

        {(t.about || otherLinks.length > 0) && (
          <section>
            <h3 className="text-sm font-semibold text-gray-900">เกี่ยวกับวัด</h3>
            {t.about && <p className="mt-1.5 whitespace-pre-line text-sm leading-relaxed text-gray-700">{t.about}</p>}
            {otherLinks.length > 0 && (
              <div className="mt-3">
                <LinkList links={otherLinks} />
              </div>
            )}
          </section>
        )}

        <section id="temple-contact">
          <h3 className="text-sm font-semibold text-gray-900">ติดต่อปรึกษา</h3>
          {t.contact ? (
            <div className="mt-2 rounded-xl border border-gray-200 p-3 text-sm">
              {(t.contact.name || t.contact.role) && (
                <p className="font-semibold text-gray-900">{[t.contact.name, t.contact.role].filter(Boolean).join(' · ')}</p>
              )}
              {t.contact.phone && (
                <p className="mt-0.5">
                  <a href={telHref(t.contact.phone)} className="tabular-nums text-gray-900 underline underline-offset-2">
                    โทร {t.contact.phone}
                  </a>
                </p>
              )}
              {t.contact.line && <p className="mt-0.5 text-gray-700">LINE {t.contact.line}</p>}
            </div>
          ) : (
            <p className="mt-2 rounded-xl border border-dashed border-gray-300 p-3 text-sm text-gray-600">
              วัดยังไม่ได้เปิดเผยเบอร์ติดต่อ — ติดต่อผ่านเครือข่ายงดเหล้าในพื้นที่
            </p>
          )}
        </section>

        {canEdit && (
          <div className="border-t border-gray-100 pt-3">
            <Link href={`/dashboard/temples/${t.id}/edit`} className="inline-flex min-h-10 items-center gap-1.5 rounded-full border border-gray-300 px-4 text-sm text-gray-900 hover:bg-gray-50">
              <Pencil className="w-4 h-4" /> แก้ไขข้อมูลวัด
            </Link>
          </div>
        )}
      </div>
    </aside>
  );
}
