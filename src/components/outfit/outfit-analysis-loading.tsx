import { Banana } from "lucide-react";
import { MonkeyCharacter } from "@/components/monkey/monkey-character";

export function OutfitAnalysisLoading() {
  return (
    <div className="outfit-analysis-loading" role="status">
      <div className="analysis-character">
        <MonkeyCharacter size={180} />
        <span className="analysis-lens" aria-hidden="true">🔍</span>
        <Banana aria-hidden="true" className="analysis-banana" />
      </div>
      <h2>몽이가 오늘의 옷을 살펴보고 있어요.</h2>
      <p>색상과 모양을 차근차근 확인하는 중이에요…</p>
      <div className="analysis-progress"><span /></div>
    </div>
  );
}
