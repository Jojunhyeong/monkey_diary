import { Check, Cloud, CloudOff, LoaderCircle } from "lucide-react";
import type { AutosaveStatus } from "@/services/draft-autosave.service";

export function DiaryAutosaveStatus({ status }: { status: AutosaveStatus }) {
  const content = {
    idle: { icon: Cloud, text: "변경사항 있음" },
    saving: { icon: LoaderCircle, text: "임시저장 중" },
    saved: { icon: Check, text: "임시저장됨" },
    error: { icon: CloudOff, text: "저장 실패 · 내용은 화면에 유지돼요" },
  }[status];
  const Icon = content.icon;
  return (
    <span className={`autosave-status autosave-status--${status}`} role="status">
      <Icon aria-hidden="true" className={status === "saving" ? "spin" : ""} />
      {content.text}
    </span>
  );
}
