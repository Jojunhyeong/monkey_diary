"use client";

import { RefreshCw } from "lucide-react";
import { useEffect, useState } from "react";
import { AppToast } from "@/components/ui/app-toast";

export function UpdateAvailableToast() {
  const [waitingWorker, setWaitingWorker] = useState<ServiceWorker | null>(null);
  const [registrationFailed, setRegistrationFailed] = useState(false);

  useEffect(() => {
    if (process.env.NODE_ENV !== "production" || !("serviceWorker" in navigator)) return;

    let registration: ServiceWorkerRegistration | undefined;
    const register = async () => {
      try {
        registration = await navigator.serviceWorker.register("/sw.js", { scope: "/" });
        if (registration.waiting) setWaitingWorker(registration.waiting);
        registration.addEventListener("updatefound", () => {
          const installing = registration?.installing;
          installing?.addEventListener("statechange", () => {
            if (installing.state === "installed" && navigator.serviceWorker.controller) {
              setWaitingWorker(installing);
            }
          });
        });
      } catch (cause) {
        console.error("Service worker registration failed", cause);
        setRegistrationFailed(true);
      }
    };
    void register();
  }, []);

  if (registrationFailed) {
    return <AppToast><span>오프라인 준비에 실패했어요. 온라인에서 새로고침해 주세요.</span></AppToast>;
  }
  if (!waitingWorker) return null;
  return (
    <AppToast>
      <span>새로운 버전이 준비됐어요.</span>
      <button
        onClick={() => {
          navigator.serviceWorker.addEventListener(
            "controllerchange",
            () => window.location.reload(),
            { once: true },
          );
          waitingWorker.postMessage({ type: "SKIP_WAITING" });
        }}
        type="button"
      >
        <RefreshCw aria-hidden="true" size={16} /> 업데이트
      </button>
    </AppToast>
  );
}
