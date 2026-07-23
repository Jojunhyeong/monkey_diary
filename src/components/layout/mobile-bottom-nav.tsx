"use client";

import { CalendarDays, Home, PenLine, Settings, Shirt, Store } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";

const items = [
  { label: "홈", href: "/", icon: Home },
  { label: "일기", href: "/diary/new", icon: PenLine },
  { label: "캘린더", href: "/calendar", icon: CalendarDays },
  { label: "옷장", href: "/wardrobe", icon: Shirt },
  { label: "상점", href: "/shop", icon: Store },
  { label: "설정", href: "/settings", icon: Settings },
];

export function MobileBottomNav() {
  const pathname = usePathname();
  return (
    <nav aria-label="모바일 주요 메뉴" className="bottom-nav">
      {items.map(({ label, href, icon: Icon }) => {
        const active = href === "/" ? pathname === "/" : pathname.startsWith(href.split("?")[0]);
        return (
        <Link aria-current={active ? "page" : undefined} className={active ? "active" : ""} href={href} key={label}>
          <Icon aria-hidden="true" size={21} />
          <span>{label}</span>
        </Link>
        );
      })}
    </nav>
  );
}
