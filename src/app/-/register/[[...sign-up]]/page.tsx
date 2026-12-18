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
    <main className="relative flex min-h-dvh flex-col px-5 py-6 sm:px-10">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 h-[480px] bg-[radial-gradient(50%_60%_at_50%_0%,color-mix(in_oklab,var(--brand)_14%,transparent),transparent_70%)]"
      />
      <div className="relative flex items-center justify-between gap-4">
        <Brand caption="เรียนญี่ปุ่น ทีละนิด ทุกวัน" label="Kotoba หน้าแรก" />
        <Link
          className="inline-flex items-center gap-1.5 text-muted-foreground text-sm hover:text-foreground"
          href="/-/learn"
        >
          <ArrowLeft className="size-4" />
          เรียนต่อแบบผู้เยี่ยมชม
        </Link>
      </div>
      <section className="relative mx-auto flex w-full max-w-sm flex-1 flex-col justify-center py-10">
        <span className="font-jp text-brand-ink text-sm" lang="ja">
          アカウント · บัญชีผู้เรียน
        </span>
        <h1 className="mt-2 font-semibold text-3xl tracking-tight">สร้างบัญชีผู้เรียน</h1>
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
            className="rounded-2xl bg-warning/10 p-4 text-amber-ink text-sm ring-1 ring-warning/25"
            role="status"
          >
            ระบบบัญชียังไม่ได้ตั้งค่า Clerk คุณยังเรียนแบบผู้เยี่ยมชมได้
          </div>
        )}
        <Link
          className="mt-6 text-center text-brand-ink text-sm hover:underline"
          href="/-/learn"
        >
          เรียนต่อโดยไม่สร้างบัญชี
        </Link>
      </section>
    </main>
  );
}
