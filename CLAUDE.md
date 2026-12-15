# Stop Drink Network — เครือข่ายงดเหล้า

## Project Overview
ระบบบันทึกและติดตามการดำเนินงานของเครือข่ายงดเหล้า — เจ้าหน้าที่บันทึกงานของตัวเองพร้อมพื้นที่/ไฟล์แนบ
ดูภาพรวมทั้งองค์กรบนแผนที่ และวิเคราะห์ "พื้นที่ทับซ้อน" ระหว่างคนทำงาน
(สร้างบนโครงสร้าง auth เดียวกับ `buddhistlent`, ยกโค้ดแผนที่/โซนจาก `sdn-mapportal`)

**เหตุผลที่มีระบบนี้**: แทนที่ Google Sheet เดิมที่เก็บข้อมูลเป็น free text + ใช้ "สีพื้นหลัง cell"
สื่อความหมาย ทำให้กรอง/สรุป/แสดงบนแผนที่ไม่ได้ — ระบบใหม่จึงบังคับให้ข้อมูลมีโครงสร้างตั้งแต่ต้นทาง

**Local DB**: `StopDrinkNetwork` (MySQL, MAMP)

## Design Theme
- **ธีมขาว-ดำ + สีส้มเป็นสีเน้นสีเดียว** (ผู้ใช้เลือก 30 ต.ค. 2026 — เดิมส้ม-ขาว-ดำ) · **สีพื้นล้วน ห้ามใช้ gradient ทุกชนิด**
  - ปุ่มหลัก: `bg-gray-900 text-white hover:bg-gray-700` · ปุ่มรอง: `border border-gray-300 hover:bg-gray-50` · พื้นหลังหน้า: `bg-white`
  - Card ขาว `rounded-2xl border border-gray-200`, tint อ่อน `bg-gray-50`, ข้อความ gray-900/600/500, ลิงก์ gray-900 (+ underline เมื่อจำเป็น)
  - **สีส้ม (orange-600 / #ea580c) ใช้เฉพาะจุดเน้น:** โลโก้ Network, จุด/หมุดข้อมูลบนแผนที่ (หน้าแรก halftone, /map, แผนที่ข้อตกลง),
    ป้าย/ชิป "ใหม่", คำเน้นในหัวหน้าแรก ("Areas") · ห้ามใช้ส้มกับปุ่ม กรอบ พื้นหลัง ลิงก์ทั่วไป
  - แปลงทั้งเว็บด้วยตารางเดียว (ส้ม→เทา/ดำ) แล้วคืนส้มเฉพาะจุดข้างบน · หน้าส่งด้วยใจ/งานศพเป็นขาวดำอยู่แล้ว
  · **แบบวางแผน /farewell/plan = แบบเดียวกับหน้าแรก/กระดาน** (ผู้ใช้เลือก 22 พ.ย. 2026 — ขาวดำ ปุ่มแคปซูล ตัวเลือกกรอบดำ+วงทึบมีถูก ขั้นตอนเป็นวงกลมเปล่า/ทึบ ภาระเบา/ประหยัด = emerald · หัวหน้าใหญ่ตัดออก ลิงก์กลับ = กระดาน `/`)
  · **ป้าย /farewell/signs = เหลือง-ดำ** (ผู้ใช้ขอ 11 พ.ย. 2026 — เดิมรวมหน้าวางแผนด้วย ลอง teal แล้วเลือกเหลืองดำแทน): ปุ่มหลัก `bg-yellow-400 text-gray-900`,
    ตัวเลือกที่เลือก `border-yellow-500 bg-yellow-50`, ขั้นที่ทำแล้ว = วงดำเลขเหลือง · ขั้นปัจจุบันอยู่ใน `?step=` (useSearchParams + Suspense)
    · **หลักเดียวกับหน้าแรก** (22 พ.ย. 2026): ขั้น "สถานที่" (plan.place, ข้อมูล PLACE ใน `farewell/planText.ts`) · ตัวเลือกย่อย พราหมณ์/แม่ครัว/คนล้างจาน (ExtrasBlock) · ราคา + แพงกว่า/ถูกกว่าที่เลือกอยู่ · "ประหยัดได้" (`planSaving` ใน planStore — ตัวคำนวณเดียวกับกระดาน) ทั้งขั้นงบ ใบสรุป รูป และข้อความส่ง LINE · ยังคงแบบฟอร์มทางการ ไม่มีรูปของ
    · เลือก "ไม่เลี้ยงเหล้า" → การ์ด "เลือกป้าย" ใต้ตัวเลือก → `/farewell/signs?from=plan` → ปุ่ม "กลับไปวางแผนต่อ" = `/farewell/plan?step=alcohol`
  - แถบข้างแดชบอร์ด: หัวพื้นขาว + โลโก้สี (เดิมพื้นส้มทึบ)
  - **สีประจำระดับนโยบาย = ชุดเหลือง·เทา·ดำ·ขาว ทั้งเว็บ** (ผู้ใช้เลือก 24 พ.ย. 2026 ตามแผนที่สรุปจังหวัด — เดิม 11 พ.ย. ใช้พาสเทล 5 สี) แหล่งเดียว `app/lib/policyLevelColors.ts`:
    ตำบล เหลือง #facc15 · หมู่บ้าน ขาวเทา #f3f4f6 · อำเภอ เทา #6b7280 · จังหวัด เหลืองอ่อน #fde68a · ประเทศ ดำ · **ชิ้นพาย/จุด/แท่งต้องมีขอบดำ** (`LEVEL_STROKE`, `ring-gray-900` — หมู่บ้านเกือบขาว)
    ใช้ที่ พายแดชบอร์ด (PolicyPie), /dashboard/policies, การ์ดพาย+ภาพดาวน์โหลดบน /map (`SLICE` ใน PolicySummaryCard ดึงจากไฟล์นี้), หมุดแผนที่ (`LEVEL_PIN_COLOR` เข้มกว่า FILL)
    · แดชบอร์ดมีลิงก์ "ดูบนแผนที่สรุป" (กรองภาคไว้ = `/map?mode=summary&zones=<ภาค>`)
    หมู่บ้าน amber · ตำบล emerald · อำเภอ sky · จังหวัด violet · ประเทศ rose — ใช้ที่พาย, การ์ดระดับ, ชิปตัวเลขในตารางรายจังหวัด (/dashboard/policies + หน้าแรกแดชบอร์ด)
  - **ดีไซน์มืออาชีพ — ทำเองทุกหน้าที่แตะ ไม่ใช้ design skill ภายนอก** (ผู้ใช้ตัดสินใจ 15 พ.ย. 2026 หลังลอง UI UX Pro Max):
    ตัวหนังสือเล็กสุด 12px · เทาอ่อนสุดสำหรับข้อความ = gray-500 (gray-400 แค่ข้อมูลที่เป็น 0/ปิดใช้) ·
    การ์ดตัวเลขแบบเดียวกันทั้งเว็บ: ป้ายบน (ไอคอนเล็ก) → ตัวเลขดำ `tabular-nums` → บรรทัดหน่วย, สูงเท่ากัน ·
    ห้ามมีที่ว่างเปล่า (การ์ดยืดตามเพื่อนบ้าน `items-start`, แถวกริดว่างครึ่ง, ใบสุดท้ายค้างแถวเดียว — มือถือให้ใบหลัก `col-span-2`) ·
    ชิปเยอะ = แถวเดียวเลื่อนข้าง · ตารางบนมือถือต้องไม่ล้นจอ (ซ่อนคอลัมน์รอง `hidden sm:table-cell`) · ตัวกรอง = กริดช่องกว้างเท่ากัน ·
    ข้อมูลที่มีค่าเดียวตลอด (เช่น ประเด็นเดียวในโหมดงานศพ) ไม่ต้องทำกราฟ · ถ่ายภาพจริง 1440 + 390 ก่อนบอกว่าเสร็จ
  - **ตัวกรองแดชบอร์ดกรองทันทีเมื่อเลือก** (`dashboard/components/AutoFilterForm.tsx` ใช้ใน /dashboard/activities, /dashboard/policies) — ไม่มีปุ่ม "ค้นหา/กรอง" แล้ว
    ช่องพิมพ์รอ 400ms · ใส่ `key` = ค่าตัวกรอง (ยกเว้นช่องพิมพ์) · `data-resets="amphoe district"` ล้างช่องที่ขึ้นกับค่านี้ (คั่นหลายช่องด้วยช่องว่าง) · `hideStatus` = ไม่มีแถว "เลือกแล้วกรองทันที/ล้างตัวกรอง" (ใช้ที่ /dashboard/policies — ผู้ใช้ขอให้เรียบ 20 พ.ย. 2026)
- Font: **IBM Plex Sans Thai** ทั้งเว็บ (ผู้ใช้ขอ 30 ต.ค. 2026) — `next/font/google` ใน app/layout.tsx → `--font-ibm` บน `<html>`
  ใช้ใน globals.css (body) + tailwind fontFamily.sans · **ยกเว้นหน้าที่ใช้เสาชิงช้า** (คลาส `.sao` ใน farewell: หน้าแรก/3D/ข้อตกลง/ป้าย) ใช้ต่อตามเดิม
  · **หน้าแรก `/` (กระดานจัดงาน) = IBM** (ผู้ใช้เลือก 22 พ.ย. 2026 — ตัวเลข/ตัวเล็กอ่านง่ายกว่า) เสาชิงช้าเหลือแค่หัว "แผนงานของบ้านเรา" ในใบสรุปที่บันทึกเป็นรูป (อ่านจาก h1 sr-only ที่มีคลาส `.sao`)
  · canvas (ภาพแผนที่ PNG, ใบสรุปแผน) อ่านฟอนต์จาก getComputedStyle ไม่เขียนชื่อฟอนต์ตายตัว
  · next/font ดาวน์โหลดฟอนต์ตอน build — เซิร์ฟเวอร์ที่ build ต้องออกเน็ตไป fonts.googleapis.com ได้
- Icons: lucide-react — **ขนาด 3 ระดับ: `w-3.5` (ชิป/ข้อความเล็ก) · `w-4` (ปุ่ม/เมนู) · `w-5` (หัวการ์ด)** ใหญ่กว่านี้เฉพาะภาพประกอบ · ห้าม `w-3` แล้ว
  · เส้นบางตามขนาดตั้งที่ globals.css จุดเดียว (`svg.lucide[stroke-width="2"]` → 1.75, w-5 ขึ้นไป → 1.5) — ไม่ต้องใส่ strokeWidth เองถ้าไม่จำเป็น
- **โลโก้ "Network"** (29 ต.ค. 2026): คนการ์ตูนลายเส้นบิดเบี้ยว 8 คน **ผู้ใหญ่ตัวสูงสลับเด็กตัวเตี้ย** ยืนล้อมวง เท้าเข้าหากลาง หัวออกนอก จับมือคนข้าง ๆ = เครือข่ายของคนทุกวัย
  (ผู้ใช้ขออารมณ์งานวาดมือแบบ Claude — ภาพรวมแผ่ออกจากจุดกลาง แต่เป็น "คน" ไม่ใช่แฉก **ห้ามทำให้เหมือนดาวของ Claude**) + "Network" ฟอนต์ **Seppuri SemiBold** (outline แล้ว — ยังไม่ได้ตรวจสัญญาอนุญาตฟอนต์)
  · ลองแบบอื่นแล้ว (ตัว N, hub, จิ๊กซอว์ 2 คน, สามเหลี่ยมเขยื้อนภูเขา, กราฟแท่ง, ถนนรูป N, คนแบบหัว+เส้นโค้ง) — ผู้ใช้เลือกกลับมาใช้แบบนี้ · ไฟล์แบบอื่นอยู่ใน ~/.Trash/network-logo-*
  · `public/brand/network-logo-horizontal-{color,white}.svg` (ใช้รุ่น 5 คน — Navbar = color, Sidebar แดชบอร์ด = white), `network-logo-color.svg` (ซ้อนบน-ล่าง 8 คน),
    `network-symbol-{color,white}.svg`, `network-symbol-small-white.svg` (5 คน สำหรับ <48px — favicon + Sidebar ตอนย่อ)
  · favicon `app/icon.svg` (5 คนสีขาวบนพื้นส้ม) + `app/apple-icon.png` 180px · ต้นฉบับ .ai/.svg/.png ที่ `~/Desktop/logo/network/` (สร้างจากสคริปต์ people.py seed 12, ความสูง HEIGHTS สลับผู้ใหญ่/เด็ก)
- **Navbar ลอย ไม่มีแถบพื้นหลัง** (`fixed top-0 pointer-events-none`)
  **ไม่มีพื้น/ขอบ — ไอคอน + ชื่อเท่านั้น** (ผู้ใช้ขอ 12 พ.ย. 2026) · บนแผนที่อาศัยเงาขาวรอบตัวอักษร (`HALO` ใน Navbar.tsx) · เมนูผู้ใช้/มือถือที่กางลงยังเป็นการ์ดขาว
  → **หน้าอื่นต้องเว้นระยะบนเอง** (`pt-20` สำหรับหน้าเนื้อหา, `pt-16` หน้าแรก) เพราะ navbar ไม่กินพื้นที่
- แผนที่: UI ทุกชิ้นลอยทับแผนที่เป็นการ์ดขาวมุมมน — แถบไอคอนแนวตั้งซ้าย (การ์ดเดี่ยว มีเส้นคั่น),
  แผง "ตัวกรอง" (สถานะ+ประเด็น พร้อมจำนวน) กางออกข้าง ๆ เว้น 12px, ด้านบนมีแค่ช่องค้นหา+ชิป "ใหม่ N งาน"
  (**ห้ามวางชิป/ปุ่มกรองลอยบนแผนที่เพิ่ม — ผู้ใช้บอกว่าบังการมอง** ให้ใส่ในแผงตัวกรอง), แผงรายละเอียดจังหวัดด้านขวา

## Technology Stack
- Next.js 16 (App Router) / React 19 / TypeScript 5
- MySQL — Prisma 6.x (singleton `app/lib/db.ts` — ใช้ตัวนี้ทุกที่ ห้าม `new PrismaClient()` ซ้ำ)
- NextAuth.js 4.x (JWT, role-based: `member`/`admin`/`superadmin`)
- Tailwind CSS 3, framer-motion, nodemailer, react-hot-toast, clsx + tailwind-merge (`cn()` ใน `lib/utils.ts`)
- leaflet (+@types), browser-image-compression + heic2any (บีบอัด/แปลงรูปฝั่ง browser), exceljs (export)
- **ไม่ใช้** html2canvas/ไลบรารีจับภาพ — export PNG วาดลง canvas เอง (เหตุผลในหัวข้อกับดัก)

## Development Commands
```bash
npm run dev          # Dev server (port 3000)
npm run build        # Production build
bash scripts/deploy.sh  # deploy เว็บจริงผ่าน SSH (หลัง git push) — ไม่แตะ DB ดู docs/deploy-plesk.md
npx prisma generate  # Regenerate client หลังแก้ schema
npx prisma migrate status   # ดูว่า migration ครบไหม
npx prisma migrate deploy   # ใช้ migration (ทั้ง dev และ production) — **ห้ามใช้ db push แล้ว** (ดูกับดักข้อ 8)
npx prisma studio    # GUI ดูข้อมูล
npm run lint         # ESLint (eslint.config.mjs — Next 16 ถอด `next lint` แล้ว) ต้อง 0 error ก่อน commit
                     #   กฎ React Compiler (set-state-in-effect/refs/purity/immutability) ตั้งเป็น warn: โค้ดเดิม — แก้เมื่อแตะไฟล์นั้น

node scripts/seed-categories.mjs      # seed ประเด็นงาน 13 หมวด (ตอนติดตั้งใหม่)
node scripts/seed-subcategories.mjs   # seed ประเด็นย่อยร่าง (ประเพณีปลอดเหล้า 12 รายการ) — รันซ้ำได้ ไม่สร้างซ้ำ
# นำเข้าแบบสำรวจนโยบายงานศพปลอดเหล้า (Google Sheet สาธารณะ) — ค่าเริ่มต้นทดลอง แสดงการจับคู่ทุกแถว
node --experimental-strip-types scripts/import-funeral-policy-sheet.mjs            # ทดลอง
node --experimental-strip-types scripts/import-funeral-policy-sheet.mjs --commit   # บันทึกจริง (กันซ้ำในตัว)
node scripts/seed-test-data.mjs       # ผู้ใช้ทดสอบ 3 คน + งาน 10 รายการ
node scripts/seed-test-bulk.mjs       # เพิ่มงานทดสอบอีก 20 รายการ (สุ่มพื้นที่จริง)
node scripts/seed-test-data.mjs --clean   # ลบข้อมูลทดสอบทั้งหมด (@test.sdn)
node scripts/backfill-coords.mjs      # เติม lat/lng ให้ Activity ที่ยังไม่มี
node scripts/build-halftone-map.mjs   # สร้างแผนที่จุดหน้าแรก + app/data/halftoneGrid.json (ผลลัพธ์ commit ไว้ — รันเมื่อแก้กรอบ/ระยะจุด)
```

### ⚠️ กับดักที่เจอบ่อย (อ่านก่อนดีบัก)
1. **แก้ schema แล้วต้อง restart dev server เสมอ** — `app/lib/db.ts` cache PrismaClient ไว้ใน
   `globalThis` ซึ่งรอด hot-reload ทำให้ instance เก่าไม่มี model ใหม่ อาการ:
   `Cannot read properties of undefined (reading 'findMany')` หรือ audit log ไม่ถูกเขียนโดยไม่มี error
2. **อ่าน FileList ออกมาก่อนล้าง `e.target.value`** ใน `<input type="file">` เสมอ —
   updater ของ `setState` ทำงานทีหลัง ถ้าเคลียร์ก่อนไฟล์จะหายเงียบ ๆ (เคยทำให้แนบเอกสารไม่ได้ทั้งระบบ)
3. **Leaflet วาด circleMarker เป็น `<path>` ไม่ใช่ `<circle>`** — ตอนเขียนเทสต์ให้แยกหมุดจาก polygon
   ด้วยการเช็คว่า attribute `d` มีคำสั่ง arc (`a`) หรือไม่
4. **เปลี่ยนขนาด container ของแผนที่ต้องเรียก `map.invalidateSize()`** ไม่งั้น tile เพี้ยน
5. **ห้ามใช้ html2canvas จับภาพแผนที่** — อ่าน CSS transform ของ Leaflet ผิด ทำให้ tile/หมุดไม่ตรงกัน
   วิธีที่ใช้จริง: วาดเองลง canvas (tile → polygon → หมุด) ด้วย `map.latLngToContainerPoint()`
   และต้อง `map.stop()` ก่อนจับภาพ (ถ้ายัง fly อยู่ พิกัดกับ tile จะคนละสถานะ)
   + tileLayer ต้องตั้ง `crossOrigin: 'anonymous'` ไม่งั้น canvas โดน taint export ไม่ได้
6. **แก้ mapping โซนใน healthZones.ts แล้วต้องอัปเดต Activity เก่าใน DB ด้วย** —
   `region` ถูก snapshot ตอนบันทึก ไม่ได้คำนวณสดตอนแสดงผล
7. **ข้อความจากผู้ใช้ที่ใส่ลง HTML string (เช่น popup ของ Leaflet) ต้อง escape เสมอ** — กัน XSS
8. **แก้ schema = สร้าง migration + ไฟล์ SQL สำหรับ production ทุกครั้ง** — เซิร์ฟเวอร์ deploy ด้วย `git pull` และ
   **แก้ฐานข้อมูลด้วย SQL โดยตรง** (ผู้ใช้เลือกเอง 27 ก.ย. 2026 — ไม่รัน migrate บนเซิร์ฟเวอร์) → ต้องเขียน
   `prisma/production-sql/<YYYY-MM-DD>_<ชื่อ>.sql` ที่รันใน phpMyAdmin ได้ (MySQL 5.7+/MariaDB — ห้าม JSON_TABLE) +
   อัปเดตตารางใน README ของโฟลเดอร์นั้น · **ทดสอบก่อนส่งเสมอ**: โหลด backup เข้า DB ชั่วคราว → รันไฟล์ →
   `migrate diff --from-url <db ชั่วคราว> --to-schema-datamodel prisma/schema.prisma` ต้องได้ "empty migration"
   · ฝั่ง local ยังใช้ migrations (baseline `0_init`) — `migrate dev` รันใน agent ไม่ได้
   (non-interactive) ให้ทำแบบนี้: แก้ schema.prisma → `npx prisma migrate diff --from-url "$DATABASE_URL"
   --to-schema-datamodel prisma/schema.prisma --script` → เซฟเป็น `prisma/migrations/<YYYYMMDDHHMMSS>_<ชื่อ>/migration.sql`
   (**ถ้ามี DROP COLUMN ต้องเขียนขั้นย้ายข้อมูลแทรกก่อน** ดูตัวอย่าง `..._activity_policy_table`) → `migrate deploy`
   → `generate` → restart dev server · สำรองก่อนเสมอ: `mysqldump ... > backups/` (gitignore แล้ว)
10. **response error ของ route เสิร์ฟไฟล์ต้องใส่ `NO_STORE`** (`lib/activityFiles.ts`) — Cloudflare เติม
   `max-age=14400` ให้ response ที่ไม่มี Cache-Control → browser จำ 404 ไว้ 4 ชม. (เคยเกิดบน production:
   อัป uploads/ ทีหลังแล้วโลโก้บนแผนที่ยังว่าง ทั้งที่ไฟล์มีแล้ว)
11. **ห้ามเขียนไฟล์ผู้ใช้ลง `public/`** — production ไม่เสิร์ฟไฟล์ที่เพิ่มหลัง build และ `public/img` อยู่ใน .gitignore
   (signup เดิมเขียน `/img/...` → รูปโปรไฟล์พังบนเซิร์ฟเวอร์ แก้แล้วให้ไป `uploads/avatars/`)
9. **งานในถังขยะถูกกรองอัตโนมัติใน `app/lib/db.ts`** (Prisma extension ใส่ `deletedAt: null` ให้ทุก query อ่านของ activity)
   แต่**ไม่ครอบคลุม relation ซ้อน** — `_count: { activities }`, `include: { activities }`, `where: { activity: {...} }`
   ต้องใส่ `ACTIVE_ACTIVITY` เอง · query ที่อยากเห็นของในถังขยะให้ระบุ `deletedAt` ใน where เอง (ตัวกรองจะไม่ทับ)

## Structure
```
app/
├── page.tsx                      # ★ หน้าแรก = กระดานจัดงาน "ส่งด้วยใจ" (ผู้ใช้ตัดสินใจ 21 พ.ย. 2026) + การ์ดเครื่องมืออื่น
│                                 #   **เวทีอุบล 27 พ.ย. 2026 (ห้างสุนีย์)**: `?booth=1` = จอบูธ (zoom 1.25, หน้าจอชวนลอง = สาธิตตัวเอง: เลือกตัวอย่างทีละเรื่องทุก 1.5 วิ → ยอดประหยัดตัวใหญ่+QR 9 วิ → วนใหม่ (ไม่นับสถิติ), ทีมงานออก = กดค้างมุมซ้ายบน 3 วิ, ไม่มีคนแตะ 60 วิ = ล้างแผน+ใส่ตัวอย่าง, ซ่อนการ์ดเครื่องมืออื่น)
│                                 #   · `?from=qr` = แถบต้อนรับ (QR `public/farewell/qr-home.svg` / `qr-home-print.png` → network.sdnthailand.com/?from=qr)
│                                 #   · "ประหยัดได้" เทียบ `TYPICAL_ANSWERS` (content.ts, 5 คืน เลี้ยงเหล้า = 236,000) โชว์เมื่อเลือก วัน/หีบ/พิธี/อาหาร/เหล้า ครบ — ทั้งในใบรายการ แถบล่างมือถือ และใบสรุป
│                                 #   · สถิติ track(): PLAN_START (เลือกเองครั้งแรก) / PLAN_COMPLETE (ครบ 8 เรื่อง ไม่นับ "ดูตัวอย่าง") / SHARE → /dashboard/farewell · API รับ place + ตัวเลือกย่อยแล้ว
│                                 #   · บันทึกรูปบนมือถือที่แชร์ไฟล์ไม่ได้/เบราว์เซอร์ในแอป LINE-FB = เปิดรูปเต็มจอให้กดค้างบันทึก
├── pin/                          # ★ "ปักหมุดงานศพปลอดเหล้าของครอบครัว" (23 พ.ย. 2026 — แยกจากงานเจ้าหน้าที่ แต่แสดงบน /map ร่วมกันเป็นหมุดรูปบ้าน)
│                                 #   **ต้อง login** (Google/สมัครปกติ — บัญชี pending ก็ปักได้ ไม่ต้องเป็นแอดมิน) · เปิดรับตลอด · ขึ้นแผนที่ทันที ไม่ต้องอนุมัติ
│                                 #   ฟอร์ม (PinForm): จัดให้ใคร + ชื่อ-นามสกุลผู้วายชนม์ (**แสดงบนแผนที่เฉพาะที่ครอบครัวติ๊ก** `showDeceasedName` — คัดใน `toPublicPin`) · วันที่ · ตำบล · วัด/บ้าน · คำถามชุดเดียวกับกระดาน (QUESTIONS) · ค่าใช้จ่ายจริง · เรื่องเล่า — เคยจัดแผนบนกระดานในเครื่อง = เติมคำตอบให้
│                                 #   ตาราง FuneralPin (userId → User) · lib/funeralPins.ts (PUBLIC_PIN_SELECT/toPublicPin — ห้ามส่ง row ดิบออก API) · API /api/pins (GET สาธารณะ / POST ต้อง session, 10 หมุด/ชม./บัญชี)
│                                 #   ไฟล์แนบ (FuneralPinFile, lib/funeralPinFiles.ts): **รูป ≤5 = สาธารณะ** (popup แผนที่) · **บิล/ใบเสร็จ ≤10 (รูป/PDF) = แอดมิน+ผู้ปักเท่านั้น** · uploads/funeral-pins/<id>/ เสิร์ฟผ่าน /api/pin-files/[id]
│                                 #   รูปทุกไฟล์เข้ารหัสใหม่ด้วย sharp (ลบ EXIF/พิกัด GPS ของบ้าน + ยืนยันว่าเป็นรูปจริง) · PDF ตรวจหัว %PDF · ไฟล์บันทึกไม่ได้ = ยกเลิกทั้งหมุด
│                                 #   **ผู้ปักแก้/ลบเองได้**: /pin มีรายการ "หมุดของฉัน" → /pin/[id]/edit (PinForm โหมด initial: ไฟล์เดิมลบได้ + เพิ่มใหม่) · API PATCH/DELETE /api/pins/[id] (เจ้าของหรือแอดมิน, ตรวจ/อ่านร่วม lib/funeralPinInput.ts) · เปลี่ยนตำบล = ย้ายหมุด
│                                 #   คลิกหมุดบ้าน = **แผงข้าง FamilyPinPanel** (ขวา/แผ่นล่างมือถือ แบบแผงจังหวัด): รูปทั้งหมด (ImageGallery) · คำตอบทุกข้อ · ค่าใช้จ่าย · เรื่องเล่าเต็ม · ปุ่มแก้ไขเฉพาะเจ้าของ (map/page.tsx ส่ง myPinIds) / แอดมิน
│                                 #   /map: การ์ด QR มุมขวาล่าง (public/farewell/qr-pin.svg) + ดึงหมุดใหม่ทุก 15 วิ เด้งลง+toast · `?pin=<id>` บินไปหมุด · แอดมินซ่อน/ลบที่ /dashboard/pins (เห็นผู้ปัก+ชื่อเต็ม)
├── dashboard/temples/            # ★ "วัดในเครือข่าย" (14 ธ.ค. 2026 — ผู้ใช้เห็นชอบแบบร่าง, **แอดมินลงข้อมูลเท่านั้น**) รายการ / new / [id]/edit (TempleForm)
│                                 #   ตาราง Temple + TempleFile · lib/temples.ts (ค่าคงที่ + PUBLIC_TEMPLE_SELECT/toPublicTemple — ห้ามส่ง row ดิบ) · lib/templeServer.ts (ตรวจฟอร์ม+รูป sharp)
│                                 #   ข้อตกลง (TEMPLE_AGREEMENTS) · สิ่งที่ช่วยญาติโยม (TEMPLE_SERVICES + เงื่อนไข SERVICE_TERMS, เพิ่มรายการเองได้) · ค่าใช้จ่ายวัดแจ้ง (ว่าง = ตามศรัทธา) — JSON ทั้งสามช่อง
│                                 #   **เบอร์/LINE สาธารณะเฉพาะ `contactPublic`** (วัดยินยอม — บางวัดให้ บางวัดไม่ให้) · contactConsentNote แอดมินเห็นเท่านั้น · audit entityType 'Temple' (ไม่เก็บเบอร์)
│                                 #   API /api/admin/temples (+[id] PATCH/DELETE) · /api/temples?province= (สาธารณะ ให้ PinForm) · รูป /api/temple-files/[id] (สาธารณะเมื่อเผยแพร่)
│                                 #   /map: หมุดสี่เหลี่ยมมุมมนส้ม `.sdn-temple-pin` (ผู้ใช้ขอ 14 ธ.ค. 2026 · เลือกแล้ว = วงดำ) → แผงข้าง TemplePanel · `?temple=<id>` บินไปวัด · ซ่อนในโหมดสรุป
│                                 #   **ครอบครัวเลือกวัดตอนปักหมุด** (place = temple → `FuneralPin.templeId`, server ตรวจว่าเผยแพร่+จังหวัดตรง ไม่ตรง = ไม่ผูก) → แผงวัดโชว์จำนวนครอบครัว + **มัธยฐาน**ค่าใช้จ่ายจริง
│                                 #   QA: `scripts/qa/temples.mjs` (ลบของทดสอบเอง)
├── network/page.tsx              # หน้าแรกเดิม — แผนที่จุด halftone ไทย (public/maps/thailand-halftone.svg) + จุดส้ม = งานจริง
│                                 #   ปัดเข้าตาราง ~18 กม. (lib/halftoneMap.ts) + ตัวเลข งาน/จังหวัด/ตำบล · force-dynamic · ยังไม่มีลิงก์เข้า
├── layout.tsx                    # SessionProvider + Navbar + Toaster (react-hot-toast มีที่นี่ที่เดียว)
├── auth/                         # signin/ signup/ forgot-password/ reset-password/
├── profile/page.tsx              # โปรไฟล์ + พอร์ตงานของฉัน: สถิติ, ประเด็นที่ทำ (แถบสี),
│                                 #   จังหวัดที่ลงพื้นที่, งานล่าสุด, ปุ่ม export Excel เฉพาะของตัวเอง
├── profile/edit/page.tsx         # แก้ไขโปรไฟล์: รูป (ย่อ/แปลง HEIC ฝั่ง browser), ชื่อ, เบอร์, ตำแหน่ง, หน่วยงาน
├── profile/components/ProfileForm.tsx  # เรียก PATCH /api/profile แล้ว session.update() ให้ Navbar เปลี่ยนทันที
├── activity/                     # ★ โมดูลบันทึกการดำเนินงาน (ต้อง login)
│   ├── page.tsx                  # "งานของฉัน" — สถิติ 4 ช่อง + แท็บสถานะ (?status=) + รายการจัดกลุ่มตามเดือนที่บันทึก
│                                 #   การ์ด: รูปปก→โลโก้ประเด็น→อักษรสีประจำประเด็น, "บันทึกเมื่อ … · n วันที่แล้ว", แก้ไขล่าสุด, ป้ายใหม่ (<24 ชม.)
│                                 #   + OverlapSection
│   ├── components/OverlapSection.tsx  # "เพื่อนร่วมพื้นที่": เทียบงานเรากับคนอื่น 3 ระดับ ตำบล>อำเภอ>จังหวัด
│                                 #   (รับ myAreas จากงานทั้งหมด ไม่ใช่เฉพาะหน้าปัจจุบัน)
│   ├── new/page.tsx              # ฟอร์มบันทึกงาน · `?copy=<id>` = "คัดลอกงานนี้" (ปุ่มในหน้า detail) กรอกประเด็น/รายละเอียด/
│                                 #   วันที่/ภาคี/ทีม(+ผู้เขียนเดิม)/ลิงก์ให้ — ไม่คัดลอกพื้นที่/หมุด/ไฟล์/นโยบาย/แบบสำรวจ/ผู้ประสานงาน
│                                 #   (งานเดียวกันหลายพื้นที่ = หลายรายการ เช่น สงกรานต์ 5 ตำบล — ActivityForm prop `copy`)
│   ├── [id]/page.tsx             # รายละเอียด: ประเด็น › ประเด็นย่อย, ผู้เข้าร่วม/ภาคี/ผู้ประสานงาน (เบอร์เฉพาะ
│                                 #   แอดมิน+เจ้าของ), แกลเลอรี (ปกขึ้นก่อน+คำบรรยาย) + เอกสาร + ปุ่มแก้/ลบ
│   ├── [id]/edit/page.tsx        # แก้ไข (ใช้ ActivityForm โหมด initial)
│   ├── [id]/publish/             # แอดมินจัดหน้ากรณีศึกษา: บริบท/กระบวนการ/บทเรียน + ติ๊กไฟล์ที่เปิดเผย → เผยแพร่/ร่าง/ยกเลิก
│   ├── components/ActivityForm.tsx  # ฟอร์ม create/edit: ประเด็นย่อย (แถวเล็กสีจาง └ ใต้ประเด็น), LocationField + ขอบเขต,
│                                 #   วันเริ่ม/"รู้แค่ปี", ส่วนพับ "ผลลัพธ์ ภาคี และ
│                                 #   ผู้ประสานงาน", รูป ≤10 (ImageTile: ดาว=ปก + คำบรรยาย), เอกสาร, toast
│   ├── components/ExtraAreasField.tsx # พื้นที่ที่เกี่ยวข้อง (ActivityArea) — ใช้ LocationField ตัวเดียวกันต่อแห่ง + บทบาท (note)
│   ├── components/LocationField.tsx # ★ ช่องเดียวจบเรื่องพื้นที่: ค้นหา (ที่เคยใช้/เครือข่ายเคยบันทึก/GISTDA/ตำบล)
│   │                             #   · วางลิงก์/พิกัด · ปุ่ม GPS · แตะแผนที่ → เติม ต./อ./จ./โซน/ชื่อ/หมุด → การ์ดสรุป
│   │                             #   Enter = เลือกรายการแรก (กดก่อนผลมาก็ได้) · ↑↓ · หลังได้พิกัด เสนอชิป "สถานที่ใกล้หมุด"
│   └── components/LocationPicker.tsx  # แผนที่ใน LocationField: คลิก/ลากหมุด, ภาพดาวเทียม, เตือนตำบลไม่ตรง
├── stories/                      # ★ กรณีศึกษาสาธารณะ (ไม่ต้อง login) — page.tsx รายการ (?sub=&province=),
│                                 #   [id]/page.tsx เรื่องแบบ "ทำตามได้" + og:image, ShareButtons (FB/LINE/คัดลอก)
│                                 #   series/[id]/page.tsx หน้าชุดกรณีศึกษา · StoryCard.tsx การ์ดใช้ร่วม (มี badge)
├── farewell/board/               # กระดานจัดงาน (BoardBuilder) = หน้าแรก / (app/page.tsx) · ผัง 22 พ.ย. 2026: ตัวเลือก (ซ้าย) · กระดาน (กลาง) · ใบรายการค่าใช้จ่ายสด (ขวา, sticky) อยู่ในจอเดียว มือถือมีแถบยอดรวมติดล่าง
│                                 #   ของตกลงกระดานแบบเด้ง (เลิก layoutId — การ์ด 2 ชุด layoutId ซ้ำ ของไม่ขึ้นในช่อง) · ตัวเลือกย่อย มี/ไม่มี = `EXTRAS` ใน items.ts (พราหมณ์ใต้พระและพิธี มีภาพวางบนกระดาน · ภาพพระ/พราหมณ์ = คนสมมติจาก GPT แทนภาพถ่ายบุคคลจริง (22 พ.ย. 2026 — ห้ามใช้ภาพบุคคลจริงที่ไม่ได้ขออนุญาต) · แม่ครัว/คนล้างจานใต้อาหาร มีภาพ = ช่องอาหารหดเป็น `slotCompact`) · ภาพแม่ครัว/คนล้างจาน = คนสมมติจาก Codex CLI image generation (`codex exec --image ref.jpg < prompt.txt` — ห้ามวาง prompt ต่อท้าย `-i` เพราะ `-i` กินอาร์กิวเมนต์ที่ตามมาเป็นไฟล์ภาพหมด) เก็บ answers[key] + COST_LINES ไม่มีขั้นใน QUESTIONS · กดแท็บเอง = ยกเลิกเลื่อนหมวดอัตโนมัติ — /farewell/board redirect มา / · ฟอนต์เสาชิงช้า farewell/saoFont.ts ใช้ร่วม · ป้ายคำใต้ของบนกระดาน = BOARD_TAGS ใน items.ts: กระดานแนวตั้งกลาง + การ์ดเลือกสองข้าง เลือกแล้วของลอยไปวาง (framer-motion layoutId)
│                                 #   แบบ knolling · คำตอบเขียนลง planStore ตัวเดียวกับ /farewell/plan (สถานที่ วัด/บ้าน เก็บในหน้านี้อย่างเดียว)
│                                 #   ภาพของ public/farewell/board/*.webp = AI (Higgsfield z_image) + ตัดพื้นด้วย Vision ของ macOS · ผังช่อง items.ts `slot`
│                                 #   หีบ "เรียบง่าย" = หีบที่ทีมออกแบบ (fallback-coffin.png ตัดพื้น) · ซอง = envelope.svg วาดเอง · งดห่อ = ถุงพิมพ์คำ (Visual.label)
│                                 #   การ์ดบอกส่วนต่างยอดรวม + ชิป ± ข้างยอด · เรื่องจริง (facts) ของเรื่องที่เพิ่งเลือกใต้กระดาน
│                                 #   "บันทึกเป็นรูป" = ใบสรุปน่าแชร์ (exportImage.ts, ออกแบบใหม่ 22 พ.ย. 2026): หัวเสาชิงช้า + "แด่ ชื่อผู้วายชนม์" (plan.deceasedName) + ตราไม่เลี้ยงเหล้า → กระดาน+ป้าย | ภาพรวมงาน → การ์ดค่าใช้จ่ายสีเข้ม → ลิงก์เว็บ · ตัดบรรทัดไทยด้วย Intl.Segmenter (ตัดที่ " + " ก่อน) · มือถือเปิดแผ่นแชร์ คอมดาวน์โหลด · สถานที่เก็บใน plan.place แล้ว (เดิมหายตอนรีโหลด)
├── map/                          # ★ แผนที่รวมทั้งองค์กร (ไม่ login = โหมดสาธารณะ ดู Map Rules)
│   ├── page.tsx                  # server: ดึง Activity ทุกคน + categories ส่งเข้า MapView (กรองข้อมูลถ้าไม่ login)
│   └── components/MapView.tsx    # Leaflet ล้วน (import ใน useEffect กัน SSR) — polygon 77 จว.,
│                                 #   คลิกหมุดงาน = popup บนแผนที่ (ไม่เปลี่ยนหน้า) — คลิกในแผงขวา = ไปหน้า detail,
│                                 #   ปุ่มบันทึกภาพแผนที่ PNG 2x (วาด tile/polygon/หมุดลง canvas เอง —
│                                 #   ห้ามใช้ html2canvas: อ่าน transform ของ Leaflet ผิด ภาพจะเลื่อน),
│                                 #   หมุดรายงานทุกงานตามตำแหน่งจริง สีตามประเด็น (ไม่รวมเป็นหมุดจังหวัด),
│                                 #   งานใหม่ = วงกระเพื่อม + ชิป "ใหม่ N งาน", ฟิลเตอร์, panel รายจังหวัด
├── data/regions.ts               # ตำบล/อำเภอ/จังหวัด/โซน ทั้งประเทศ 7,498 รายการ (ชุดเดียวกับ sdn-mapportal
│                                 #   ฟิลด์โซนชื่อ `zone` — ไม่ใช่ `type` แบบ buddhistlent)
├── data/thailand.json            # GeoJSON 77 จังหวัด (มี name_th, จาก sdn-mapportal)
├── data/tambon.json              # พิกัด lat/lng รายตำบลทั้งประเทศ (จาก sdn-mapportal)
├── types/region.ts               # RegionData interface
├── utils/healthZones.ts          # โซนพื้นที่ 10 โซน (จาก sdn-mapportal) — จังหวัด→zone slug + ชื่อไทย + สี
├── dashboard/                    # Admin only (proxy.ts role=admin) — โครงสร้างเดียวกับ buddhistlent
│   ├── layout.tsx                # DashboardProvider + TopNavProvider + DashboardClient + Toaster
│   ├── page.tsx                  # Greeting + StatsOverview (ส่วนที่ 2 = PolicyOverview พายนโยบายงานศพ → /dashboard/policies?level=) + QuickActions (?year= กรองปี — ช่องเลือก "ปี" AutoFilterForm แทนชิปรายปี 20 พ.ย. 2026)
│   ├── components/PolicyPie.tsx  # พาย SVG ฝั่ง server ใช้ร่วม: หน้าแรกแดชบอร์ด + /dashboard/policies
│   ├── components/StatsOverview.tsx  # สถิติผู้บริหาร: ตัวเลขรวม, ช่องว่างพื้นที่, พื้นที่ทับซ้อน,
│   │                             #   เทียบปีก่อน (YoY), แนวโน้ม 12 เดือน, งานรายประเด็น/รายโซน,
│   │                             #   ตาราง % ความครอบคลุมรายจังหวัด (อำเภอที่มีงาน ÷ อำเภอทั้งหมด)
│   ├── people/page.tsx + PeopleTable.tsx  # ★ รายชื่อเครือข่าย (แอดมิน/ธุรการ): เลือกรายชื่อ →
│   │                             #   คัดลอกเป็นข้อความ / ส่งออก Excel / พิมพ์ใบลงชื่อเข้าประชุม
│   ├── activities/page.tsx       # ★ ตารางงานทั้งหมด (แอดมิน): ค้นหา + กรองประเด็น/จังหวัด/ภาค/ผู้รับผิดชอบ/สถานะ/ปี
│   │                             #   + ติ๊กเลือก → แถบ "โอนงาน" ให้ผู้ใช้อื่น (TransferSelection.tsx → POST /api/admin/activities/transfer,
│   │                             #   audit ทุกงาน, เลือกทั้งหมดตามตัวกรองข้ามหน้าได้) — ผู้รับต้องมีบัญชีก่อน · **เฉพาะ superadmin**
│   │                             #   + pagination + ลิงก์แก้ไข + export ตามตัวกรอง (URL แชร์ได้)
│   ├── policies/page.tsx         # ★ นโยบายงานศพปลอดเหล้ารายพื้นที่ (แอดมิน, เฉพาะ FUNERAL_SUB — ไม่รวม Civic Space/ประเด็นอื่น · โทนขาวดำ + โลโก้ประเด็นย่อย)
│   │                             #   รายจังหวัด แยกระดับ หมู่บ้าน/ตำบล/อำเภอ/จังหวัด/ประเทศ
│   │                             #   ตำบล/อำเภอ = จำนวนพื้นที่ไม่ซ้ำ เทียบทั้งจังหวัด (areaCoverage) · คลิกจังหวัด = รายชื่อพื้นที่ + ลิงก์งาน
│   │                             #   กรอง ภาค/จังหวัด/อำเภอ/ตำบล/ประเภท/ปี พ.ศ. (อำเภอใช้ได้เมื่อเลือกจังหวัด, ตำบลเมื่อเลือกอำเภอ — ชื่อซ้ำข้ามจังหวัด)
│   │                             #   ตัวเลือก 6 ช่องแถวบน (xl: แถวเดียว) + ช่องค้นหาแคปซูลขอบดำเต็มแถวด้านล่าง (แบบที่ผู้ใช้ส่ง 20 พ.ย. 2026)
│   │                             #   + ช่อง "ค้นหาพื้นที่" `?q=` (หมู่บ้าน/ตำบล/อำเภอ/จังหวัด/ชื่องาน/ชื่อนโยบาย) → การ์ด "ผลการค้นหา" ใต้ตัวกรองทันที แบบ Google (ตัวหนาส่วนที่ตรง)
│   │                             #     ลบคำค้นจนว่าง = ผลหายเอง ไม่ต้องกดล้าง · ผลแต่ละแถว: ต. = ชิปสีตำบล, จ. = ชิปสีจังหวัด (LEVEL_TINT/INK) · ช่องว่าง (ก่อนพิมพ์) = เส้นเหลืองอ่อนวิ่งรอบช่องชวนค้น พิมพ์แล้วหาย (`.sdn-search-ring` ใน globals.css, CSS ล้วน `:placeholder-shown` — ลองเขียวระหว่างค้นแล้วผู้ใช้ไม่เอา) · นับพื้นที่หลักเท่านั้น + ACTIVE_ACTIVITY
│   │                             #   + ตัวเลขสรุป 5 ช่อง, แถบแยกภาค/ประเภท/ปี (คลิก = กรอง, ประเภท `__none` = ยังไม่ระบุ), "ข้อมูลที่ควรแก้" (ไม่มีประเภท/ปี, ข้อตกลงหมู่บ้านแต่ระดับอื่น)
│   ├── loading.tsx               # Skeleton
│   ├── components/
│   │   ├── DashboardClient.tsx   # Sidebar + TopNav + main (margin ตาม sidebarCollapsed)
│   │   ├── Sidebar.tsx           # ย่อ/ขยาย + mobile overlay, เมนู: Dashboard/โปรไฟล์/Settings
│   │   ├── TopNav.tsx            # Search + select-all (TopNavContext) + user info
│   │   └── QuickActions.tsx      # Card grid ลิงก์ด่วน
│   ├── context/                  # DashboardContext (sidebar state), TopNavContext (selection)
│   ├── setting/admin/page.tsx    # จัดการผู้ดูแลระบบ: stats, tabs, search, toggle role
│   ├── setting/categories/page.tsx  # จัดการประเด็นงาน: เพิ่ม/แก้ไข/toggle isActive (ไม่มี delete) + โลโก้ประจำหมวด
│   │                             #   (คลิกวงกลมซ้ายเพื่อเพิ่ม/เปลี่ยน, ถังขยะ = ลบ → แผนที่กลับไปใช้หมุดสี)
│   ├── setting/audit/page.tsx    # ประวัติการเปลี่ยนแปลงทั้งระบบ + filter action + pagination
│   └── setting/trash/            # ถังขยะ: งานที่ถูกลบ กู้คืน/ลบถาวร (API /api/admin/trash/[id]) — เก็บ 30 วัน
├── api/
│   ├── auth/[...nextauth]/       # NextAuth handler
│   ├── auth/signup/              # สมัครสมาชิก (formData + upload รูปไป public/img)
│   ├── auth/forgot-password/     # ส่งอีเมล reset token (nodemailer, หมดอายุ 1 ชม.)
│   ├── auth/reset-password/      # ตั้งรหัสผ่านใหม่จาก token
│   ├── admin/users/ + toggle-role/  # จัดการผู้ใช้ (admin/superadmin; role ของ superadmin แก้ได้เฉพาะ superadmin)
│   ├── admin/categories/ + [id]/    # CRUD ประเด็นงาน (ใช้ getAdminUser จาก lib/adminAuth.ts)
│   ├── admin/categories/[id]/subcategories/  # POST เพิ่มประเด็นย่อย · admin/subcategories/[id] PATCH ชื่อ/isActive
│   │                             #   · admin/subcategories/[id]/logo POST/DELETE (โลโก้เฉพาะประเด็นย่อย)
│   ├── admin/categories/[id]/logo/  # POST/DELETE โลโก้ → uploads/category-logos/{id}-{ts}.webp (webp/png/jpg ≤1MB, ห้าม SVG)
│   ├── admin/people/export/      # Excel รายชื่อที่เลือก (?ids=1,2,3) มีคอลัมน์ลายมือชื่อ
│   ├── activities/               # POST สร้าง (formData + ไฟล์→uploads/), GET ของตัวเอง
│   ├── activities/[id]/          # GET ดู / PATCH แก้+ลบไฟล์เดิม / DELETE (เจ้าของหรือแอดมินเท่านั้น)
│   │                             #   ใช้ helper ร่วมจาก lib/activityFiles.ts
│   ├── activities/export/        # Excel (exceljs) 2 ชีต: รายการงาน+สรุป — query: mine/category/status/q
│   ├── categories/               # GET ประเด็นงานที่ isActive
│   ├── geo/search/               # GET ผลแบ่งกลุ่ม: q ว่าง = recent (งานของฉัน) · saved (areaName ใน DB ทั้งเครือข่าย)
│   │                             #   + places (GISTDA, ตัด ATM/ซ้ำ/NULL) + regions (regions.ts) + regionsFirst
│   │                             #   จับคู่ตำบลของสถานที่: ที่อยู่ "ต./อ./จ."/"แขวง/เขต" → reverse geocode → เดา nearestTambon
│   ├── geo/reverse/              # GET พิกัด → ตำบล (+ ?nearby=1 สถานที่ใกล้เคียง คัดโรงเรียน/วัด/ราชการ/สาธารณสุขขึ้นก่อน)
│   ├── geo/tambon/               # GET จุดกลางตำบล + (?lat&lng) หมุดอยู่ในจังหวัดไหม + pinRegion ตำบลจริงของหมุด
│   ├── geo/tiles/[layer]/[z]/[x]/[y]/  # proxy แผนที่ดาวเทียม Sphere (คีย์ไม่หลุดถึง browser, same-origin) ต้อง login
│   ├── geo/resolve-link/         # POST ตาม redirect ลิงก์ย่อ maps.app.goo.gl → lat/lng (allowlist โดเมน Google กัน SSRF)
│   ├── profile/                  # PATCH แก้โปรไฟล์ตัวเอง (รูปเก็บ uploads/avatars/ → /api/files)
│   ├── activities/[id]/publish/  # POST แอดมินเผยแพร่/ร่าง/ยกเลิก + เลือก isPublic ของไฟล์ (audit log ทุกครั้ง)
│   ├── public-files/[id]/        # ไฟล์สำหรับหน้าสาธารณะ ไม่ต้อง login — เฉพาะ isPublic + งาน isPublished (อ้างด้วย id)
│   ├── public-logo/[kind]/[id]/  # โลโก้ประเด็น (category|sub) ไม่ต้อง login — ใช้แทนรูปปกกรณีศึกษาที่ยังไม่มีรูป
│   └── files/[...path]/          # serve ไฟล์จาก uploads/ (ต้อง login + isStaffRole, กัน path traversal)
│                                 #   `?v=card|cover` = รูปย่อ 16:9 WebP (imageVariant) — การ์ด "งานของฉัน", แถบรูป, ไทล์ในฟอร์ม
│                                 #   ต้นฉบับ ~1MB/รูป ห้ามใช้เป็นรูปย่อ (พรีวิวเต็มจอ/เปิดต้นฉบับยังใช้ไฟล์จริง)
├── components/
│   ├── SessionProvider.tsx
│   ├── ImageGallery.tsx          # แถบรูปเลื่อนซ้าย-ขวา (snap, ปุ่ม ‹ › จอใหญ่) + พรีวิวเต็มจอ (lightbox): ‹ › / ลูกศร / ปัด / รูปย่อ / Esc — หน้างาน + กรณีศึกษา
│   ├── Pagination.tsx            # แบ่งหน้าแบบ server component (?page=) ใช้ซ้ำได้ทุกหน้า
│   ├── ThaiDateField.tsx         # ปฏิทินป๊อปอัป ปี พ.ศ. (เลือกเดือน/ปี, ปุ่มวันนี้) — ใช้แทน
│                                 #   <input type="date"> ที่บังคับให้แสดง พ.ศ. ไม่ได้ (ค่า in/out = 'YYYY-MM-DD' ค.ศ.)
│   └── auth/                     # SignInForm, SignUpForm, ForgotPasswordForm, ResetPasswordForm, GoogleSignInButton
│                                 #   AuthLayout.tsx = เปลือก+Field/PasswordField/SubmitButton/Notice ร่วม (ดีไซน์แนว activerun:
│                                 #   ไม่มีการ์ด ช่องเส้นใต้ ปุ่มแคปซูลส้ม, ปุ่ม Google อยู่บนสุด) — label ไทยห้ามใส่ letter-spacing
└── lib/
    ├── focus.ts                  # FOCUS_SUB/FOCUS_WHERE — เว็บเน้นงานศพปลอดเหล้า ซ่อนประเด็นอื่น (ดู Activity Module Rules)
    ├── db.ts                     # Prisma singleton + กรองงานในถังขยะอัตโนมัติ (ACTIVE_ACTIVITY สำหรับ relation ซ้อน)
    ├── activityAccess.ts         # involvedWhere() งานที่เป็นผู้เขียน/ทีม · purgeExpiredTrash() · teamPeople()
    ├── adminAuth.ts              # getAdminUser() — ตรวจสิทธิ์ admin/superadmin สำหรับ API
    ├── audit.ts                  # writeAuditLog()/diffFields() — audit trail (ไม่ throw ถ้าเขียน log พลาด)
    ├── story.ts                  # STORY_SELECT (ช่องที่ปลอดภัยสำหรับหน้าสาธารณะ), storyCover/Excerpt/Place, publicFileUrl
    ├── activityMeta.ts           # MAX_IMAGES=10, PARTNER_OPTIONS, canSeeCoordinatorContact() — ใช้ได้ทั้ง client/server
    ├── activityInput.ts          # parseActivityExtras() (ประเด็นย่อย/ผู้เข้าร่วม/ภาคี/ผู้ประสานงาน+ยินยอม),
    │                             #   imageLimitError(), applyImageMeta() (คำบรรยาย+ปก) — ใช้ร่วม POST/PATCH
    ├── logoStorage.ts            # saveLogo()/removeLogoFile() ใช้ร่วมโลโก้ประเด็น + ประเด็นย่อย (uploads/category-logos/)
    ├── logoImage.ts              # prepareLogo(): ตัดขอบว่าง/ขาว + ย่อให้ "ทแยงมุม" พอดีวงกลม → WebP 256px (browser)
    ├── categoryColors.ts         # สีประจำประเด็นงาน (แหล่งเดียว ใช้ทั้งแผนที่และโปรไฟล์)
    ├── areaCoverage.ts           # จำนวนอำเภอ/ตำบลจริงรายจังหวัด (ตัวหารของ % ความครอบคลุม)
    ├── provinceGeo.ts            # isInProvince() (point-in-polygon + เผื่อขอบ ~2 กม.) + resolveActivityCoords() ใช้ใน POST/PATCH
    ├── sphere.ts                 # GISTDA Sphere ฝั่ง server: reverseGeocode(), searchPlaces(), nearbyPlaces(), raster tiles
    ├── placeQuery.ts             # ขยายตัวย่อหน่วยงาน (สภ./สน./รพ.สต./รพ./อบต./ทม./สสอ./ศพด./รร. …) + "ประเภท + พื้นที่"
    │                             #   ("สถานีตำรวจ น่าน" → ค้นรอบจุดกลางจังหวัด/อำเภอแล้วกรอง) + matchRank ชื่อตรงขึ้นก่อน
    ├── regionLookup.ts           # findRegion()/searchRegions() ค้นตำบลฝั่ง server (ไม่ส่ง regions.ts 7,498 แถวไปหน้าเว็บ)
    ├── geoLink.ts                # parseLatLng() อ่านพิกัดจากลิงก์/ข้อความ + navigationUrl() ลิงก์นำทาง Google Maps (client+server)
    └── configs/auth/authOptions.ts  # NextAuth config (JWT + role ใน session)

components/Navbar.tsx             # แสดงทุกหน้า ยกเว้น /dashboard (มี Sidebar/TopNav ของตัวเอง)
server.js                         # Express ห่อ Next สำหรับ Plesk/Passenger (production) — ห้าม express.static uploads/
                                  #   ขั้นตอน deploy: docs/deploy-plesk.md
proxy.ts                          # (Next 16 เปลี่ยนชื่อจาก middleware.ts) /dashboard/* ต้อง role admin|superadmin ไม่งั้น → /auth/signin
                                  #   ล็อกอินแล้วเข้า /auth/signin, /auth/signup → redirect /map · หน้าแรก / เปิดได้ทุกคน (กดโลโก้ = หน้าแรก)
                                  #   หลัง login ฟอร์มพาไป /map เอง (SignInForm/GoogleSignInButton callbackUrl)
prisma/schema.prisma              # User, WorkCategory, WorkSubCategory, Activity, ActivityArea, ActivityPolicy, ActivityMember,
                                  #   StorySeries, FuneralPin(+File), Temple(+File),
                                  #   ActivityAttachment, AuditLog · migrations/ = ประวัติ schema (ใช้ migrate deploy)
scripts/seed-categories.mjs       # seed ประเด็นงาน 13 หมวด (node scripts/seed-categories.mjs)
uploads/                          # ไฟล์แนบ runtime (gitignore) — ห้ามเก็บใน public/ เพราะ prod ไม่ serve ไฟล์หลัง build
```

## Activity Module Rules
- **★ เว็บนี้ขับเคลื่อนเรื่อง "งานศพปลอดเหล้า" อย่างเดียว** (ผู้ใช้ตัดสินใจ 30 ต.ค. 2026) — ตั้งที่ `app/lib/focus.ts` (`FOCUS_SUB`, `FOCUS_WHERE`)
  งานประเด็นอื่น (เช่น Civic Space) **ซ่อน ไม่ลบ** ที่: หน้าแรก (จุด+ตัวเลข), /map (+ตัวกรองประเด็น), /stories (+หน้าเรื่อง = 404, ชุด, เรื่องใกล้เคียง),
  แดชบอร์ด (StatsOverview, /dashboard/activities + ตัวเลือกตัวกรอง, /dashboard/policies), Excel (ยกเว้น `mine=1`) ·
  ฟอร์มบันทึกงาน: งานใหม่/คัดลอก/แก้งานศพ = ล็อกประเด็นเป็นป้าย (ไม่มี select) · แก้งานประเด็นอื่นเดิม = ยังเลือกได้ (ไม่เปลี่ยนประเด็นเงียบ ๆ)
  · "งานของฉัน" /activity และ /profile ยังเห็นครบทุกประเด็น · **query ใหม่ที่แสดงงานต้องใส่ `FOCUS_WHERE` ใน `AND: [...]`**
    (ห้าม spread ปนกับ `subCategory` ของตัวกรอง — key ชนกันแล้วตัวกรองทับ) · ปิดโหมด = `FOCUS_SUB = null`
- 1 Activity = งาน 1 ประเด็นใน 1 พื้นที่หลัก (กิจกรรมต่อเนื่อง: endDate null = ยังดำเนินการอยู่)
- **พื้นที่ที่เกี่ยวข้อง** (`ActivityArea`, 2 ต.ค. 2026 — ผู้ใช้เลือก "ระบบปักหลายพื้นที่" แทนการแยกรายการ): งานเดียวที่ยกหลายพื้นที่
  (เช่น งานสื่อสารประเด็นงานศพที่เล่าต้นแบบ 4 จังหวัด) · ≤`MAX_EXTRA_AREAS` (20) แห่ง · ฟิลด์ตำแหน่งชุดเดียวกับ Activity + `note` (บทบาทของพื้นที่)
  · formData `extraAreas` = JSON (ไม่ส่ง = ไม่แตะ, ส่ง = แทนทั้งชุด) ตรวจใน `lib/activityAreas.ts`: ตำบลต้องมีใน regions.ts (`findRegion`),
    หมุดต้องอยู่ในจังหวัด (`resolveCoords` แกนเดียวกับพื้นที่หลัก), ซ้ำตัดทิ้ง · audit "พื้นที่ที่เกี่ยวข้อง" · คัดลอกงานไม่พาไปด้วย · ลบงาน = cascade
  · **สถิติ/ภาค/ความหนาแน่น/พื้นที่ทับซ้อน/แผงจังหวัดบนแผนที่ ยังนับจากพื้นที่หลักเท่านั้น** (ไม่ให้งานสื่อสารหนึ่งชิ้นนับเป็นหลายงาน)
  · แสดงที่: หน้า detail (รายการ + นำทาง), /stories/[id] (ระดับตำบล ไม่มีพิกัด — อยู่ใน STORY_SELECT), ตัวกรองจังหวัดของ /stories
    (OR กับ areas), แผนที่ = หมุดรอง (`MapView` `sitesByProvince` — วงเล็กกว่า 2px, tooltip/popup บอก "พื้นที่ที่เกี่ยวข้อง", ไม่มีวงงานใหม่) · **หมุดรองทุกแห่งขึ้นในแผงจังหวัดของจุดนั้นด้วย** (26 พ.ย. 2026 — ตำบลเดียวกันก็วาด เพราะอาจคนละหมู่บ้าน; ผู้ใช้ลองซ่อนแล้วไม่เอา) (หัวข้อ "พื้นที่ที่เกี่ยวข้อง" + หัวแผง "N งาน · พื้นที่ที่เกี่ยวข้อง M แห่ง" — หมุดบนแผนที่ = รายการในแผงเสมอ) · จังหวัดที่มีแต่หมุดรองก็เลือกได้
    · สาธารณะ: จุดกลางตำบล ไม่มีชื่อสถานที่ และ note เฉพาะงานที่เผยแพร่แล้ว · Excel คอลัมน์ "พื้นที่ที่เกี่ยวข้อง"
  · ถ้าแต่ละพื้นที่มีกิจกรรมของตัวเอง (เจ้าภาพ/ข้อมูล/รูปของตัวเอง) ให้บันทึกแยกรายการ (ปุ่มคัดลอกงาน) ไม่ใช่ใส่เป็นพื้นที่ที่เกี่ยวข้อง
- พื้นที่เลือกผ่าน LocationField เท่านั้น (ตำบลต้องมาจาก regions.ts ห้ามพิมพ์เอง) — `region` เก็บเป็น HealthZone slug
  ซึ่ง server คำนวณจากจังหวัดเสมอ (`provinceHealthZones`) ไม่รับค่าจาก client
- `latitude/longitude` + `locationSource`: ผู้ใช้**ปักหมุดตำแหน่งจริงได้ (ไม่บังคับ)** ใน LocationPicker —
  `PLACE` เลือกจากช่องค้นหาสถานที่ · `PIN` คลิก/ลาก · `GPS` ตำแหน่งปัจจุบัน · `LINK` วางลิงก์ Google Maps/พิกัด
  (ลิงก์ย่อ maps.app.goo.gl จากปุ่มแชร์ทดสอบกับของจริงแล้วใช้ได้); ไม่ปัก = `TAMBON`
  server หาจากตำบล (`lib/tambonCoords.ts` — ตำบลตรงตัว → เฉลี่ยอำเภอ → null)
  - server ตรวจหมุดต้องอยู่ในจังหวัดที่เลือก (`isInProvince`) ไม่งั้น 400 · กด "เปลี่ยน" ในการ์ด = ล้างทั้งพื้นที่/ชื่อ/หมุด
  - **ชื่อหมู่บ้าน + ต./อ./จ.** (24 พ.ย. 2026 — ผู้ใช้แจ้ง "บ้านโนนสิน ต.ส้มป่อย" ไม่เจอ): `searchRegionsLoose()` (regionLookup.ts) ค้นแบบเดิมไม่เจอ → แยกส่วน ต./อ./จ. (แม้พิมพ์ติดกัน) ค้นตำบล
    ส่วนหน้า = `areaNameHint` → เลือกตำบลแล้วเติมช่องชื่อสถานที่ให้ · ไม่มี ต. = ตัดคำที่ไม่ตรงตำบลไหนทิ้ง
    · GISTDA มีหมุดประเภท "หมู่บ้าน (Muban)" บางส่วน (บ้านดอนอุดม ✓ · บ้านโนนสิน ✗) · geo/address ละเอียดแค่ตำบล
    · มีชื่อหมู่บ้าน → ส่งชื่อเปล่า (ตัด ม.N) ค้น GISTDA รอบจุดกลางตำบลที่ตรง (≤3 ตำบล) · ผลในตำบลนั้นขึ้นก่อนกลุ่มตำบล = ได้พิกัดจริงของหมู่บ้าน
  - **การค้นหาหน่วยงาน** (ทดสอบ ก.ย. 2026): Sphere ค้นแบบวลี → ตัวย่อ/"ประเภท พื้นที่" หาไม่เจอถ้าไม่ผ่าน placeQuery
    · "ประเภท + พื้นที่" ใช้ `searchNearby()` (`poi/search` + keyword — รับได้แม้ docs ไม่เขียน) เพราะ `search/search`
    ให้น้ำหนักความตรงของชื่อเหนือระยะ คำกว้าง ("โรงเรียน") ได้ผลทั้งประเทศ · regex ตัวย่อต้องกันคำจริง (สภ. ≠ สภา)
    · ตัด ATM (ยกเว้นตั้งใจค้น) · ชื่อซ้ำในกริด ~1 กม. = ที่เดียว
  - **ฐานข้อมูลสถานที่ของเราเอง**: areaName ของงานที่บันทึกแล้วถูกค้นก่อน GISTDA (กลุ่ม "เครือข่ายเคยบันทึก") —
    มีชุมชน/หมู่บ้านเล็กที่ GISTDA ไม่มี และไม่เสียโควตา API ยิ่งใช้ยิ่งแม่น
  - **ไม่ใช้ Google Places API** — เงื่อนไข Google ห้ามเก็บ lat/lng จาก Places ถาวรและห้ามแสดงบนแผนที่ที่ไม่ใช่ Google
    (แผนที่เราเป็น OSM) การวางลิงก์ที่ผู้ใช้ยืนยันเองไม่ติดข้อนี้ — ช่องค้นหาสถานที่จึงใช้ **GISTDA Sphere**
    (ทดสอบ ก.ย. 2026: หาโรงเรียน/วัด/อบต./รพ.สต. เจอมากกว่า Nominatim/Photon และให้ที่อยู่ ต./อ./จ. มาด้วย;
    มีรายการซ้ำชื่อ+พิกัดเดียวกัน → dedupe ใน API) · ชุมชน/หมู่บ้านเล็ก ๆ มักหาไม่เจอ ต้องปักหมุดเอง
  - **Reverse geocoding (Sphere `geo/address`)**: `geocode` = รหัสตำบล DOPA แต่ regions.ts ใช้รหัสชุดเก่า
    (ตำบลที่ย้ายไปอำเภอใหม่ไม่ตรง เช่น ท่าน้าว 550112→551406 อ.ภูเพียง, 114 แถวไม่มีรหัส)
    → `reverseGeocode()` จับคู่ด้วยชื่อ ตำบล|อำเภอ|จังหวัด ก่อน แล้วค่อยรหัส · หมุดตกตำบลอื่น = LocationPicker
    ขึ้นเตือน + ปุ่ม "ใช้ตำบลนี้" (เปลี่ยนพื้นที่โดยไม่ล้างหมุด)
  - **ที่อยู่ POI ของ GISTDA กับขอบเขตตำบลขัดกันได้ ผิดได้ทั้งคู่** — วัดภูมินทร์: ที่อยู่ ต.ผาสิงห์ ✗ ขอบเขต ต.ในเวียง ✓ ·
    ดอยสุเทพ: ที่อยู่ ต.สุเทพ ✓ ขอบเขต ต.ช้างเผือก ✗ → เลือกผล GISTDA แล้วใช้**ขอบเขตตำบลเป็นหลัก** (ข้อมูลเขตปกครอง
    ชุดเดียวทั้งประเทศ) + การ์ดขึ้น "ข้อมูล 2 แหล่งไม่ตรงกัน — ใช้ ต.X" สลับไปกลับได้ · ผลจาก DB เครือข่ายเชื่อตำบลเดิม
  - ปุ่ม "ภาพดาวเทียม" ใน LocationPicker = `sphere_hybrid` ผ่าน proxy (คมถึง z18, maxNativeZoom 18)
    · raster tile นามสกุลต่างกัน: `sphere_streets` = .png, `thailand_images`/`sphere_hybrid` = .jpeg (ผิด = 404)
  - ปุ่ม **"นำทาง"** (หน้า detail + popup แผนที่) = `navigationUrl()` ลิงก์ Google Maps ไม่ต้องใช้ API key:
    หมุดจริง → พิกัด · จุดกลางตำบล + มี areaName → ค้นด้วยชื่อสถานที่ (แม่นกว่าจุดกลางตำบล)
  - แผนที่: หมุดทุกงานตามพิกัด (หมุดจริงซ้อนกันกระจายวง ~50 ม., จุดกลางตำบล ~1.3 กม.) — ดู Map Rules
- **หน้าจอเรียกโซนว่า "ภาค"** (ตัดสินใจ ก.ย. 2026) — ใช้ `getRegionLabel()` → "ภาคเหนือบน", กทม. = "กรุงเทพฯ"
  ห้ามเขียน `โซน${...}` ในหน้าจอ/หัวคอลัมน์ Excel · โค้ด/ฟิลด์ยังชื่อ zone/region/HealthZone ตามเดิม
- **แหล่งความจริงของโซนคือ `utils/healthZones.ts` เท่านั้น** — ฟิลด์ `zone` ใน `data/regions.ts`
  เป็นข้อมูลอ้างอิง ไม่ได้ใช้คำนวณ ปัจจุบันทั้งสองชุด**ตรงกันครบ 77 จังหวัด**
  (ปรับ healthZones ตาม regions.ts เมื่อ ส.ค. 2026: ชัยนาท→เหนือล่าง, นครนายก→กลาง, มุกดาหาร→อีสานล่าง;
  เหลือต่างแค่ชื่อเรียก กทม. = "กรุงเทพฯ")
- สถานะ: PLANNING / ACTIVE / COMPLETED
- **งานเป็นงานทีม** (ผู้ใช้ตัดสินใจ 27 ก.ย. 2026; แอดมินเป็นผู้บันทึกตั้งแต่ 1 ต.ค.): `Activity.userId` = ผู้รับผิดชอบ + `ActivityMember` = ทีมงานร่วม
  (เลือกใน TeamField ของฟอร์ม, สูงสุด 20 คน) · "งานของฉัน"/โปรไฟล์/Excel ของฉัน ใช้ `involvedWhere()` (ผู้เขียนหรืออยู่ในทีม)
  · เพื่อนร่วมพื้นที่ไม่นับงานที่เราอยู่ในทีม · รายชื่อให้เลือกส่งแค่ชื่อ/หน่วยงาน/รูป (ไม่มีอีเมล/เบอร์)
- **ลบงาน = ย้ายลงถังขยะ** (`deletedAt`) ไฟล์ยังอยู่ · แอดมินกู้คืน/ลบถาวรที่ `/dashboard/setting/trash` · เกิน 30 วันลบถาวร
  พร้อมไฟล์อัตโนมัติ (`purgeExpiredTrash()` ทำงานตอนมีการลบ/เปิดหน้าถังขยะ — ไม่ต้องมี cron)
- **ประเด็นย่อย** (`WorkSubCategory` ใต้ WorkCategory, ไม่บังคับ): รายการที่แอดมินจัดการ ไม่ใช่ tag พิมพ์อิสระ ·
  server ตรวจว่าเป็นของประเด็นที่เลือก · กรองได้บนแผนที่ (กางใต้ประเด็นในแผงตัวกรอง), ตารางแอดมิน (`?sub=`), Excel
- **ผู้ประสานงานในพื้นที่**: ชื่อ/บทบาทเห็นทุกคน · **เบอร์/LINE เฉพาะแอดมิน + เจ้าของงาน** (ผู้ใช้ตัดสินใจ ก.ย. 2026)
  ต้องติ๊กยินยอมเมื่อกรอกเบอร์/LINE · `GET /api/activities/[id]` ตัดเบอร์ทิ้งถ้าไม่มีสิทธิ์ · audit เก็บแค่ "มีเบอร์/มี LINE"
  (ประวัติการแก้ไขทุกคนเห็น) · Excel มีคอลัมน์เบอร์เฉพาะไฟล์ที่แอดมินส่งออก · **ห้ามส่ง activity ทั้งก้อนเข้า client
  component** (จะพา coordinatorPhone ไปด้วย) ให้ select เฉพาะช่องที่ใช้
- **นโยบาย/ข้อตกลงรายระดับ** (ส่วนก่อน "ไฟล์แนบ" ในฟอร์ม — หัวข้อ "มีนโยบายระดับ" + ชิปติ๊กแถวเดียวที่มีแค่ชื่อระดับ,
  ติ๊กแล้วมีแถวไฟล์ของระดับนั้นใต้ชิป): ติ๊กได้หลายระดับ หมู่บ้าน/ตำบล/อำเภอ/จังหวัด/ประเทศ
  (**ตาราง `ActivityPolicy`** 1 แถว/ระดับ: level, name, type, year — ย้ายจาก JSON เมื่อ 27 ก.ย. 2026 เพื่อให้นับ/กรองด้วย SQL ได้;
  โค้ดแปลงเป็นรูป {levels, details} ด้วย `policyShape()`) · ไฟล์ของแต่ละระดับ = `ActivityAttachment.policyLevel`
  (formData `policy_<LEVEL>`, PDF/Office/รูปถ่ายเอกสาร) · ติ๊กโดยไม่แนบไฟล์ได้ · **ไม่นับเพดานรูป และไม่ขึ้นใน
  แกลเลอรี/รายการเอกสารทั่วไป** (กรอง `policyLevel: null`) · เลิกติ๊กระดับ = ไฟล์ระดับนั้นถูกลบตอนบันทึก ·
  server ปฏิเสธไฟล์ในระดับที่ไม่ได้ติ๊ก · Excel มีคอลัมน์ "นโยบาย/ข้อตกลง (ระดับ)"
- **แบบสำรวจ** (1 ต.ค. 2026, ส่วนถัดจาก "มีนโยบายระดับ"): ชิปติ๊ก "มีแบบสำรวจ" (`Activity.hasSurvey`) + แนบไฟล์ได้ (formData `survey`,
  `ActivityAttachment.isSurvey`, ชนิดไฟล์เดียวกับไฟล์นโยบาย) · **หลายชุดได้: 1 แถว = 1 ไฟล์ มีเลขลำดับ + ปุ่ม "+ เพิ่มแบบสำรวจ"** · ติ๊กโดยไม่แนบไฟล์ได้ · เลิกติ๊ก = ไฟล์แบบสำรวจถูกลบตอนบันทึก ·
  **กรองออกจากรูป/เอกสารทั่วไปทุกที่ (`!isSurvey`)** เหมือน policyLevel · หน้าเผยแพร่ครั้งแรก**ไม่ติ๊ก**ให้ (อาจมีข้อมูลผู้ตอบ) ·
  Excel คอลัมน์ "แบบสำรวจ" · แบบสำรวจสแกนมักเกิน 20MB → ย่อก่อน (สแกน 7 หน้า 28.8MB → 3.3MB ที่ 200dpi)
- **ขอบเขตพื้นที่ `areaScope`** หมู่บ้าน/ตำบล/ทั้งอำเภอ/ทั้งจังหวัด (ชิปใต้การ์ดพื้นที่) — ตำบลยังบังคับเป็นจุดอ้างอิง/ภาค ·
  ไม่มีหมุด: ทั้งอำเภอ = เฉลี่ยจุดกลางตำบลในอำเภอ, ทั้งจังหวัด = เฉลี่ยทั้งจังหวัด (`resolveActivityCoords(..., scope)`)
- **วันเริ่มแบบ "รู้แค่ปี"** (`startDatePrecision` YEAR) เก็บ **1 ม.ค. เวลา UTC** ของปีนั้น + แสดงผ่าน `formatStartDate()`
  เป็น "ปี 2562" — **ห้ามใช้ `new Date(y, 0, 1)`** (เวลาไทย = 31 ธ.ค. UTC → หน้าแก้ไขอ่านปีถอยทีละปีทุกครั้งที่บันทึก เคยเกิดแล้ว)
- **แปลงวันที่เป็น 'YYYY-MM-DD' ใช้ `toThaiDateInput()` (activityMeta) เสมอ ห้าม `toISOString().slice(0, 10)`** — งานที่นำเข้าด้วยสคริปต์
  เก็บเที่ยงคืนเวลาไทย (= 17:00 UTC วันก่อน) อ่านแบบ UTC ได้วันถอย 1 วัน (1 ต.ค. 2026: หน้าแก้ไขโชว์วันผิด + กดบันทึกเซฟวันผิดทับ เงียบ ๆ)
- **ความครอบคลุม** coverageVillages/Households/Population (ต่างจาก participantCount) · **รายละเอียดนโยบายรายระดับ**
  = คอลัมน์ name / type (POLICY_TYPES) / year พ.ศ. ของ ActivityPolicy กรอกในแถวของระดับที่ติ๊ก
- ข้อมูลจริงชุดแรก: นำเข้าแบบสำรวจนโยบายงานศพปลอดเหล้า 47 งาน (#85–#131) + กรอกมือ 2 (#83 หินดาด, #84 แวงน้อย) ก.ย. 2026
  สคริปต์: ขอบเขต = ระดับนโยบาย, จับคู่ตำบล/อำเภอที่สะกดผิดด้วย Levenshtein (ทุ่งเยาว→ทุ่งยาว, ศรีขรภูมิ→ศีขรภูมิ),
  ตำบลชื่อซ้ำไม่ระบุอำเภอ → อำเภอเมืองก่อน, ไม่มีตำบล → ค้น GISTDA, ไฟล์ Drive (แชร์เปิด) PDF=นโยบาย รูป=กิจกรรม ≤5,
  ชื่อไฟล์จาก content-disposition ต้องแปลง latin1→utf8
- **รายละเอียดการดำเนินงาน ≤ 20,000 ตัวอักษร** (DB = TEXT 65,535 ไบต์, ไทย 3 ไบต์/ตัว) — `descriptionError()` ใน
  activityMeta ตรวจทั้ง client/server (+ เพดานไบต์กันอีโมจิ) · ตัวนับใต้ช่อง เทา→ส้ม (18,000)→แดง · เกิน 3,000 ตัว
  แนะนำแนบรายงานฉบับเต็มเป็นไฟล์ · **ห้ามใส่ maxLength ใน textarea** (วางข้อความยาวแล้ว browser ตัดท้ายเงียบ ๆ)
- **รูปไม่เกิน 10 รูปต่องาน** (`MAX_IMAGES` — เดิม 5, เพิ่มเป็น 10 เมื่อ 1 ต.ค. 2026 · รวมรูปเดิม — เช็คทั้ง client และ server) · รูปปก `isCover` ได้ 1 รูป (ไม่เลือก = รูปแรก) ·
  คำบรรยาย `caption` · ภาคี `partners` = Json string[] จาก PARTNER_OPTIONS · แผนเฟส 2-3 ดู memory activity-data-roadmap
- **ฟอร์มห้าม fade-in จาก opacity 0** — HTML จาก server ต้องมองเห็นทันที (เดิมจอว่างจนกว่า JS โหลด) และ
  ActivityForm ครอบด้วย `<fieldset disabled={!hydrated}>`: พิมพ์ก่อน hydrate เสร็จ React ล้างค่าช่อง controlled ทิ้งเงียบ ๆ
- **ลิงก์ที่เกี่ยวข้อง** (`ActivityLink`, ก.ย. 2026) — โพสต์ FB/คลิป YouTube-TikTok/ไฟล์ใน Drive/ข่าว แทนการอัปไฟล์ใหญ่
  · ≤10 ลิงก์/งาน · รับเฉพาะ http(s) (`normalizeUrl()` ใน `lib/activityLinks.ts` — กัน `javascript:` ที่จะเป็น XSS ใน href)
  · ชนิดเดาจากโดเมน (`detectLinkKind`) ต้องเทียบ "โดเมนตรง/ซับโดเมน" ไม่ใช่ includes (evil-facebook.com ≠ Facebook)
  · แก้งานแล้วลิงก์เดิมคง `isPublic` · หน้าเผยแพร่: ครั้งแรกติ๊กทุกลิงก์ **ยกเว้น Google Drive** (มักเป็นเอกสารภายใน)
  · UI: `LinksField` (ฟอร์ม), `components/LinkList` (detail + stories), Excel คอลัมน์ "ลิงก์ที่เกี่ยวข้อง"
- **ไฟล์แนบเป็นทางเลือกเสมอ ห้ามบังคับ** (บังคับแค่ ชื่องาน/ประเด็น/พื้นที่/รายละเอียด) —
  งานที่เพิ่งวางแผนยังไม่มีรูป ถ้าบังคับผู้ใช้จะอัปมั่วหรือเลี่ยงไม่บันทึก
  - DOCUMENT: pdf, word, excel, **powerpoint** · IMAGE: jpg, png, webp, gif
  - **HEIC/HEIF จาก iPhone แปลงเป็น JPEG ฝั่ง browser** (heic2any) ก่อนบีบอัด — server รับเฉพาะชนิดที่แสดงผลได้
  - เพดาน 20MB/ไฟล์ และ 60MB ต่อการบันทึกหนึ่งครั้ง (เช็คทั้ง client และ server)
  - เพิ่มไฟล์ได้ 3 ทาง: กดปุ่มเลือก · **ลากมาวางในกรอบไฟล์แนบ** · **Ctrl+V จากคลิปบอร์ด**
- ยังไม่มีเรื่องงบประมาณ (ตัดสินใจ ส.ค. 2026 — ไว้เฟสหลัง)

## Map Rules (`/map`)
- แผนที่เต็มจอ (`h-screen`) — UI ลอยทับทั้งหมด, Leaflet โหลดใน `useEffect` เท่านั้น (กัน SSR)
- **โหมดสาธารณะ (ไม่ login, ผู้ใช้ตัดสินใจ ต.ค. 2026)**: แสดงทุกงาน แต่**กรองฝั่ง server ใน `map/page.tsx`** (ห้ามส่งไปซ่อนที่ client)
  — userName ว่าง, areaName null, หมุดจริง → จุดกลางตำบล (`getTambonCoords`), locationSource = TAMBON, โลโก้ผ่าน `/api/public-logo`
  · `MapView publicView`: คลิกหมุด/การ์ดงานที่ `published` → `/stories/[id]`, ยังไม่เผยแพร่ = "ยังไม่มีกรณีศึกษาเผยแพร่" (ไม่มีลิงก์)
  · ซ่อน: "โดย…", ปุ่มนำทาง, เกณฑ์จำนวนเจ้าหน้าที่, ป้าย "ใหม่", ปุ่ม Excel · สิทธิ์เพิ่ม/แก้งานคงเดิม (สมาชิกที่ login)
- **หมุด = 1 งาน 1 หมุด ตามตำแหน่งจริงทุกระดับซูม สีตามประเด็น** (ผู้ใช้ขอ ก.ย. 2026: ไม่ซ่อนงานรวมในหมุดจังหวัด)
  · **ยกเว้น: หมุดที่ทับกันบนจอรวมเป็นวงตัวเลขดำ** (`.sdn-cluster`, ผู้ใช้ขอ 26 พ.ย. 2026 — อุบล/อำนาจฯ/ยโสธร กองเป็นก้อน) จัดกลุ่มตามระยะบนจอ `CLUSTER_RADIUS` 26px (ไม่ใช่รายจังหวัด) ·
    ซูม ≥ `CLUSTER_OFF_ZOOM` (10) = ทุกงานแยกหมุดตามเดิม · **หมุดที่ยังทับกันบนจอกางเป็นวงรอบจุดกลางกลุ่ม** (ระยะพิกเซลตามขนาดหมุด 32 / จอจัดแสดง 46 — `shownPosRef` เก็บตำแหน่งที่วาดจริงให้วงส้มของจอจัดแสดง) · คลิกวง = ซูมพอดีสมาชิก · tooltip บอกจำนวนต่อระดับ · วาดใหม่เมื่อระดับซูม (ปัดลง) เปลี่ยน (`zoomBucket`) · PNG วาดวงด้วย (`ClusterSpec`)
  ปักตำแหน่งจริง = ทึบขอบขาว · จุดกลางตำบล (TAMBON) = จาง 0.6 ขอบประ · พิกัดซ้ำกระจายเป็นวง
  · **หมุดงาน = วงกลมทึบสีระดับนโยบาย ขอบดำ + สัญลักษณ์ RIP 62% ข้างใน** (26 พ.ย. 2026 — ผู้ใช้เห็นด้วยหลังตรวจเว็บจริง: โลโก้ล้วนระบายสีย่อแล้วอ่านเป็น "ป้ายห้าม" และสีตำบล↔จังหวัด, อำเภอ↔ไม่มีนโยบาย แยกไม่ออก)
    สีพื้น `LEVEL_FILL` + สัญลักษณ์ `LEVEL_ON_FILL` (lib/policyLevelColors.ts) · 22→36px ตามระดับ · ยังไม่มีนโยบาย = วงขาวขอบประ 20px · `.sdn-logo-pin` ใช้ `--fill/--stroke` · PNG วาดวง+สัญลักษณ์เหมือนจอ
    · **บนแผนที่ (โหมดหมุด) ใช้คำ "ข้อตกลง" แทน "นโยบาย"** (ผู้ใช้ตกลง 26 พ.ย. 2026 — คนทั่วไปไม่เข้าใจ "นโยบายระดับตำบล") — ชิป/popup/tooltip/แผงตัวกรอง · โหมดสรุปจังหวัดยังเป็น "นโยบาย"
    · การ์ดล่างซ้าย 2 บรรทัด: "งานศพปลอดเหล้า N พื้นที่ · M จังหวัด" (+ อธิบายวงตัวเลขบนจอใหญ่) / "ข้อตกลงระดับ" + ชิปสี + ครอบครัวปักหมุด · popup เว้นช่องค้นหาด้วย autoPanPaddingTopLeft
    · แถบล่างซ้าย = ชิปสีระดับนโยบาย + จำนวน กดกรองได้ (ทุกจอ มือถือเลื่อนข้าง) · ซูมตามผลลัพธ์เว้นที่ให้แถบซ้าย/ช่องค้นหา/การ์ด QR (การ์ด QR ย่อเหลือ 88px)
  · (ประวัติ) **สี+ขนาดโลโก้บนหมุด = ระดับนโยบายสูงสุดของงาน** (ผู้ใช้ขอ 4 พ.ย. 2026 — หมุดงานศพเหมือนกันหมด · **ไม่เอาขอบสี**) `LEVEL_PIN` ใน MapView:
    **สีชุดเดียวกับแดชบอร์ด** `LEVEL_PIN_COLOR` (lib/policyLevelColors.ts, 11 พ.ย. 2026 — เดิมเหลือง→แดงเลือดหมู): amber/emerald/sky/violet/rose เฉด 600 + 28→46px, หมุดโลโก้ไม่จางแม้เป็นจุดกลางตำบล (หมู่บ้าน→ประเทศ), ไม่ระบุระดับ = ดำ (โลโก้เดิม) 32px · **โลโก้ล้วน ไม่มีวงพื้นขาว** · `tintLogo()` ระบายพิกเซลด้วยสูตร screen
    (ดำ→สี ขาวคงขาว — โลโก้ต้องขาวดำ) เป็น data URL cache ไว้
    · **หมุดงานศพใช้ `public/brand/rip-symbol.svg`** (สัญลักษณ์ล้วน ด้านในโปร่ง ต้นฉบับ ~/Desktop/logo/Rip/rip-symbol.svg) แทนโลโก้ที่อัปโหลด — ตั้งใน map/page.tsx
    · `policyLevel` คำนวณใน map/page.tsx · แผงตัวกรองมี "ระดับนโยบาย" กดกรองได้ · PNG วาดจาก <img> ที่ระบายสีแล้ว
  · **ลำดับโลโก้ของหมุด: ประเด็นย่อย (`WorkSubCategory.logo`, เช่น งานศพปลอดเหล้า = rip) → ประเด็นหลัก → หมุดสี**
  · **หมวดที่มีโลโก้ (`WorkCategory.logo`) = หมุดโลโก้ล้วน (เดิมวงขาว — เลิกแล้ว 4 พ.ย. 2026)** (`.sdn-logo-pin` ใน globals.css,
    ขอบประถ้าโดยประมาณ) — divIcon ไม่ใช่ `<path>` ตอนนับหมุดในเทสต์ต้องนับ `.sdn-logo-pin` เพิ่ม · PNG วาดจาก `<img>` บนแผนที่
    · โลโก้ civic (2917px 41KB) บีบเหลือ 256px ~7KB — โลโก้แนวนอนย่อตามทแยงมุมจึงเล็กลงแต่ไม่โดนวงกลมตัด
- **งานใหม่** = createdAt หลัง "ครั้งก่อนที่คนนี้เปิดแผนที่" (localStorage `sdn:map:lastSeen`, baseline ของแท็บใน
  sessionStorage ให้รีเฟรชแล้วยังเห็น) ไม่นับงานของตัวเอง · ครั้งแรก = 7 วัน · เพดาน 14 วัน
  แสดง: วงกระเพื่อม `.sdn-pulse` (globals.css, ปิดเมื่อ prefers-reduced-motion) + ชิป "ใหม่ N งาน" (กรอง+ซูม)
  + ป้าย "ใหม่" ใน popup/แผงขวา (เรียงขึ้นก่อน) · PNG วาดเป็นวงส้มแทนอนิเมชัน (options.sdn)
- **แผนที่ฐานใช้สี OSM ปกติ** — ลองฟอกขาวดำ (grayscale filter) แล้วขึ้นเว็บจริง 4 พ.ย. 2026 ผู้ใช้กลับมาเลือกสีปกติ (6 พ.ย.) **อย่าเสนอขาวดำซ้ำ**
- **จังหวัดโหมดหมุด = เส้นขอบบางสีเทาปกติ ไม่ระบายพื้น** (4 พ.ย. 2026, `provinceStyle()` ใช้ทั้งจอ+PNG): มีงาน = เทาเข้มกว่าเล็กน้อย · ไม่มีงาน = เทาจาง · **เลือก = พื้นส้มอ่อน+เส้นส้ม (ผู้ใช้ชอบ)** · ผู้ใช้ลองแล้ว**ไม่เอา**: พื้นเทาไล่ขั้น, เส้นไล่หนา/สี, เส้นพาสเทลประจำภาค ("ดูยาก") · คลิกจังหวัดที่ไม่มีงาน = ไม่เลือก (เดิม)
- **เส้นขอบประเทศบาง ๆ** (ก.ย. 2026): `COUNTRY_LINE` สีเกือบดำ หนา 1.2 โปร่ง 0.55 — แค่พอสังเกต ไม่เปลี่ยนหน้าตาเดิม
  (ผู้ใช้ลองฉากจางนอกประเทศ + เส้นหนาแล้ว **ไม่เอา** — อย่าเพิ่มกลับ) · ไม่ใช้ส้ม (สงวนให้ข้อมูล) · `interactive: false`
  · มาจาก `data/thailand-outline.json` ที่รวม 77 จังหวัดล่วงหน้าด้วย `node scripts/build-thailand-outline.mjs`
    (turf, devDependency) — แก้ thailand.json แล้วต้องรันใหม่ · PNG ที่ส่งออกวาดเส้นเดียวกัน
- **โหมด "สรุปจังหวัด"** (ผู้ใช้ขอ 24 พ.ย. 2026 — แบบอินโฟกราฟิก "ทำแล้วที่ไหนบ้าง"): ปุ่มในแถบซ้าย · จังหวัดที่มีนโยบาย = เทาเข้ม, ไม่มี = ขาว, นอกภาคที่เน้น = จาง ·
  วงเหลือง `.sdn-sum-pin` (globals.css) = จำนวนนโยบาย (`policyCount` จาก map/page.tsx รวมตามตัวกรอง) ใหญ่ตามจำนวน + ชื่อจังหวัด (ซ่อนบนมือถือ) ·
  **จิ้มจังหวัด = การ์ดขวาเปลี่ยนเป็นข้อมูลจังหวัดนั้น** (พาย + อำเภอที่มีนโยบาย + รูปแบบ · ขอบเหลือง · แผนที่ไม่ซูมตาม) → "ดูทั้งหมด" กลับภาพรวม / "ดูรายชื่องาน" เปิดแผงจังหวัดเดิม (`summaryList`)
  **เลือกภาค (หลายภาคได้)** `summaryZones`: ปุ่มภาคบนแผนที่ `.sdn-zone` (`ZONE_BUTTONS` วางนอกเขตแดน — ซ่อนบนมือถือ) + ชิปแถวล่างของหัวการ์ด ("ทุกภาค" = ล้าง) → จังหวัดนอกภาคจาง, ซูมพอดีภาค, การ์ด/ตัวเลขตามภาค ·
  **ดาวน์โหลดภาพสรุป** (ปุ่มในการ์ดขวา / ชิป "ภาพ" บนมือถือ) = `summaryPoster.ts` วาดเวกเตอร์ใหม่ทั้งภาพ 3200×2080 (ไม่จับหน้าจอ): แผนที่ภาคที่เลือก + พาย + จังหวัดมากสุด 5 + รูปแบบ + **โลโก้ภาคีมุมขวาบน สีเทา** งานศพ/สสส./สคล./CivicSpace ขนาดตามพื้นที่เท่ากัน (`public/brand/partners/*.png` สร้างจาก**ต้นฉบับสี `brand-assets/partners/`** ด้วย `node scripts/build-partner-logos.mjs` — ใช้โลโก้ภาคีที่อื่นให้หยิบจากที่นี่) · ชื่อชนกันเลื่อนลงอัตโนมัติ
  · **ชื่อชนกันบนจอ** `declutterSumNames()` (หลังวาด + ทุกครั้งที่ซูม): วงตัวเลขนับเป็นสิ่งกีดขวาง · ลองใต้วง → ข้างวงซ้าย/ขวา → เหนือวง → ลงทีละบรรทัด (ใช้ left/top เต็มพิกเซล ไม่ใช้ transform)
  · **ลิงก์ตรง** `/map?mode=summary&zones=northeast-lower,northeast-upper` (`&scope=all` ทั้งประเทศ) · **จอบูธ** `/map?booth=1` = วนภาพรวม → ทีละภาคที่มีนโยบาย ทุก 9 วิ (`BOOTH_STEP_MS`) แตะจอ = หยุด 30 วิ · ชิป "วนภาคอัตโนมัติ · หยุด" ในหัวการ์ด
  · ตัวหนังสือบนแผนที่: จัดกลางด้วย flex ในกล่อง 0×0 (ห้าม translate(-50%) — เศษพิกเซลทำเบลอ) + ขอบตัวอักษรเงา 1px 8 ทิศไม่มี blur
  **ชื่อทุกจังหวัด** (มือถือขึ้นเมื่อซูม ≥6.75 — `.sdn-sum-zoomed`) · ป้ายภาคตัวเอียง · **การ์ดพายมุมขวา** `PolicySummaryCard` (ระดับนโยบาย % + รูปแบบ POLICY_TYPES, md+ เท่านั้น — map/page.tsx ส่ง `policies` level/type) · ซูมเว้นขวาให้การ์ด
  หัวการ์ด "N นโยบาย · M จังหวัด" + ชิป **เหนือ + อีสาน** (`FOCUS_ZONES`, ค่าเริ่มต้น) / ทั้งประเทศ · ซูมพอดีภาค · แผนที่ฐานจาง 0.3 · ซ่อนหมุดบ้าน/การ์ด QR · map `zoomSnap: 0.25`
- **จอจัดแสดง** `/map?expo=1` หรือปุ่ม "จอจัดแสดง" ในแถบซ้าย (ขอเต็มจอให้ด้วย) — `ExpoMode.tsx` (ผู้ใช้ขอ 26 พ.ย. 2026 ก่อนเวทีอุบล): ซ่อน UI ปกติ+navbar (`.sdn-expo`/`.sdn-expo-keep`, `html.sdn-expo-on`) ·
  แผงซ้าย = หัวเรื่อง + ตัวเลขนับขึ้น + สีหมุด + "ล่าสุดบนแผนที่" + QR ใหญ่ "หมุดขึ้นจอนี้ทันที" · กล้องทัวร์เอง **ภาพรวมภาค → เจาะหมุด 1 → ภาพรวม → หมุดถัดไป** (ภาพรวม 6 วิ, หมุด 8 วิ, ซูม 10) ทุกงาน+หมุดครอบครัวในภาคสุ่มลำดับ ไม่ซ้ำจนครบรอบแล้วสุ่มใหม่ · หลังฉลองหมุดใหม่กลับภาพรวมก่อน พร้อมการ์ดเล่าเรื่องขวาล่าง + วงส้ม `.sdn-spot` (shadowPane)
  · หมุดครอบครัวใหม่ (ดึงทุก 5 วิ ในโหมดนี้ ไม่มี toast) = แบนเนอร์ "มีครอบครัวใหม่เพิ่งปักหมุด!" + บินไปทันที · แตะ/เลื่อน = หยุดวน 30 วิ · **จอจัดแสดงไม่มีวงตัวเลข:** ภาพรวม (ซูม < 10) = **จุดสีเล็กตำแหน่งจริง** ทุกงาน (circleMarker สีระดับข้อตกลง ขอบดำ — ผู้ใช้เลือก "แบบที่นิยม" 26 พ.ย. 2026 หลังลองกางหมุดแยกทุกอันแล้วหมุดหลุดตำแหน่ง) · ซูมเจาะ (≥10) = หมุดเต็มขยาย 1.4 เท่า (`.sdn-expo-near`) ที่ทับกันกางเป็นวง · หมุดบ้านแสดงทุกระดับ
  · **หัวเรื่องเป็นคำถาม "งานศพแบบไหน ที่เราอยากให้เป็น?"** + "ลดเหล้า · ลดของห่อ · ลดรายจ่าย" (ผู้ใช้ขอ 26 พ.ย. 2026 — บางพื้นที่ตกลงเรื่องลดห่อ/ลดรายจ่าย ไม่ได้ปลอดเหล้าทุกงาน อย่าเขียนว่าทุกวง "ไม่เลี้ยงเหล้า")
  · **เน้นอีสานบน+อีสานล่างเป็นค่าเริ่มต้น** (`EXPO_DEFAULT_ZONES` — ผู้ใช้ขอสำหรับเวทีอุบล): ภาพรวม/ทัวร์/ตัวเลขพื้นที่-จังหวัด/สีหมุด เฉพาะภาคนี้ · หมุดครอบครัวนับ+ฉลองทุกภาค · `&zones=all` = ทั้งประเทศ · `&zones=<slug>,<slug>` = เลือกเอง
- **Motion** (ผู้ใช้ขอ 26 พ.ย. 2026 — คนสแกนเห็นสิ่งที่เคลื่อนไหว · CSS ท้าย globals.css, ปิดเองเมื่อ prefers-reduced-motion):
  หมุดโลโก้หล่นลงไล่เหนือ→ใต้ (`.sdn-anim`, `waveDelay`) · วงสรุปเด้งทีละวง + ชื่อค่อยขึ้น (`.sdn-anim-pop/-fade`) · 3 จังหวัดมากสุดมีวงกระเพื่อมตลอด (`.sdn-sum-top`) ·
  ตัวเลขนับขึ้น (`lib/useCountUp.ts`) · พายหมุนเข้า (`.sdn-pie-in`, key ตามข้อมูล) · จังหวัดเปลี่ยนสีนุ่ม · หมุดบ้านกระเพื่อมจางตลอด · การ์ด QR/ปุ่มปักหมุดเด้งทุก 5 วิ (`.sdn-nudge`)
  · **เล่นเฉพาะตอนเปิด/เปลี่ยนโหมด-ตัวกรอง-ภาค** (`lastAnimKeyRef`) — จิ้มจังหวัดไม่เล่นซ้ำ · แอนิเมชันจบที่ transform:none (ตัวหนังสือคม)
  · จัดป้ายชื่อ (`declutterSumNames`) ใช้ offsetWidth ของวง ไม่ใช่ getBoundingClientRect (ตอนเด้งวงยัง scale ~0)
- 2 โหมด: **หมุด** / **ความหนาแน่น** (choropleth ไล่เฉดส้ม 5 ขั้น,
  จังหวัดไม่มีงาน = เทาอ่อน เห็น "ช่องว่าง") เลือกเกณฑ์ได้: จำนวนงาน / จำนวนเจ้าหน้าที่
- เลือกจังหวัด → ซูมเข้า + แตกหมุดรายงานสีตามประเด็น (งานที่พิกัดเดียวกันกระจายเป็นวง)
- **เปลี่ยนฟิลเตอร์แล้วซูมตามผลลัพธ์เสมอ** และถ้าจังหวัดที่เลือกไม่เหลืองาน → ยกเลิกการเลือกอัตโนมัติ
  (ไม่ผูกกับช่องค้นหา เพื่อไม่ให้แผนที่ขยับทุกครั้งที่พิมพ์)
- **คลิกหมุดงาน = popup บนแผนที่** (ไม่เปลี่ยนหน้า) · คลิกรายการในแผงขวา = ไปหน้า `/activity/[id]`
- ปุ่ม "ภาพแผนที่" = PNG 2x พร้อมแถบหัวเรื่อง (ขอบเขต/จำนวนงาน/ฟิลเตอร์/วันที่) + เครดิต OSM

## หน้าเผยแพร่สาธารณะ (`/stories`) — เฟส 3
- แอดมินกดเผยแพร่ได้เลย (ผู้ใช้ตัดสินใจ) ที่ปุ่ม "เผยแพร่เป็นกรณีศึกษา" ในหน้างาน → `/activity/[id]/publish`
- **เผยแพร่จากฟอร์มบันทึก/แก้ไขงานได้เลย** (11 พ.ย. 2026): การ์ดสวิตช์ "เผยแพร่เป็นกรณีศึกษาสาธารณะ" ก่อนปุ่มบันทึก (เปิด = กรอบเขียว emerald)
  + ป้าย "เปิดเผย/ไม่เปิดเผย" บนรูปแต่ละรูป + เตือนเมื่อปกไม่เปิดเผย · formData `publish` + `publicImages` → `applyPublishFromForm()` (lib/activityInput.ts)
  · เผยแพร่ครั้งแรก: เอกสาร/นโยบาย + ลิงก์ (ยกเว้น Drive) เปิดเผยให้, แบบสำรวจไม่ · เนื้อหาเรื่อง/เลือกไฟล์รายตัว/ชุด ยังทำที่หน้า /publish
- **query หน้าสาธารณะต้องใช้ `STORY_SELECT` เท่านั้น** — ห้าม include user/ผู้ประสานงาน/เบอร์/พิกัด · พื้นที่แสดงแค่ตำบล
  (หรือ "ทั้งอำเภอ/จังหวัด") · ไม่มีหมุดจริง · ไม่มีชื่อเจ้าหน้าที่
- **ไฟล์เปิดเผยเฉพาะที่ติ๊ก `isPublic`** ผ่าน `/api/public-files/[id]` (ต้อง isPublished ด้วย) — `/api/files` ยังต้อง login
  · ค่าเริ่มต้นครั้งแรก: เอกสาร/นโยบายติ๊ก, **รูปไม่ติ๊ก** (ต้องได้รับอนุญาตจากคนในภาพก่อน โดยเฉพาะเด็ก)
  · **รูปปกที่ไม่ได้ติ๊กเปิดเผย = หน้าสาธารณะข้ามไปใช้รูปเปิดเผยรูปแรกแทน** (`storyCover`) — ต้นเหตุ "เปลี่ยนปกแล้วไม่เปลี่ยน"
    (งานศพ #151, 2 ต.ค. 2026) · หน้าเผยแพร่เตือน + ปุ่ม "เปิดเผยรูปปก" · ฟอร์มแก้ไขงานที่เผยแพร่แล้วเตือนเมื่อปกใหม่ยังไม่เปิดเผย
- **ชุดกรณีศึกษา** (`StorySeries`, 2 ต.ค. 2026): หลายเรื่องที่อ่านต่อกัน (เช่น สงกรานต์ 6 พื้นที่) · `Activity.seriesId` + `seriesOrder`
  · ตั้งในหน้าเผยแพร่ (`SeriesField`: ไม่อยู่ในชุด/เลือกชุด/สร้างใหม่ + ลำดับ + แก้ชื่อ/บทนำชุด) → body `series`
    (ไม่ส่ง = ไม่แตะ, null = ออกจากชุด, id null = สร้างใหม่) · ชุดที่ไม่เหลือเรื่อง = ลบทิ้ง · audit "เข้า/ออกชุด"
  · สาธารณะนับเฉพาะเรื่องที่เผยแพร่ (`seriesStoriesWhere`, เรียง `SERIES_ORDER`) · ชิปใต้ชื่อเรื่อง "เรื่องที่ k/n" +
    กล่อง "อ่านต่อในชุดนี้" ท้ายเรื่อง (เรื่องในชุดไม่ซ้ำในเรื่องที่เกี่ยวข้อง) · ชิปชุดบน /stories · `/stories/series/[id]` ไม่มีเรื่องเผยแพร่ = 404
  · ชุด ≠ พื้นที่ที่เกี่ยวข้อง: ชุด = หลายเรื่องแยกกันแต่อ่านต่อกัน, ActivityArea = เรื่องเดียวที่ยกหลายพื้นที่
- ยังไม่เผยแพร่: แอดมินดูตัวอย่างที่ `/stories/[id]` ได้ (แถบเหลือง, รูปผ่าน /api/files) คนอื่น 404
- **รูปบนหน้าสาธารณะเป็น 16:9 เต็มกรอบเสมอ** — `/api/public-files/[id]?v=card` (640×360) / `?v=cover` (1280×720, ใช้กับ
  รูปปก/แกลเลอรี/og:image) ผ่าน `lib/imageVariant.ts` (sharp: ตัดขอบพื้นเรียบ → ครอบ 16:9 position attention → WebP,
  cache ที่ uploads/.cache/) · ตัดขอบแล้วเหลือ <50% = ไม่ตัด · คลิกรูปในแกลเลอรีเปิดไฟล์ต้นฉบับ · sharp อยู่ใน package.json แล้ว
- **เรื่องที่ยังไม่มีรูปเปิดเผย → แสดงโลโก้ประเด็นย่อย (หรือประเด็นหลัก) ในวงกลมขาวกลางกรอบ** (`storyLogoUrl()` ใน `lib/story.ts`)
  ผ่าน `/api/public-logo/...` เพราะ `/api/files/category-logos/...` ต้อง login — ไม่มีโลโก้ทั้งคู่ = ไอคอนหนังสือ
- `metadataBase` ใน layout.tsx จาก NEXTAUTH_URL → og:image เป็น URL เต็ม (ต้องตั้ง NEXTAUTH_URL โดเมนจริงบน production)
- เนื้อหา: storyLead (ว่าง = description) / storyProcess / storyLessons + ตัวเลขความครอบคลุม ภาคี นโยบาย ดึงจากงานอัตโนมัติ

## รูปโปรไฟล์
- **รูปใหม่เก็บที่ `uploads/avatars/` แล้วอ้างเป็น `/api/files/avatars/...`** (ต้อง login ถึงเปิดได้)
  — ห้ามเก็บลง `public/img` แบบ buddhistlent เพราะ production ไม่ serve ไฟล์ที่เพิ่มหลัง build
- รูปเก่าที่เป็น `/img/...` (มาจาก signup เดิม) ยังแสดงได้ปกติ ไม่ต้องย้าย
- ย่อ/แปลงรูปฝั่ง browser ก่อนอัปโหลด (HEIC→JPEG, ≤0.5MB, ≤800px)
- แก้โปรไฟล์แล้วต้องเรียก `session.update()` — `authOptions.jwt` รองรับ `trigger === 'update'`
  เพื่อให้ชื่อ/รูปบน Navbar เปลี่ยนทันทีโดยไม่ต้อง login ใหม่

## Auth Rules (เหมือน buddhistlent)
- Role: `member` (เจ้าหน้าที่) / `admin` / `superadmin` / **`pending`** — dashboard เข้าได้ทั้ง admin และ superadmin
- **สมัครใหม่ (ฟอร์ม + Google) = `pending` รอแอดมินอนุมัติ** (1 ต.ค. 2026 — เดิมได้ member ทันที คนนอกสมัครแล้วเห็นชื่อเจ้าหน้าที่/หมุดจริง)
  · pending เห็นแค่ข้อมูลสาธารณะ: แผนที่โหมดสาธารณะ, /stories, โปรไฟล์ตัวเอง · `/activity/*` → `/auth/pending` (proxy.ts)
  · API ภายในเช็ค `isStaffRole()` (activityMeta) ตอบ 403: activities/[id], export, files (ยกเว้น avatars/), geo/*, tiles
  · **เพิ่ม API/หน้าภายในใหม่ต้องเช็ค `isStaffRole` ไม่ใช่แค่ `session?.user`**
  · อนุมัติ = `/dashboard/setting/admin` แท็บ "รออนุมัติ" (เปิดให้เองถ้ามี) → member · แดชบอร์ดมีแถบเตือนจำนวนรออนุมัติ
  · **ปฏิเสธ** = ลบบัญชี (`DELETE /api/admin/users/[id]`) ได้เฉพาะ pending ที่ไม่มีงาน/ทีม/ประวัติ + ลบรูป avatars ตามไป
  · สมัครใหม่ → อีเมลแจ้งเฉพาะกล่อง `EMAIL_USER` ของเว็บ (+ `SIGNUP_NOTIFY_TO` คั่นด้วย , ถ้าตั้ง) ผ่าน `notifyAdminsOfSignup()` ใน `lib/mailer.ts`
    — **เลิก BCC แอดมินทุกคน** (12 พ.ย. 2026: เมลไปโผล่กล่อง sdn.warehouse ที่ใช้กับ activerun/runphoto)
    (transporter Gmail ใช้ร่วมกับลืมรหัสผ่าน · ไม่ await — ส่งพลาดไม่ทำให้สมัครล้ม · ไม่มี EMAIL_USER = ข้าม)
  · jwt callback อ่าน role จาก DB ใหม่ทุกครั้งที่ token ยังเป็น pending → อนุมัติแล้วใช้ได้ทันที (หน้า /auth/pending มีปุ่มรีเฟรช)
  · pending ไม่อยู่ในรายชื่อเลือกทีมงาน (`teamPeople`) และรายชื่อเครือข่าย (/dashboard/people)
- Session JWT มี `id, firstName, lastName, role, image` (ผ่าน callbacks ใน authOptions)
- Password: bcrypt, ขั้นต่ำ 5 ตัวอักษร (เช็คทั้ง frontend/backend)
- Reset token: crypto 32 bytes hex, หมดอายุ 1 ชั่วโมง
- **Google Sign-In** (แนวเดียวกับ activerun): ไม่ใช้ PrismaAdapter (schema ไม่มี Account/Session) —
  `callbacks.signIn` find-or-create User เอง: อีเมลตรงบัญชีเดิม = เข้าบัญชีเดิม (ไม่ทับชื่อ/รูป/role),
  อีเมลใหม่ = สร้าง role `member` · ปุ่ม `components/auth/GoogleSignInButton.tsx` ใช้ทั้ง signin/signup
  · OAuth client อยู่ในบัญชี Google `sdnthailandbackup@gmail.com` โปรเจกต์ GCP **sdnthailand** (`precise-ratio-463904-n8`)
  · redirect URI ที่ลงทะเบียนแล้ว: `http://localhost:3000` และ `https://network.sdnthailand.com` + `/api/auth/callback/google`
  · แอปยังอยู่โหมด **Testing** — login ได้เฉพาะ test users (ตอนนี้: sdnthailandbackup, sdn.warehouse) ต้องกด Publish app ก่อนเปิดใช้จริง
- Admin ห้าม demote ตัวเอง · role ของ superadmin แก้ได้เฉพาะ superadmin ด้วยกัน
- **เพิ่ม/แก้/ลบ Activity: admin/superadmin เท่านั้น** (ผู้ใช้ตัดสินใจ 1 ต.ค. 2026 — member ดูได้อย่างเดียว)
  ใช้ `canCreateActivity()` / `canEditActivity()` ใน `lib/activityMeta.ts` เสมอ (เช็คทั้ง API และหน้า UI —
  POST/PATCH/DELETE ตอบ 403, `/activity/new` redirect, ซ่อนปุ่ม "บันทึกงานใหม่" ใน /activity และ /profile)
  · เบอร์ผู้ประสานงานยังเห็นได้ทั้งแอดมิน + ทีมงานของงานนั้น (`canSeeCoordinatorContact`)
- **เปลี่ยนผู้เขียน (เจ้าของงาน) ได้เฉพาะ superadmin** (ผู้ใช้ตัดสินใจ ก.ย. 2026) — ช่อง "ผู้เขียน" แบบ WordPress บนหน้าแก้ไข
  (`AuthorPicker.tsx` เลือกแล้วบันทึกทันที) + โอนหลายงานในตารางแอดมิน · ทั้งคู่ใช้ `POST /api/admin/activities/transfer` + audit

## บัญชีทดสอบ (จาก seed scripts — รหัสผ่าน `12345` ทุกบัญชี)
| อีเมล | role | ใช้ทดสอบ |
|---|---|---|
| somchai@test.sdn | member | เจ้าของงานหลัก (มีงานเยอะสุด ใช้ทดสอบ pagination) |
| somying@test.sdn | member | ทับซ้อนพื้นที่กับสมชายระดับตำบล (เชียงราย) |
| wichai@test.sdn / pranee@test.sdn / thanakorn@test.sdn | member | กระจายพื้นที่อื่น |
| admin@test.sdn | admin | แดชบอร์ด/จัดการผู้ใช้ |
| super@test.sdn | superadmin | สิทธิ์สูงสุด |
| sdn.warehouse@gmail.com | superadmin | บัญชีจริงของเจ้าของโปรเจค (yongyut yodjarn) — มีงานศพปลอดเหล้า 49 งาน |

> **26 ก.ย. 2026 ล้างงานทดสอบทั้งหมดแล้ว** เหลือเฉพาะงานศพปลอดเหล้า 49 งาน (#83–#131) — บัญชี @test.sdn ยังอยู่แต่ไม่มีงาน
> ต้องการข้อมูลทดสอบ (pagination/ทับซ้อน) ให้รัน `node scripts/seed-test-data.mjs && node scripts/seed-test-bulk.mjs` แล้ว `--clean` หลังใช้

## แนวทางทดสอบ
ทดสอบด้วยเบราว์เซอร์จริงเสมอก่อนบอกว่า "เสร็จ" (build ผ่าน ≠ ใช้งานได้)
- คู่มือเต็ม + เช็กลิสต์: `.claude/skills/qa-e2e/SKILL.md` (เรียกด้วย skill `qa-e2e`)
- สคริปต์พร้อมใช้ (ปรับตามสิทธิ์ ต.ค. 2026 แล้ว — แอดมินเป็นคนสร้างงาน, ลบงานทดสอบถาวรเองทุกสคริปต์):
  `scripts/qa/full-flow.mjs` (ครบวงจร), `scripts/qa/map-ui.mjs` (หน้าแผนที่ ทีมงาน + โหมดสาธารณะ),
  `scripts/qa/team-policy-trash.mjs` (ทีมงาน + นโยบาย + ถังขยะ — ลบงานทดสอบถาวรเองตอนจบ)
  `scripts/qa/lightbox.mjs` (พรีวิวรูปเต็มจอ ใช้งาน #85 ที่มี 5 รูป),
  `scripts/qa/survey.mjs` (แบบสำรวจ ติ๊ก/แนบ/เลิกติ๊ก · ต้องตั้ง `SURVEY_PDF=<ไฟล์>` · ลบงานทดสอบถาวรเอง),
  `scripts/qa/links.mjs` (แนบลิงก์ → แก้ → เผยแพร่ → หน้าสาธารณะ · ลบงานทดสอบถาวรเอง)
```bash
mkdir -p /tmp/sdn-qa
node ~/.claude/skills/browser-automation/browser.mjs http://localhost:3000/ --script scripts/qa/full-flow.mjs
```

## Environment Variables (.env)
```env
DATABASE_URL="mysql://root:root@localhost:3306/StopDrinkNetwork?schema=public"
NEXTAUTH_URL="http://localhost:3000/"
NEXTAUTH_SECRET="..."
EMAIL_USER="..." / EMAIL_PASS="..."   # Gmail SMTP สำหรับ forgot-password + แจ้งสมัครใหม่
SIGNUP_NOTIFY_TO="a@x.com,b@y.com"   # (ไม่บังคับ) ผู้รับแจ้งสมัครใหม่เพิ่มจาก EMAIL_USER
GOOGLE_CLIENT_ID="..." / GOOGLE_CLIENT_SECRET="..."   # Google OAuth (บัญชี sdnthailandbackup@gmail.com)
NEXT_PUBLIC_GISTDA_API_KEY="..." / GISTDA_API_BASE_URL="https://api.sphere.gistda.or.th"   # GISTDA Sphere (ชื่อเดียวกับ sdn-mapportal)
#   ใช้ฝั่ง server เท่านั้นผ่าน lib/sphere.ts — ห้ามอ้างใน client component · ต้องใส่ใน env production ด้วย
```

<!-- BEGIN:nextjs-agent-rules -->

# This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->
