import type { HTMLAttributes } from "react";
import { cn } from "@/lib/cn";

export function AppCard({ className, ...props }: HTMLAttributes<HTMLDivElement>) {
  return <div className={cn("app-card", className)} {...props} />;
}
