-- ============================================================================
-- Stop Drink Network — วัดในเครือข่าย (Temple + TempleFile) + FuneralPin.templeId · 14 ธ.ค. 2026
-- แอดมินลงข้อมูลวัด: ข้อตกลง · สิ่งที่ช่วยญาติโยม · ค่าใช้จ่าย · ผู้ติดต่อ (แสดงเบอร์เฉพาะวัดยินยอม) · รูป ≤5
-- รันหลัง 2026-11-23_funeral-pin-files.sql · **รันก่อน deploy** · Export สำรองก่อนเสมอ
-- ตรวจก่อนรัน: SHOW TABLES LIKE 'Temple';  → ต้องว่าง (ถ้ามีแล้ว = รันไปแล้ว ห้ามรันซ้ำ)
-- ============================================================================

-- AlterTable
ALTER TABLE `FuneralPin` ADD COLUMN `templeId` INTEGER NULL;

-- CreateTable
CREATE TABLE `Temple` (
    `id` INTEGER NOT NULL AUTO_INCREMENT,
    `name` VARCHAR(150) NOT NULL,
    `district` VARCHAR(100) NOT NULL,
    `amphoe` VARCHAR(100) NOT NULL,
    `province` VARCHAR(100) NOT NULL,
    `region` VARCHAR(40) NULL,
    `latitude` DOUBLE NOT NULL,
    `longitude` DOUBLE NOT NULL,
    `locationSource` VARCHAR(10) NOT NULL DEFAULT 'TAMBON',
    `agreements` JSON NULL,
    `agreementNote` VARCHAR(255) NULL,
    `services` JSON NULL,
    `costs` JSON NULL,
    `about` TEXT NULL,
    `contactName` VARCHAR(120) NULL,
    `contactRole` VARCHAR(60) NULL,
    `contactPhone` VARCHAR(40) NULL,
    `contactLine` VARCHAR(60) NULL,
    `contactPublic` BOOLEAN NOT NULL DEFAULT false,
    `contactConsentNote` VARCHAR(255) NULL,
    `isPublished` BOOLEAN NOT NULL DEFAULT false,
    `createdById` INTEGER NULL,
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `updatedAt` DATETIME(3) NOT NULL,

    INDEX `Temple_isPublished_idx`(`isPublished`),
    INDEX `Temple_province_idx`(`province`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `TempleFile` (
    `id` INTEGER NOT NULL AUTO_INCREMENT,
    `templeId` INTEGER NOT NULL,
    `filePath` VARCHAR(255) NOT NULL,
    `fileName` VARCHAR(255) NOT NULL,
    `mimeType` VARCHAR(100) NOT NULL,
    `size` INTEGER NOT NULL,
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),

    INDEX `TempleFile_templeId_idx`(`templeId`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateIndex
CREATE INDEX `FuneralPin_templeId_idx` ON `FuneralPin`(`templeId`);

-- AddForeignKey
ALTER TABLE `FuneralPin` ADD CONSTRAINT `FuneralPin_templeId_fkey` FOREIGN KEY (`templeId`) REFERENCES `Temple`(`id`) ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `Temple` ADD CONSTRAINT `Temple_createdById_fkey` FOREIGN KEY (`createdById`) REFERENCES `User`(`id`) ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `TempleFile` ADD CONSTRAINT `TempleFile_templeId_fkey` FOREIGN KEY (`templeId`) REFERENCES `Temple`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;



-- ตรวจหลังรัน: SHOW COLUMNS FROM `Temple`;  → 24 คอลัมน์ · SHOW COLUMNS FROM `TempleFile`; → 7 คอลัมน์
--             SHOW COLUMNS FROM `FuneralPin` LIKE 'templeId';  → 1 แถว
