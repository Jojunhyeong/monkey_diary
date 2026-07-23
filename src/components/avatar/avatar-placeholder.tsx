import Image from "next/image";
import { cn } from "@/lib/cn";

export function AvatarPlaceholder({ className }: { className?: string }) {
  return (
    <Image
      alt="노란 상의와 초록 바지를 입은 사용자 아바타"
      className={cn("avatar-image", className)}
      height={360}
      priority
      src="/avatar.svg"
      width={260}
    />
  );
}
