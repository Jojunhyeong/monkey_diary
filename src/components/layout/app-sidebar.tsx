"use client";

import { Banana, CalendarDays, Home, PawPrint, PenLine, Settings, Shirt, Store } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { InstallPwaButton } from "@/components/pwa/install-pwa-button";
import { MonkeyCharacter } from "@/components/monkey/monkey-character";
import { BananaBalance } from "./banana-balance";

const items = [
  { label: "홈", href: "/", icon: Home },
  { label: "일기 쓰기", href: "/diary/new", icon: PenLine },
  { label: "캘린더", href: "/calendar", icon: CalendarDays },
  { label: "나의 옷장", href: "/wardrobe", icon: Shirt },
  { label: "바나나 상점", href: "/shop", icon: Store },
  { label: "몽이 꾸미기", href: "/monkey", icon: PawPrint },
  { label: "설정", href: "/settings", icon: Settings },
];

export function AppSidebar() {
  const pathname = usePathname();
  return (
    <aside className="sidebar">
      <Link className="brand" href="/">
        <span className="brand-mark"><Banana aria-hidden="true" /></span>
        <span>원숭이<br />다이어리</span>
      </Link>
      <nav aria-label="주요 메뉴">
        {items.map(({ label, href, icon: Icon }) => {
          const active = href === "/" ? pathname === "/" : pathname.startsWith(href.split("?")[0]);
          return (
          <Link aria-current={active ? "page" : undefined} className={active ? "active" : ""} href={href} key={label}>
            <Icon aria-hidden="true" size={21} />
            {label}
          </Link>
          );
        })}
      </nav>
      <div className="sidebar-footer">
        <MonkeyCharacter size={82} />
        <div className="balance-row">
          <span>내 바나나</span>
          <BananaBalance />
        </div>
        <InstallPwaButton />
      </div>
    </aside>
  );
}
