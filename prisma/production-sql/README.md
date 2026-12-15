# SQL สำหรับฐานข้อมูล production

เซิร์ฟเวอร์ deploy ด้วย `git pull` และแก้ฐานข้อมูลด้วย SQL โดยตรง (phpMyAdmin/mysql) — **ไม่รัน prisma migrate บนเซิร์ฟเวอร์**

## ลำดับ deploy เมื่อมีไฟล์ SQL ใหม่
1. สำรองฐานข้อมูล production (phpMyAdmin → Export)
2. รันไฟล์ SQL ที่ยังไม่เคยรัน **ตามลำดับชื่อไฟล์** (ดูตารางด้านล่าง)
3. Plesk → Git → Pull now → Node.js → Run script: build → Restart App (รายละเอียด: `docs/deploy-plesk.md`)

> ต้องรัน SQL **ก่อน** เปิดโค้ดใหม่ — โค้ดใหม่อ่านตาราง/คอลัมน์ใหม่ทันที

## ไฟล์ที่มี
| ไฟล์ | เนื้อหา | รันบน production แล้ว |
|---|---|---|
| `2026-09-27_upgrade.sql` | นโยบาย → ตาราง ActivityPolicy · ทีมงาน ActivityMember · ถังขยะ · role enum · index | **ไม่ต้องรัน** — production สร้างใหม่จาก dump ที่อัปเกรดแล้ว (27 ก.ย. 2026) |
| `2026-09-28_activity-links.sql` | ตาราง ActivityLink (แนบลิงก์ FB/YouTube/Drive/ข่าว) | ✅ รันแล้ว 28 ก.ย. 2026 (ตรวจโครงสร้าง 8 คอลัมน์ครบ) |
| `2026-10-01_activity-survey.sql` | ช่อง "มีแบบสำรวจ" (`Activity.hasSurvey`) + ไฟล์แบบสำรวจ (`ActivityAttachment.isSurvey`) | ✅ รันแล้ว 1 ต.ค. 2026 (ตรวจแล้ว: Activity.hasSurvey + ActivityAttachment.isSurvey มีครบ) |
| `2026-10-01_role-pending.sql` | role `pending` สำหรับบัญชีสมัครใหม่รออนุมัติ (**รันก่อน deploy**) | ✅ รันแล้ว 1 ต.ค. 2026 (ตรวจแล้ว: enum มี pending, ผู้ใช้เดิม 5 คน role คงเดิม) |
| `2026-10-02_activity-areas.sql` | ตาราง ActivityArea — งานเดียวปักได้หลายพื้นที่ (หมุดรองบนแผนที่) (**รันก่อน deploy**) | ✅ รันแล้ว 2 ต.ค. 2026 (ตรวจแล้ว: 14 คอลัมน์ + foreign key) |
| `2026-10-02_story-series.sql` | ชุดกรณีศึกษา: ตาราง StorySeries + Activity.seriesId/seriesOrder (**รันก่อน deploy**) | ✅ รันแล้ว 2 ต.ค. 2026 (ตรวจแล้ว: StorySeries 5 คอลัมน์ + Activity.seriesId/seriesOrder + foreign key) |
| `2026-10-02_farewell-events.sql` | ตาราง FarewellEvent — สถิติการใช้ "ส่งด้วยใจ" แบบไม่ระบุตัวตน (**รันก่อน deploy**) | ✅ รันแล้ว 2 ต.ค. 2026 (ตรวจแล้ว: 7 คอลัมน์) |
| `2026-10-13_transfer-funeral-northeast-lower.sql` | **ข้อมูลเท่านั้น** — โอนงานศพปลอดเหล้าภาคอีสานล่างจาก sdn.warehouse → suwanlaya.80@gmail.com (+ audit log, ไม่ขึ้นกับโค้ด รันเมื่อไหร่ก็ได้ ซ้ำได้) | ✅ รันแล้ว 13 ต.ค. 2026 (ตรวจแล้ว: โอน 14 งาน 8 จังหวัด → Suwanlaya tohsing, audit 14 แถว) |
| `2026-11-23_funeral-pins.sql` | ตาราง FuneralPin — แขกในงานปักหมุดงานศพปลอดเหล้า ไม่ต้อง login (**รันก่อน deploy**) | ✅ รันแล้ว 23 พ.ย. 2026 ผ่าน SSH (สำรองก่อนที่ /root/db-backups/ · ตรวจแล้ว 21 คอลัมน์) |
| `2026-11-23_funeral-pins-family.sql` | FuneralPin v2 — ต้อง login, ผู้ปัก (userId + FK), ชื่อผู้วายชนม์ + สิทธิ์แสดงชื่อ, วันที่/สถานที่/คำตอบแผน/ค่าใช้จ่าย (**รันก่อน deploy**, หลังไฟล์ funeral-pins) | ✅ รันแล้ว 23 พ.ย. 2026 ผ่าน SSH (ตรวจแล้ว 30 คอลัมน์) |
| `2026-11-23_funeral-pin-files.sql` | ตาราง FuneralPinFile — รูป ≤5 (สาธารณะ) + บิล/ใบเสร็จ ≤10 (แอดมิน+ผู้ปัก) ของหมุดครอบครัว (**รันก่อน deploy**, หลังไฟล์ funeral-pins-family) | ✅ รันแล้ว 23 พ.ย. 2026 ผ่าน SSH (ตรวจแล้ว 8 คอลัมน์) |
| `2026-12-14_temples.sql` | ตาราง Temple + TempleFile (วัดในเครือข่าย แอดมินลงข้อมูล) + FuneralPin.templeId (ครอบครัวเลือกวัดที่จัดงาน) (**รันก่อน deploy**, หลังไฟล์ funeral-pin-files) | ✅ รันแล้ว 15 ธ.ค. 2026 |
| `2026-12-15_temple_links.sql` | Temple.links (ลิงก์เรื่องราว/วิดีโอของวัด) (**รันก่อน deploy**, หลังไฟล์ temples) | ✅ รันแล้ว 15 ธ.ค. 2026 |

ไฟล์นี้ทดสอบแล้วกับสำเนาฐานข้อมูล ณ 27 ก.ย. 2026 (ก่อนปรับ) — ผลตรงกับ `schema.prisma` ทุกคอลัมน์
ถ้าฐานข้อมูล production เก่ากว่านั้น (เช่น ยังไม่มีตาราง WorkSubCategory หรือคอลัมน์ policyLevels) ห้ามรัน —
ส่งโครงสร้าง (Export แบบ Structure only) ให้ผู้พัฒนาสร้าง SQL ที่ตรงกับสภาพจริงก่อน
