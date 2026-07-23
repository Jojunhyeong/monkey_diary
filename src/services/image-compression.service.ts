import type { MediaAsset } from "@/types/diary";

const ALLOWED_TYPES = new Set(["image/jpeg", "image/png", "image/webp", "image/heic", "image/heif"]);
const MAX_FILE_SIZE = 12 * 1024 * 1024;

export async function compressImage(file: File): Promise<MediaAsset> {
  if (!ALLOWED_TYPES.has(file.type)) throw new Error("JPG, PNG, WebP, HEIC 이미지만 추가할 수 있어요.");
  if (file.size > MAX_FILE_SIZE) throw new Error("사진은 12MB 이하만 추가할 수 있어요.");

  let bitmap: ImageBitmap;
  try {
    bitmap = await createImageBitmap(file, { imageOrientation: "from-image" });
  } catch {
    throw new Error("이 사진을 브라우저에서 읽을 수 없어요. JPG 또는 PNG로 변환한 뒤 다시 시도해 주세요.");
  }
  const scale = Math.min(1, 1800 / Math.max(bitmap.width, bitmap.height));
  const width = Math.round(bitmap.width * scale);
  const height = Math.round(bitmap.height * scale);
  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  const context = canvas.getContext("2d");
  if (!context) throw new Error("사진을 처리할 수 없어요.");
  context.drawImage(bitmap, 0, 0, width, height);
  bitmap.close();
  const blob = await new Promise<Blob>((resolve, reject) =>
    canvas.toBlob(
      (result) => (result ? resolve(result) : reject(new Error("사진 압축에 실패했어요."))),
      "image/jpeg",
      0.82,
    ),
  );
  return {
    id: crypto.randomUUID(),
    kind: "photo",
    name: file.name,
    mimeType: blob.type,
    blob,
    width,
    height,
    createdAt: new Date().toISOString(),
  };
}
