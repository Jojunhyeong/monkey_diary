import { CheckCircle2, ScanLine } from "lucide-react";

const tips = [
  "밝은 곳에서 촬영해 주세요.",
  "머리부터 발끝까지 나오게 촬영해 주세요.",
  "몸 앞을 가리는 물건을 치워 주세요.",
  "복잡하지 않은 배경을 권장해요.",
  "옷의 색이 잘 보이도록 촬영해 주세요.",
];

export function OutfitPhotoGuide() {
  return (
    <section className="outfit-photo-guide">
      <div className="guide-illustration" aria-hidden="true">
        <ScanLine />
        <span>🧍‍♀️</span>
      </div>
      <div>
        <span className="section-kicker">PHOTO GUIDE</span>
        <h2>몽이가 옷을 잘 알아보는 촬영법</h2>
        <ul>{tips.map((tip) => <li key={tip}><CheckCircle2 />{tip}</li>)}</ul>
      </div>
    </section>
  );
}
