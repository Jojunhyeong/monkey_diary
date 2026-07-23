import type { WardrobeLook } from "@/types/outfit";
import { OutfitCard } from "./outfit-card";

export function WardrobeLookGrid({
  looks,
  onReuse,
}: {
  looks: WardrobeLook[];
  onReuse: (look: WardrobeLook) => void;
}) {
  return (
    <div className="wardrobe-look-grid">
      {looks.map((look) => <OutfitCard key={look.id} look={look} onReuse={onReuse} />)}
    </div>
  );
}
