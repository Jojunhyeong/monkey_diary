import type { AvatarParts } from "@/types/outfit";
import { AvatarLayer } from "./avatar-layer";

const layers = [
  "shadow",
  "hair-back",
  "body",
  "bottom",
  "top",
  "shoes",
  "hair-front",
  "bag",
  "accessory",
  "monkey",
  "decoration",
] as const;

export function AvatarRenderer({
  parts,
  className = "",
  label = "오늘의 코디를 입은 아바타와 원숭이",
}: {
  parts: AvatarParts;
  className?: string;
  label?: string;
}) {
  return (
    <svg
      aria-label={label}
      className={`avatar-renderer ${className}`}
      role="img"
      viewBox="0 0 380 480"
      xmlns="http://www.w3.org/2000/svg"
    >
      {layers.map((layer) => <AvatarLayer key={layer} layer={layer} parts={parts} />)}
    </svg>
  );
}
