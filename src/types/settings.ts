import type { PaperBackground } from "@/types/diary";

export interface AppSettings {
  version: 1;
  fingerDrawing: boolean;
  pencilOnly: boolean;
  defaultPaper: PaperBackground;
  penColor: string;
  penWidth: number;
  autosaveInterval: number;
  reduceMotion: boolean;
  notificationPrepared: boolean;
}

export const DEFAULT_APP_SETTINGS: AppSettings = {
  version: 1,
  fingerDrawing: true,
  pencilOnly: false,
  defaultPaper: "lined",
  penColor: "#4d3426",
  penWidth: 5,
  autosaveInterval: 1200,
  reduceMotion: false,
  notificationPrepared: false,
};

