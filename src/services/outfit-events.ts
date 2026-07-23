import type { OutfitDomainEvent } from "@/types/outfit";

export const outfitBrowserEventName = "monkey-outfit-event";

export function emitOutfitEvent(event: OutfitDomainEvent) {
  if (typeof window !== "undefined") {
    window.dispatchEvent(new CustomEvent<OutfitDomainEvent>(outfitBrowserEventName, { detail: event }));
  }
}
