import { Banana, Keyboard, PencilLine, TextCursorInput } from "lucide-react";
import { MonkeyCharacter } from "@/components/monkey/monkey-character";
import { WritingModeCard } from "./writing-mode-card";

export function WritingModeSelector({ invalidMode = false }: { invalidMode?: boolean }) {
  return (
    <div className="diary-page mode-selector-page">
      <header className="diary-page-header">
        <span className="section-kicker">NEW STORY</span>
        <h1>오늘은 어떻게 기록할까요?</h1>
        <p>마음 가는 방식을 골라보세요. 작성 중인 기록은 자동으로 안전하게 저장돼요.</p>
      </header>
      {invalidMode && (
        <p className="editor-notice" role="alert">
          알 수 없는 작성 방식이에요. 아래에서 다시 선택해 주세요.
        </p>
      )}
      <div className="mode-selector-grid">
        <div className="mode-selector-card typing-choice">
          <div className="choice-art" aria-hidden="true">
            <Keyboard />
            <TextCursorInput />
            <Banana />
          </div>
          <WritingModeCard mode="typing" />
          <p>키보드로 빠르고 편하게 오늘을 기록해요.</p>
        </div>
        <div className="mode-selector-card handwriting-choice">
          <div className="choice-art">
            <PencilLine aria-hidden="true" />
            <span className="scribble" aria-hidden="true">오늘의 마음을 사각사각—</span>
            <MonkeyCharacter size={92} />
          </div>
          <WritingModeCard mode="handwriting" />
          <p>Apple Pencil로 종이 일기처럼 직접 기록해요.</p>
        </div>
      </div>
    </div>
  );
}
