import { HardDrive, ShieldCheck } from "lucide-react";

export function OutfitPrivacyNotice() {
  return (
    <div className="outfit-privacy-notice">
      <ShieldCheck aria-hidden="true" />
      <div>
        <strong>사진은 이 기기 안에서만 보관돼요</strong>
        <p>현재는 서버나 외부 AI로 전송하지 않으며, 압축된 Blob 형태로 IndexedDB에 저장합니다.</p>
      </div>
      <HardDrive aria-hidden="true" />
    </div>
  );
}
