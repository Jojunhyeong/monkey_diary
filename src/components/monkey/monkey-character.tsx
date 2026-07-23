import Image from "next/image";
import { cn } from "@/lib/cn";

export function MonkeyCharacter({ className, size = 160 }: { className?: string; size?: number }) {
  return (
    <Image
      alt="바나나를 들고 곁에 앉아 있는 원숭이 몽이"
      className={cn("character-image", className)}
      height={size}
      priority={size > 100}
      src="/monkey.svg"
      width={size}
    />
  );
}
