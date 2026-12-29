import type { Metadata, Viewport } from "next";
import { ClerkProvider } from "@clerk/nextjs";
import { Noto_Sans_JP, Noto_Sans_Thai } from "next/font/google";
import "./globals.css";
import Toaster from "@/components/smoothui/toast";
import PwaClient from "@/components/pwa-client";
import { ClerkLearnerSession } from "@/components/account-session";
import { clerkConfigured } from "@/lib/auth-policy";
// One family for every language in the app: Noto Sans (Thai + Latin) and its Japanese cut.
const notoThai = Noto_Sans_Thai({
  subsets: ["thai", "latin"],
  weight: ["400", "500", "600"],
  variable: "--font-noto-thai",
  display: "swap",
});
const notoJp = Noto_Sans_JP({
  weight: ["400", "500", "600"],
  variable: "--font-noto-jp",
  display: "swap",
  preload: false,
});
export const metadata: Metadata = {
  title: {
    default: "Kotoba — เรียนญี่ปุ่น ทีละนิด ทุกวัน",
    template: "%s · Kotoba",
  },
  description:
    "เรียนภาษาญี่ปุ่นได้ทั้งแบบผู้เยี่ยมชมและบัญชีส่วนตัว พร้อมคำศัพท์ ไวยากรณ์ คันจิ และแฟลชการ์ด",
  applicationName: "Kotoba",
  appleWebApp: { capable: true, statusBarStyle: "default", title: "Kotoba" },
  icons: { icon: "/icon.svg", apple: "/icons/icon-192.png" },
};
export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#f3f8f7" },
    { media: "(prefers-color-scheme: dark)", color: "#0a1211" },
  ],
};
export default function Layout({ children }: { children: React.ReactNode }) {
  const content = (
    <html
      lang="th"
      className={`${notoThai.variable} ${notoJp.variable}`}
    >
      <body>
        <PwaClient />
        <Toaster />
        {clerkConfigured() ? (
          <ClerkLearnerSession>{children}</ClerkLearnerSession>
        ) : (
          children
        )}
      </body>
    </html>
  );
  return clerkConfigured() ? (
    <ClerkProvider
      signInUrl="/-/login"
      signUpUrl="/-/register"
      signInFallbackRedirectUrl="/-/learn"
      signUpFallbackRedirectUrl="/-/learn"
      afterSignOutUrl="/-/learn"
      appearance={{
        variables: {
          colorPrimary: "var(--primary)",
          colorPrimaryForeground: "var(--primary-foreground)",
          colorBackground: "var(--popover)",
          colorForeground: "var(--foreground)",
          colorMutedForeground: "var(--muted-foreground)",
          colorInput: "var(--card)",
          colorInputForeground: "var(--foreground)",
          colorNeutral: "var(--foreground)",
          fontFamily: "var(--font-noto-thai), sans-serif",
          borderRadius: "10px",
        },
      }}
    >
      {content}
    </ClerkProvider>
  ) : (
    content
  );
}
