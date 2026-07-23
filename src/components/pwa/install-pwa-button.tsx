"use client";

import { Download, Share } from "lucide-react";
import { useEffect, useState, useSyncExternalStore } from "react";
import { AppDialog } from "@/components/ui/app-dialog";

interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: "accepted" | "dismissed"; platform: string }>;
}

function standaloneSnapshot() {
  return window.matchMedia("(display-mode: standalone)").matches ||
    Boolean((navigator as Navigator & { standalone?: boolean }).standalone);
}

function subscribeStandalone(callback: () => void) {
  const media = window.matchMedia("(display-mode: standalone)");
  media.addEventListener("change", callback);
  window.addEventListener("appinstalled", callback);
  return () => {
    media.removeEventListener("change", callback);
    window.removeEventListener("appinstalled", callback);
  };
}

export function InstallPwaButton({ showStatus = false }: { showStatus?: boolean }) {
  const [promptEvent, setPromptEvent] = useState<BeforeInstallPromptEvent | null>(null);
  const [guideOpen, setGuideOpen] = useState(false);
  const standalone = useSyncExternalStore(subscribeStandalone, standaloneSnapshot, () => false);

  useEffect(() => {
    const handlePrompt = (event: Event) => {
      event.preventDefault();
      setPromptEvent(event as BeforeInstallPromptEvent);
    };
    const installed = () => setPromptEvent(null);
    window.addEventListener("beforeinstallprompt", handlePrompt);
    window.addEventListener("appinstalled", installed);
    return () => {
      window.removeEventListener("beforeinstallprompt", handlePrompt);
      window.removeEventListener("appinstalled", installed);
    };
  }, []);

  const install = async () => {
    if (!promptEvent) {
      setGuideOpen(true);
      return;
    }
    await promptEvent.prompt();
    await promptEvent.userChoice;
    setPromptEvent(null);
  };

  if (standalone) {
    return <span className="install-status">✓ 홈 화면 앱으로 실행 중</span>;
  }

  return (
    <>
      {showStatus && (
        <p className="pwa-install-copy">
          {promptEvent ? "이 브라우저에서 바로 설치할 수 있어요." : "수동 설치 안내를 확인할 수 있어요."}
        </p>
      )}
      <button className="install-button" onClick={() => void install()} type="button">
        <Download aria-hidden="true" size={18} />
        <span>{promptEvent ? "앱 설치하기" : "설치 방법 보기"}</span>
      </button>
      <AppDialog onClose={() => setGuideOpen(false)} open={guideOpen} title="홈 화면에 추가하기">
        <div className="install-guide">
          <Share aria-hidden="true" />
          <ol>
            <li>Safari 아래 또는 위의 <strong>공유</strong> 버튼을 눌러요.</li>
            <li><strong>홈 화면에 추가</strong>를 선택해요.</li>
            <li>오른쪽 위 <strong>추가</strong>를 누르면 완료돼요.</li>
          </ol>
          <p>브라우저에 따라 설치 메뉴 이름과 위치가 다를 수 있어요. 이미 앱으로 실행 중이면 이 안내가 표시되지 않아요.</p>
        </div>
        <div className="dialog-actions">
          <button className="primary" onClick={() => setGuideOpen(false)} type="button">확인</button>
        </div>
      </AppDialog>
    </>
  );
}
