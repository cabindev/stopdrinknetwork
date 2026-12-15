// app/lib/prepareUpload.ts — เตรียมไฟล์ก่อนอัปโหลด (browser): HEIC → JPEG แล้วย่อ ≤1920px ~1MB · PDF ส่งตามเดิม
// server เข้ารหัสใหม่และลบพิกัด GPS อีกชั้น — ใช้ร่วม ฟอร์มปักหมุดครอบครัว + ฟอร์มวัด
export async function prepareUpload(f: File): Promise<File> {
  if (f.type === 'application/pdf') return f;
  let file = f;
  if (/heic|heif/i.test(f.type) || /\.hei[cf]$/i.test(f.name)) {
    const heic2any = (await import('heic2any')).default;
    const blob = (await heic2any({ blob: f, toType: 'image/jpeg', quality: 0.9 })) as Blob;
    file = new File([blob], f.name.replace(/\.hei[cf]$/i, '.jpg'), { type: 'image/jpeg' });
  }
  if (!file.type.startsWith('image/')) return file;
  const imageCompression = (await import('browser-image-compression')).default;
  const out = await imageCompression(file, { maxSizeMB: 1, maxWidthOrHeight: 1920, useWebWorker: true });
  return new File([out], file.name, { type: out.type || file.type });
}
