import type { DiaryDomainEvent } from "@/types/diary";

const diaryEventTarget = new EventTarget();
const EVENT_NAME = "monkey-diary-event";

export function emitDiaryEvent(event: DiaryDomainEvent) {
  diaryEventTarget.dispatchEvent(new CustomEvent<DiaryDomainEvent>(EVENT_NAME, { detail: event }));
  if (typeof window !== "undefined") {
    window.dispatchEvent(new CustomEvent<DiaryDomainEvent>(EVENT_NAME, { detail: event }));
  }
}

export function subscribeToDiaryEvents(listener: (event: DiaryDomainEvent) => void) {
  const handler = (event: Event) => listener((event as CustomEvent<DiaryDomainEvent>).detail);
  diaryEventTarget.addEventListener(EVENT_NAME, handler);
  return () => diaryEventTarget.removeEventListener(EVENT_NAME, handler);
}

export const diaryBrowserEventName = EVENT_NAME;
