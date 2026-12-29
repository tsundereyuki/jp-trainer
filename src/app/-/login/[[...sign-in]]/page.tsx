import Link from "next/link";
import { SignIn } from "@clerk/nextjs";
import { ArrowLeft, Layers, RefreshCw, KeyRound } from "lucide-react";
import { Brand } from "@/components/kotoba/ui";
import { redirect } from "next/navigation";
import { accountId } from "@/lib/account-session";
import { clerkConfigured, safeReturnTo } from "@/lib/auth-policy";
export const dynamic = "force-dynamic";
export const metadata = {
  title: "เข้าสู่ระบบ",
  robots: { index: false, follow: false },
};
export default async function Login({
  searchParams,
}: {
  searchParams: Promise<{ returnTo?: string }>;
}) {
  const params = await searchParams;
  const target = safeReturnTo(params.returnTo);
  if (await accountId()) redirect(target);
  return (
    <main className="relative grid min-h-dvh lg:grid-cols-[1fr_1.05fr]">
      <section className="flex flex-col p-3">
        <div className="glass flex h-14 items-center justify-between gap-2 rounded-full px-2 sm:px-3">
          <Brand caption="เรียนญี่ปุ่น ทีละนิด ทุกวัน" label="Kotoba หน้าแรก" />
          <Link
            className="inline-flex h-10 items-center gap-1.5 whitespace-nowrap rounded-full px-3 font-medium text-muted-foreground transition-colors hover:bg-accent hover:text-accent-foreground max-md:h-11"
            href={target}
          >
            <ArrowLeft className="size-4" />
            เรียนต่อแบบผู้เยี่ยมชม
          </Link>
        </div>
        <div className="mx-auto flex w-full max-w-sm flex-1 flex-col justify-center py-10">
          <h1 className="type-title">ยินดีต้อนรับกลับ</h1>
          <p className="mt-1 mb-6 text-muted-foreground">
            เข้าสู่ระบบเพื่อเก็บความก้าวหน้าไว้กับบัญชีของคุณ
          </p>
          {clerkConfigured() ? (
            <SignIn
              forceRedirectUrl={target}
              path="/-/login"
              routing="path"
              signUpUrl="/-/register"
            />
          ) : (
            <div
              className="rounded-xl border border-warning/40 bg-card p-4 text-warning"
              role="status"
            >
              ระบบบัญชียังไม่ได้ตั้งค่า Clerk
              แต่คุณสามารถเรียนแบบผู้เยี่ยมชมได้ทันที
            </div>
          )}
          <Link
            className="text-link mt-4 justify-center"
            href={target}
          >
            เรียนต่อโดยไม่เข้าสู่ระบบ
          </Link>
        </div>
      </section>
      <aside
        aria-labelledby="login-info-title"
        className="glass relative m-3 hidden overflow-hidden rounded-2xl lg:flex"
      >
        <span
          aria-hidden="true"
          className="-right-8 -bottom-16 pointer-events-none absolute font-jp font-semibold text-[16rem] text-foreground/[0.04] leading-none"
          lang="ja"
        >
          言葉
        </span>
        <div className="relative flex flex-col justify-center gap-6 p-10">
          <div>
            <span className="font-jp text-primary" lang="ja">
              ことば · ทีละคำ ทีละวัน
            </span>
            <h2
              className="type-title mt-2"
              id="login-info-title"
            >
              พื้นที่เล็ก ๆ
              <br />
              สำหรับภาษาญี่ปุ่นของคุณ
            </h2>
            <p className="mt-3 max-w-md text-muted-foreground">
              กลับมาเรียนต่อในจังหวะของคุณ ตั้งแต่คำศัพท์แรก
              ไปจนถึงบทสนทนาในชีวิตประจำวัน
            </p>
          </div>
          <ul className="flex flex-col gap-3">
            {[
              {
                icon: Layers,
                title: "ฝึกได้หลายแบบ",
                text: "คำศัพท์ ไวยากรณ์ คันจิ แฟลชการ์ด และบทสนทนา ตั้งแต่ N5 ถึง N1",
              },
              {
                icon: RefreshCw,
                title: "เรียนต่อข้ามอุปกรณ์",
                text: "เข้าสู่ระบบเพื่อเก็บความก้าวหน้าไว้กับบัญชีของคุณ",
              },
              {
                icon: KeyRound,
                title: "เชื่อมต่อข้อมูลของคุณ",
                text: "จัดการ API key และเรียกใช้ข้อมูลการเรียนผ่าน API ส่วนตัว",
              },
            ].map((f) => (
              <li
                className="flex max-w-md gap-4 surface p-4"
                key={f.title}
              >
                <span className="grid size-10 shrink-0 place-items-center rounded-md bg-accent text-accent-foreground">
                  <f.icon className="size-5" />
                </span>
                <div>
                  <h3 className="type-card">{f.title}</h3>
                  <p className="text-muted-foreground text-sm">{f.text}</p>
                </div>
              </li>
            ))}
          </ul>
          <p className="text-muted-foreground text-sm">
            ยังไม่พร้อมสมัคร? เรียนแบบผู้เยี่ยมชมได้เสมอ
          </p>
        </div>
      </aside>
    </main>
  );
}
