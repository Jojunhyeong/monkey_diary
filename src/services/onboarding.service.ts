export const ONBOARDING_STORAGE_KEY = "monkey-diary-onboarding";
export const ONBOARDING_EVENT = "monkey-diary:onboarding-change";

export function isOnboardingComplete() {
  if (typeof window === "undefined") return true;
  return window.localStorage.getItem(ONBOARDING_STORAGE_KEY) === "complete";
}

export function setOnboardingComplete(complete: boolean) {
  if (complete) {
    window.localStorage.setItem(ONBOARDING_STORAGE_KEY, "complete");
  } else {
    window.localStorage.removeItem(ONBOARDING_STORAGE_KEY);
  }
  window.dispatchEvent(new Event(ONBOARDING_EVENT));
}

