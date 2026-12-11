import type { Metadata, Viewport } from "next";
import { ClerkProvider } from "@clerk/nextjs";
import "./globals.css";
import PwaClient from "@/components/pwa-client";
import { ClerkLearnerSession } from "@/components/account-session";
import { clerkConfigured } from "@/lib/auth-policy";
import { Google_Sans, Google_Sans_Flex, Noto_Sans_JP } from "next/font/google";
import { cn } from "@/lib/utils";

// Material 3 Expressive type: Google Sans Flex (with its roundness axis) for Latin and numerals,
// Google Sans for Thai, and Noto Sans JP for study content.
const sansFlex = Google_Sans_Flex({
  subsets: ["latin"],
  axes: ["ROND", "opsz"],
  variable: "--font-flex",
  adjustFontFallback: false,
});
const sansThai = Google_Sans({
  subsets: ["thai", "latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-thai",
  adjustFontFallback: false,
});
const notoJapanese = Noto_Sans_JP({
  subsets: ["latin"],
  weight: ["400", "500", "700"],
  variable: "--font-jp",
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
    { media: "(prefers-color-scheme: light)", color: "#f6faf7" },
    { media: "(prefers-color-scheme: dark)", color: "#101412" },
  ],
};
export default function Layout({ children }: { children: React.ReactNode }) {
  const content = (
    <html lang="th" className={cn(
        "font-sans",
        sansFlex.variable,
        sansThai.variable,
        notoJapanese.variable,
      )}>
      <body>
        <PwaClient />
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
          colorPrimary: "var(--md-sys-color-primary)",
          colorPrimaryForeground: "var(--md-sys-color-on-primary)",
          colorBackground: "var(--md-sys-color-surface-container-low)",
          colorForeground: "var(--md-sys-color-on-surface)",
          colorMutedForeground: "var(--md-sys-color-on-surface-variant)",
          colorInput: "var(--md-sys-color-surface-container-highest)",
          colorInputForeground: "var(--md-sys-color-on-surface)",
          colorNeutral: "var(--md-sys-color-on-surface)",
          colorDanger: "var(--md-sys-color-error)",
          fontFamily: "var(--font-ui)",
          borderRadius: "16px",
        },
      }}
    >
      {content}
    </ClerkProvider>
  ) : (
    content
  );
}
