import Link from "next/link";
import { ArrowRight, Code2, Heart } from "lucide-react";
import SmoothButton from "@/components/smoothui/smooth-button";
import { Fade } from "@/components/animate";
import { Brand } from "@/components/kotoba/ui";

export const metadata = { title: "เกี่ยวกับ Kotoba" };

export default function AboutPage() {
  return (
    <main className="relative grid min-h-dvh place-items-center overflow-hidden px-5 py-16">
      <div aria-hidden="true" className="grid-fade pointer-events-none absolute inset-0" />
      <div className="absolute top-6 left-5 sm:left-10">
        <Brand caption="เรียนญี่ปุ่น ทีละนิด ทุกวัน" label="Kotoba หน้าแรก" />
      </div>
      <Fade className="relative w-full max-w-xl" inView inViewOnce>
        <section className="surface brand-glow relative overflow-hidden p-8 sm:p-10">
          <span
            aria-hidden="true"
            className="-right-6 -bottom-10 pointer-events-none absolute font-jp font-bold text-[140px] text-foreground/[0.04] leading-none"
            lang="ja"
          >
            ことば
          </span>
          <span className="font-jp text-brand-ink text-sm" lang="ja">
            ことば
          </span>
          <h1 className="mt-2 font-semibold text-3xl leading-tight tracking-tight">
            สมุดฝึกภาษาญี่ปุ่นทีละนิด ทุกวัน
          </h1>
          <p className="mt-3 text-muted-foreground leading-relaxed">
            Kotoba คือพื้นที่ฝึกภาษาญี่ปุ่นที่ให้เลือกชุดคำศัพท์ ฝึกแปล
            ทบทวนแฟลชการ์ด และติดตามความก้าวหน้าได้ในที่เดียว
          </p>
          <div className="my-7 h-px bg-border" />
          <h2 className="font-semibold">ผู้สร้าง</h2>
          <p className="mt-1 text-muted-foreground leading-relaxed">
            สร้างโดย <strong className="text-foreground">rnnve</strong> ร่วมกับ
            ChatGPT Codex เพื่อให้การฝึกภาษาญี่ปุ่นเริ่มต้นได้ง่ายและยืดหยุ่น
          </p>
          <div className="relative mt-7 flex flex-wrap gap-2">
            <SmoothButton asChild color="accent" shape="pill" variant="candy">
              <Link href="/-/learn">
                เริ่มฝึกคำศัพท์ <ArrowRight />
              </Link>
            </SmoothButton>
            <SmoothButton asChild shape="pill" variant="soft">
              <a href="https://github.com/rnnve/jp-trainer" rel="noreferrer" target="_blank">
                <Code2 /> ดูโค้ดบน GitHub
              </a>
            </SmoothButton>
          </div>
          <small className="relative mt-6 inline-flex items-center gap-1.5 text-muted-foreground text-xs">
            <Heart className="size-3.5 text-brand-ink" /> เรียนได้ทุกคน
            ทั้งแบบผู้เยี่ยมชมและบัญชี
          </small>
        </section>
      </Fade>
    </main>
  );
}
