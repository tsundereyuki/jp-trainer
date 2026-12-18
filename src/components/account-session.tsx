"use client";
import { createContext, useContext, type ReactNode } from "react";
import { useAuth, UserButton } from "@clerk/nextjs";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { LogIn } from "lucide-react";
type LearnerSession = {
  ready: boolean;
  configured: boolean;
  userId: string | null;
};
export const LearnerSessionContext = createContext<LearnerSession>({
  ready: true,
  configured: false,
  userId: null,
});
export function useLearnerSession() {
  return useContext(LearnerSessionContext);
}
export function ClerkLearnerSession({ children }: { children: ReactNode }) {
  const { isLoaded, userId } = useAuth();
  return (
    <LearnerSessionContext.Provider
      value={{ ready: isLoaded, configured: true, userId: userId ?? null }}
    >
      {children}
    </LearnerSessionContext.Provider>
  );
}
export function AccountControls({ compact = false }: { compact?: boolean }) {
  const session = useLearnerSession(),
    pathname = usePathname();
  if (!session.ready)
    return (
      <span className="px-3 text-muted-foreground text-xs" role="status">
        กำลังโหลดบัญชี
      </span>
    );
  if (session.userId)
    return (
      <div
        className={
          compact
            ? "flex items-center"
            : "flex h-12 items-center gap-3 rounded-xl px-2 text-sm ring-1 ring-foreground/[0.07]"
        }
      >
        <UserButton />
        {!compact && <span className="text-secondary-foreground">บัญชีของฉัน</span>}
      </div>
    );
  return (
    <Link
      href={`/-/login?returnTo=${encodeURIComponent(pathname)}`}
      className={
        compact
          ? "inline-flex h-9 items-center gap-2 rounded-full bg-foreground px-4 font-medium text-background text-sm transition-[transform,opacity] hover:opacity-90 active:scale-[0.97]"
          : "flex h-10 items-center gap-3 rounded-xl px-3 font-medium text-sm ring-1 ring-foreground/10 transition-colors hover:bg-foreground/[0.05]"
      }
    >
      <LogIn className="size-4" />
      <span>เข้าสู่ระบบ</span>
    </Link>
  );
}
