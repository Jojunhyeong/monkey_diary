"use client";

import { Bell, Info, PawPrint, PenTool, RotateCcw, ShieldCheck } from "lucide-react";
import { useState } from "react";
import { InstallPwaButton } from "@/components/pwa/install-pwa-button";
import { useEconomy } from "@/hooks/use-economy";
import { setOnboardingComplete } from "@/services/onboarding.service";
import { equipmentService } from "@/services/equipment.service";
import { useSettingsStore } from "@/stores/settings-store";
import type { PaperBackground } from "@/types/diary";
import { BackupManager } from "./backup-manager";
import { StorageManager } from "./storage-manager";

const paperOptions: { value: PaperBackground; label: string }[] = [
  { value: "plain", label: "무지" },
  { value: "lined", label: "줄 노트" },
  { value: "grid", label: "모눈" },
  { value: "dotted", label: "도트" },
  { value: "dated", label: "날짜" },
];

export function SettingsPage() {
  const settings = useSettingsStore();
  const { profile } = useEconomy();
  const [nameMessage, setNameMessage] = useState("");

  return (
    <div className="settings-page">
      <header className="settings-header">
        <span className="section-kicker">MY PREFERENCES</span>
        <h1>설정</h1>
        <p>이 기기에서 사용할 기록 방식과 데이터 보관 방법을 관리해요.</p>
      </header>
      <div className="settings-grid">
        <section className="settings-card" aria-labelledby="monkey-setting-title">
          <div className="settings-card-heading">
            <div><span className="section-kicker">MONGY</span><h2 id="monkey-setting-title">원숭이 이름</h2></div>
            <PawPrint aria-hidden="true" />
          </div>
          <form
            className="settings-name-form"
            key={profile?.name}
            onSubmit={(event) => {
              event.preventDefault();
              const name = String(new FormData(event.currentTarget).get("name") ?? "");
              void equipmentService.rename(name)
                .then(() => setNameMessage("새 이름을 저장했어요."))
                .catch((cause: Error) => setNameMessage(cause.message));
            }}
          >
            <label>이름<input defaultValue={profile?.name ?? "몽이"} maxLength={12} name="name" /></label>
            <button type="submit">저장</button>
          </form>
          {nameMessage && <p className="settings-message" role="status">{nameMessage}</p>}
        </section>

        <section className="settings-card" aria-labelledby="writing-setting-title">
          <div className="settings-card-heading">
            <div><span className="section-kicker">HANDWRITING</span><h2 id="writing-setting-title">수기와 자동저장</h2></div>
            <PenTool aria-hidden="true" />
          </div>
          <div className="settings-fields">
            <label className="toggle-field">
              <span><strong>손가락으로 그리기</strong><small>Pencil 없이도 캔버스에 그려요.</small></span>
              <input checked={settings.fingerDrawing} disabled={settings.pencilOnly} onChange={(event) => settings.update({ fingerDrawing: event.target.checked })} type="checkbox" />
            </label>
            <label className="toggle-field">
              <span><strong>Pencil 우선 모드</strong><small>손가락은 화면 이동에 사용해요.</small></span>
              <input checked={settings.pencilOnly} onChange={(event) => settings.update({ pencilOnly: event.target.checked })} type="checkbox" />
            </label>
            <label>기본 종이
              <select onChange={(event) => settings.update({ defaultPaper: event.target.value as PaperBackground })} value={settings.defaultPaper}>
                {paperOptions.map((option) => <option key={option.value} value={option.value}>{option.label}</option>)}
              </select>
            </label>
            <label>기본 펜 색상
              <input aria-label="기본 펜 색상" onChange={(event) => settings.update({ penColor: event.target.value })} type="color" value={settings.penColor} />
            </label>
            <label>기본 펜 굵기 <strong>{settings.penWidth}px</strong>
              <input max="18" min="2" onChange={(event) => settings.update({ penWidth: Number(event.target.value) })} type="range" value={settings.penWidth} />
            </label>
            <label>자동저장 간격
              <select onChange={(event) => settings.update({ autosaveInterval: Number(event.target.value) })} value={settings.autosaveInterval}>
                <option value={700}>0.7초</option>
                <option value={1200}>1.2초</option>
                <option value={2000}>2초</option>
                <option value={3000}>3초</option>
              </select>
            </label>
          </div>
        </section>

        <section className="settings-card" aria-labelledby="experience-setting-title">
          <div className="settings-card-heading">
            <div><span className="section-kicker">EXPERIENCE</span><h2 id="experience-setting-title">앱 경험</h2></div>
            <Bell aria-hidden="true" />
          </div>
          <div className="settings-fields">
            <label className="toggle-field">
              <span><strong>애니메이션 줄이기</strong><small>움직임과 전환 효과를 최소화해요.</small></span>
              <input checked={settings.reduceMotion} onChange={(event) => settings.update({ reduceMotion: event.target.checked })} type="checkbox" />
            </label>
            <label className="toggle-field">
              <span><strong>기록 알림 준비</strong><small>서버 알림은 아직 보내지 않으며 선호만 저장해요.</small></span>
              <input checked={settings.notificationPrepared} onChange={(event) => settings.update({ notificationPrepared: event.target.checked })} type="checkbox" />
            </label>
          </div>
          <div className="settings-install">
            <strong>PWA 설치 상태</strong>
            <InstallPwaButton showStatus />
          </div>
          <button className="onboarding-replay" onClick={() => setOnboardingComplete(false)} type="button">
            <RotateCcw aria-hidden="true" /> 온보딩 다시 보기
          </button>
        </section>

        <BackupManager />
        <StorageManager />

        <section className="settings-card privacy-card" aria-labelledby="privacy-title">
          <div className="settings-card-heading">
            <div><span className="section-kicker">PRIVACY</span><h2 id="privacy-title">기기 저장과 개인정보</h2></div>
            <ShieldCheck aria-hidden="true" />
          </div>
          <ul>
            <li>현재 기록과 사진은 기본적으로 이 기기의 브라우저 저장소에만 저장돼요.</li>
            <li>브라우저 데이터나 앱을 삭제하면 기록이 사라질 수 있어 중요한 기록은 주기적으로 백업해야 해요.</li>
            <li>현재 목업 AI 분석은 사진을 외부 서버로 보내지 않고 기기 안에서 예시 결과를 만들어요.</li>
            <li>향후 실제 AI나 계정 동기화를 연결할 때는 전송 범위와 동의를 별도로 안내해야 해요.</li>
          </ul>
          <div className="app-info">
            <Info aria-hidden="true" />
            <span><strong>원숭이 다이어리 MVP</strong><small>앱 0.5.0 · IndexedDB schema v4 · 로컬 전용</small></span>
          </div>
        </section>
      </div>
    </div>
  );
}

