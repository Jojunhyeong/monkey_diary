export const economyBrowserEventName = "monkey-economy-event";

export function emitEconomyChange() {
  if (typeof window !== "undefined") window.dispatchEvent(new Event(economyBrowserEventName));
}
