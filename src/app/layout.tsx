import type { Metadata, Viewport } from "next";
import { AppSidebar } from "@/components/layout/app-sidebar";
import { MobileBottomNav } from "@/components/layout/mobile-bottom-nav";
import { OfflineBanner } from "@/components/pwa/offline-banner";
import { UpdateAvailableToast } from "@/components/pwa/update-available-toast";
import { DatabaseHealthBanner } from "@/components/pwa/database-health-banner";
import { OnboardingGate } from "@/components/onboarding/onboarding-gate";
import { AppSettingsEffects } from "@/components/settings/app-settings-effects";
import "./globals.css";

export const metadata: Metadata = {
  title: "원숭이 다이어리",
  description: "오늘의 마음과 옷을 몽이와 함께 기록해요.",
  applicationName: "원숭이 다이어리",
  appleWebApp: {
    capable: true,
    statusBarStyle: "default",
    title: "몽이다이어리",
  },
  icons: {
    icon: "/icon.svg",
    apple: "/icon.svg",
  },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
  themeColor: "#FFD968",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="ko">
      <body>
        <OfflineBanner />
        <DatabaseHealthBanner />
        <div className="app-shell">
          <AppSidebar />
          <main className="main-content">{children}</main>
        </div>
        <MobileBottomNav />
        <UpdateAvailableToast />
        <AppSettingsEffects />
        <OnboardingGate />
      </body>
    </html>
  );
}
