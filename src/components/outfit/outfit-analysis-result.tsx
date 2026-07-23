"use client";

import { CheckCircle2, PencilRuler, RefreshCw, Save } from "lucide-react";
import { AvatarPartSelector } from "@/components/avatar/avatar-part-selector";
import { AvatarRenderer } from "@/components/avatar/avatar-renderer";
import type { AvatarParts, OutfitAnalysisResult as AnalysisResult } from "@/types/outfit";

const partLabels = [
  ["hair", "헤어"],
  ["top", "상의"],
  ["bottom", "하의"],
  ["shoes", "신발"],
  ["bag", "가방"],
] as const;

export function OutfitAnalysisResult({
  result,
  avatarParts,
  editing,
  onAvatarChange,
  onEdit,
  onSave,
  onRetry,
  onReselect,
}: {
  result: AnalysisResult;
  avatarParts: AvatarParts;
  editing: boolean;
  onAvatarChange: (parts: AvatarParts) => void;
  onEdit: () => void;
  onSave: () => void;
  onRetry: () => void;
  onReselect: () => void;
}) {
  return (
    <div className="analysis-result">
      <div className="avatar-result-preview">
        <span className="section-kicker">AVATAR PREVIEW</span>
        <h2>몽이가 찾아본 오늘의 코디</h2>
        <AvatarRenderer parts={avatarParts} />
        <div className="result-tags">{result.styleTags.map((tag) => <span key={tag}>#{tag}</span>)}</div>
      </div>
      <div className="analysis-result-panel">
        {editing ? (
          <AvatarPartSelector onChange={onAvatarChange} value={avatarParts} />
        ) : (
          <>
            <div className="result-heading"><CheckCircle2 /><div><strong>분석이 끝났어요!</strong><p>결과가 다르면 직접 바꿀 수 있어요.</p></div></div>
            <dl className="analysis-parts">
              {partLabels.map(([key, label]) => {
                const part = result[key];
                return (
                  <div key={key}>
                    <dt>{label}</dt>
                    <dd>{part ? ("style" in part ? part.style : part.type).replaceAll("_", " ") : "없음"}</dd>
                    <span>{part ? Math.round(part.confidence * 100) : 100}%</span>
                  </div>
                );
              })}
            </dl>
          </>
        )}
        <div className="result-actions">
          <button className="primary" onClick={onSave} type="button"><Save /> 이 코디 저장하기</button>
          {!editing && <button onClick={onEdit} type="button"><PencilRuler /> 직접 수정하기</button>}
          <button onClick={onRetry} type="button"><RefreshCw /> 다시 분석하기</button>
          <button onClick={onReselect} type="button">사진 다시 선택하기</button>
        </div>
      </div>
    </div>
  );
}
