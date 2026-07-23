import type { HandwritingPage, MediaAsset } from "@/types/diary";

export async function createHandwritingThumbnail(page: HandwritingPage): Promise<MediaAsset> {
  const canvas = document.createElement("canvas");
  canvas.width = 450;
  canvas.height = 600;
  const context = canvas.getContext("2d");
  if (!context) throw new Error("썸네일을 만들 수 없어요.");
  context.fillStyle = "#FFFDF8";
  context.fillRect(0, 0, canvas.width, canvas.height);
  context.scale(0.5, 0.5);
  for (const stroke of page.strokes) {
    if (stroke.points.length < 2) continue;
    context.beginPath();
    context.strokeStyle = stroke.color;
    context.globalAlpha = stroke.opacity;
    context.lineWidth = stroke.width;
    context.lineCap = "round";
    context.lineJoin = "round";
    context.moveTo(stroke.points[0].x, stroke.points[0].y);
    stroke.points.slice(1).forEach((point) => context.lineTo(point.x, point.y));
    context.stroke();
  }
  context.globalAlpha = 1;
  const blob = await new Promise<Blob>((resolve, reject) =>
    canvas.toBlob(
      (value) => (value ? resolve(value) : reject(new Error("썸네일 생성에 실패했어요."))),
      "image/webp",
      0.78,
    ),
  );
  return {
    id: crypto.randomUUID(),
    kind: "thumbnail",
    name: "handwriting-thumbnail.webp",
    mimeType: blob.type,
    blob,
    width: canvas.width,
    height: canvas.height,
    createdAt: new Date().toISOString(),
  };
}
