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
            : "flex h-12 items-center gap-3 rounded-lg border bg-card px-3"
        }
      >
        <UserButton />
        {!compact && <span className="text-foreground">บัญชีของฉัน</span>}
      </div>
    );
  return (
    <Link
      href={`/-/login?returnTo=${encodeURIComponent(pathname)}`}
      className={
        compact
          ? "inline-flex h-10 items-center gap-2 whitespace-nowrap rounded-full bg-secondary px-4 font-medium text-secondary-foreground transition-colors duration-150 hover:bg-accent hover:text-accent-foreground max-md:h-11"
          : "flex h-10 items-center gap-3 rounded-full border bg-card px-4 font-medium transition-colors duration-150 hover:bg-accent max-md:h-11"
      }
    >
      <LogIn className="size-4" />
      <span>เข้าสู่ระบบ</span>
    </Link>
  );
}
