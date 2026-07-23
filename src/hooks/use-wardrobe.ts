"use client";

import { useEffect, useState } from "react";
import { outfitBrowserEventName } from "@/services/outfit-events";
import { outfitService } from "@/services/outfit.service";
import type { WardrobeLook } from "@/types/outfit";

export function useWardrobe() {
  const [looks, setLooks] = useState<WardrobeLook[]>([]);
  const [loading, setLoading] = useState(true);
  useEffect(() => {
    let active = true;
    const load = () => {
      void outfitService.listLooks().then((result) => {
        if (!active) return;
        setLooks(result);
        setLoading(false);
      });
    };
    const initial = window.setTimeout(load, 0);
    window.addEventListener(outfitBrowserEventName, load);
    return () => {
      active = false;
      window.clearTimeout(initial);
      window.removeEventListener(outfitBrowserEventName, load);
    };
  }, []);
  return { looks, loading };
}
