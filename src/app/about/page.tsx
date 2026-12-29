import Link from "next/link";
import { ArrowRight, Code2, Heart } from "lucide-react";
import SmoothButton from "@/components/smoothui/smooth-button";
import { Fade } from "@/components/animate";
import { Brand } from "@/components/kotoba/ui";

export const metadata = { title: "เกี่ยวกับ Kotoba" };

export default function AboutPage() {
  return (
    <main className="grid min-h-dvh place-items-center px-4 pt-24 pb-12">
      <div className="glass fixed inset-x-3 top-3 z-20 mx-auto flex h-14 max-w-7xl items-center rounded-full px-3">
        <Brand caption="เรียนญี่ปุ่น ทีละนิด ทุกวัน" label="Kotoba หน้าแรก" />
      </div>
      <Fade className="relative w-full max-w-xl" inView inViewOnce>
        <section className="surface relative overflow-hidden p-5 sm:p-6">
          <span
            aria-hidden="true"
            className="-right-6 -bottom-10 pointer-events-none absolute font-jp font-semibold text-9xl text-foreground/[0.04] leading-none"
            lang="ja"
          >
            ことば
          </span>
          <span className="font-jp text-primary text-sm" lang="ja">
            ことば
          </span>
          <h1 className="type-title mt-2">
            สมุดฝึกภาษาญี่ปุ่นทีละนิด ทุกวัน
          </h1>
          <p className="mt-3 text-muted-foreground leading-relaxed">
            Kotoba คือพื้นที่ฝึกภาษาญี่ปุ่นที่ให้เลือกชุดคำศัพท์ ฝึกแปล
            ทบทวนแฟลชการ์ด และติดตามความก้าวหน้าได้ในที่เดียว
          </p>
          <div className="my-5 h-px bg-border" />
          <h2 className="type-card">ผู้สร้าง</h2>
          <p className="mt-1 text-muted-foreground leading-relaxed">
            สร้างโดย <strong className="text-foreground">rnnve</strong> ร่วมกับ
            ChatGPT Codex เพื่อให้การฝึกภาษาญี่ปุ่นเริ่มต้นได้ง่ายและยืดหยุ่น
          </p>
          <div className="relative mt-5 flex flex-wrap gap-2">
            <SmoothButton asChild color="accent" variant="solid">
              <Link href="/-/learn">
                เริ่มฝึกคำศัพท์ <ArrowRight />
              </Link>
            </SmoothButton>
            <SmoothButton asChild variant="soft">
              <a href="https://github.com/rnnve/jp-trainer" rel="noreferrer" target="_blank">
                <Code2 /> ดูโค้ดบน GitHub
              </a>
            </SmoothButton>
          </div>
          <small className="relative mt-6 inline-flex items-center gap-1.5 text-muted-foreground text-xs">
            <Heart className="size-3.5 text-primary" /> เรียนได้ทุกคน
            ทั้งแบบผู้เยี่ยมชมและบัญชี
          </small>
        </section>
      </Fade>
    </main>
  );
}
