import Link from "next/link";
import { SignUp } from "@clerk/nextjs";
import { ArrowLeft } from "lucide-react";
import { Brand } from "@/components/kotoba/ui";
import { redirect } from "next/navigation";
import { accountId } from "@/lib/account-session";
import { clerkConfigured } from "@/lib/auth-policy";
export const dynamic = "force-dynamic";
export const metadata = {
  title: "สร้างบัญชี",
  robots: { index: false, follow: false },
};
export default async function Register() {
  if (await accountId()) redirect("/-/learn");
  return (
    <main className="flex min-h-dvh flex-col p-3">
      <div className="mx-auto w-full max-w-7xl glass flex h-14 items-center justify-between gap-2 rounded-full px-2 sm:px-3">
        <Brand caption="เรียนญี่ปุ่น ทีละนิด ทุกวัน" label="Kotoba หน้าแรก" />
        <Link
          className="inline-flex h-10 items-center gap-1.5 whitespace-nowrap rounded-full px-3 font-medium text-muted-foreground transition-colors hover:bg-accent hover:text-accent-foreground max-md:h-11"
          href="/-/learn"
        >
          <ArrowLeft className="size-4" />
          เรียนต่อแบบผู้เยี่ยมชม
        </Link>
      </div>
      <section className="relative mx-auto flex w-full max-w-sm flex-1 flex-col justify-center py-10">
        <span className="font-jp text-primary text-sm" lang="ja">
          アカウント · บัญชีผู้เรียน
        </span>
        <h1 className="type-title mt-2">สร้างบัญชีผู้เรียน</h1>
        <p className="mt-1 mb-6 text-muted-foreground">
          บัญชีของคุณเก็บความก้าวหน้าไว้ให้เรียกใช้ข้ามอุปกรณ์และผ่าน API
        </p>
        {clerkConfigured() ? (
          <SignUp
            forceRedirectUrl="/-/learn"
            path="/-/register"
            routing="path"
            signInUrl="/-/login"
          />
        ) : (
          <div
            className="rounded-xl border border-warning/40 bg-card p-4 text-warning"
            role="status"
          >
            ระบบบัญชียังไม่ได้ตั้งค่า Clerk คุณยังเรียนแบบผู้เยี่ยมชมได้
          </div>
        )}
        <Link
          className="text-link mt-4 justify-center"
          href="/-/learn"
        >
          เรียนต่อโดยไม่สร้างบัญชี
        </Link>
      </section>
    </main>
  );
}
