import Link from "next/link";
import type { ButtonHTMLAttributes, ReactNode } from "react";
import { cn } from "@/lib/cn";

type CommonProps = {
  children: ReactNode;
  className?: string;
  variant?: "primary" | "secondary" | "ghost";
};

export function AppButton({
  children,
  className,
  variant = "primary",
  ...props
}: CommonProps & ButtonHTMLAttributes<HTMLButtonElement>) {
  return (
    <button className={cn("app-button", `app-button--${variant}`, className)} {...props}>
      {children}
    </button>
  );
}

export function AppButtonLink({
  children,
  className,
  variant = "primary",
  href,
}: CommonProps & { href: string }) {
  return (
    <Link className={cn("app-button", `app-button--${variant}`, className)} href={href}>
      {children}
    </Link>
  );
}
