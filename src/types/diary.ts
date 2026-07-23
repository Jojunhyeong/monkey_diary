export type DiaryWritingMode = "typing" | "handwriting";
export type DiaryStatus = "draft" | "published";
export type DiaryMood =
  | "신나요"
  | "행복해요"
  | "평범해요"
  | "설레요"
  | "피곤해요"
  | "우울해요"
  | "속상해요"
  | "화나요";
export type DiaryWeather = "맑음" | "흐림" | "비" | "눈" | "바람";
export type PaperBackground = "plain" | "lined" | "grid" | "dotted" | "dated";
export type HandwritingTool = "pen" | "highlighter" | "eraser" | "select";

export interface TypedDocument {
  version: 1;
  html: string;
  plainText: string;
}

export interface DiaryEntry {
  id: string;
  status: DiaryStatus;
  date: string;
  writingMode: DiaryWritingMode;
  title: string;
  typedDocument: TypedDocument | null;
  handwritingDocumentId: string | null;
  thumbnailMediaId: string | null;
  photoMediaIds: string[];
  mood: DiaryMood | null;
  weather: DiaryWeather | null;
  stickerIds: string[];
  outfitId: string | null;
  createdAt: string;
  updatedAt: string;
  rewardClaimed: boolean;
}

export interface StrokePoint {
  x: number;
  y: number;
  pressure: number;
  timestamp: number;
}

export interface HandwritingStroke {
  id: string;
  tool: Exclude<HandwritingTool, "eraser" | "select">;
  points: StrokePoint[];
  color: string;
  width: number;
  opacity: number;
  createdAt: string;
}

export interface HandwritingElement {
  id: string;
  type: "photo" | "sticker";
  value: string;
  x: number;
  y: number;
  width: number;
  height: number;
}

export interface HandwritingPage {
  id: string;
  backgroundType: PaperBackground;
  strokes: HandwritingStroke[];
  elements: HandwritingElement[];
  order: number;
}

export interface HandwritingDocument {
  id: string;
  diaryId: string;
  version: 1;
  width: number;
  height: number;
  pages: HandwritingPage[];
  thumbnailMediaId: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface DiaryEditorSnapshot {
  diaryId: string;
  date: string;
  writingMode: DiaryWritingMode;
  title: string;
  mood: DiaryMood | null;
  weather: DiaryWeather | null;
  stickerIds: string[];
  photoMediaIds: string[];
  typedDocument: TypedDocument | null;
  handwritingDocument: HandwritingDocument | null;
  outfitId: string | null;
}

export interface DiaryDraft {
  id: string;
  diaryId: string;
  date: string;
  writingMode: DiaryWritingMode;
  snapshot: DiaryEditorSnapshot;
  updatedAt: string;
}

export interface MediaAsset {
  id: string;
  kind: "photo" | "thumbnail";
  name: string;
  mimeType: string;
  blob: Blob;
  width: number;
  height: number;
  createdAt: string;
}

export interface DiaryDomainEvent {
  type: "diary.created" | "diary.updated" | "diary.deleted";
  diaryId: string;
  occurredAt: string;
}
