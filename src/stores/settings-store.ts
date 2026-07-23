"use client";

import { create } from "zustand";
import { persist } from "zustand/middleware";
import {
  DEFAULT_APP_SETTINGS,
  type AppSettings,
} from "@/types/settings";

export const SETTINGS_STORAGE_KEY = "monkey-diary-settings";

interface SettingsState extends AppSettings {
  update: (changes: Partial<AppSettings>) => void;
  reset: () => void;
}

export const useSettingsStore = create<SettingsState>()(
  persist(
    (set) => ({
      ...DEFAULT_APP_SETTINGS,
      update: (changes) => set(changes),
      reset: () => set(DEFAULT_APP_SETTINGS),
    }),
    {
      name: SETTINGS_STORAGE_KEY,
      version: 1,
      partialize: (state) => ({
        version: state.version,
        fingerDrawing: state.fingerDrawing,
        pencilOnly: state.pencilOnly,
        defaultPaper: state.defaultPaper,
        penColor: state.penColor,
        penWidth: state.penWidth,
        autosaveInterval: state.autosaveInterval,
        reduceMotion: state.reduceMotion,
        notificationPrepared: state.notificationPrepared,
      }),
    },
  ),
);
