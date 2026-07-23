import { AlertCircle, PencilRuler, RefreshCw } from "lucide-react";
import { MonkeyCharacter } from "@/components/monkey/monkey-character";

export function OutfitErrorState({
  message,
  onRetry,
  onManual,
  onReselect,
}: {
  message: string;
  onRetry: () => void;
  onManual: () => void;
  onReselect: () => void;
}) {
  return (
    <div className="outfit-error-state">
      <MonkeyCharacter size={130} />
      <AlertCircle aria-hidden="true" />
      <h2>옷을 정확히 알아보기 어려웠어요</h2>
      <p>{message} 사진을 바꾸거나 직접 코디를 골라 계속할 수 있어요.</p>
      <div>
        <button onClick={onRetry} type="button"><RefreshCw /> 다시 분석</button>
        <button onClick={onManual} type="button"><PencilRuler /> 직접 선택</button>
        <button onClick={onReselect} type="button">사진 다시 선택</button>
      </div>
    </div>
  );
}
