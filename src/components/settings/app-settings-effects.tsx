"use client";

import { useEffect } from "react";
import { useSettingsStore } from "@/stores/settings-store";

export function AppSettingsEffects() {
  const reduceMotion = useSettingsStore((state) => state.reduceMotion);
  useEffect(() => {
    document.documentElement.classList.toggle("reduce-motion", reduceMotion);
    return () => document.documentElement.classList.remove("reduce-motion");
  }, [reduceMotion]);
  return null;
}

