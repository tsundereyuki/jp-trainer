"use client";

import { motion } from "motion/react";
import { Check, ExternalLink, ShieldCheck } from "lucide-react";
import { GlowingBadge } from "@/components/unlumen-ui/glowing-badge";
import { PageHeader, Panel } from "@/components/kotoba/ui";
import { books } from "@/lib/content";

const covers = [
  {
    title: "あきこと\n友だち",
    className: "from-[oklch(0.55_0.12_180)] to-[oklch(0.32_0.07_200)]",
  },
  {
    title: "みんなの\n日本語 1",
    className: "from-[oklch(0.58_0.14_30)] to-[oklch(0.33_0.08_20)]",
  },
];

export default function BooksSection() {
  return (
    <>
      <PageHeader
        description="ติดตามข้อมูลหนังสือและสถานะการเชื่อมเนื้อหากับบทเรียน"
        eyebrow="แหล่งอ้างอิง"
        title="ชั้นหนังสืออ้างอิง"
      />
      <div className="grid gap-4 md:grid-cols-2">
        {books.map((b, i) => {
          const verified =
            b.status === "metadata-verified" || b.status === "user-confirmed";
          return (
            <article className="surface flex gap-5 p-5" key={b.isbn}>
              <motion.div
                aria-hidden="true"
                className={`relative flex aspect-[3/4] w-28 shrink-0 flex-col justify-between overflow-hidden rounded-l-md rounded-r-xl bg-gradient-to-br p-3 shadow-[inset_4px_0_0_rgb(0_0_0/0.25),0_16px_30px_-12px_rgb(0_0_0/0.8)] sm:w-32 ${covers[i % covers.length].className}`}
                style={{ transformPerspective: 600 }}
                whileHover={{ rotateY: -14, rotateX: 4 }}
              >
                <span className="text-[10px] text-white/70">หนังสืออ้างอิง</span>
                <strong
                  className="whitespace-pre-line font-jp font-semibold text-lg text-white leading-snug"
                  lang="ja"
                >
                  {covers[i % covers.length].title}
                </strong>
                <span className="line-clamp-2 text-[10px] text-white/70">{b.title}</span>
              </motion.div>
              <div className="flex min-w-0 flex-col gap-1.5">
                <GlowingBadge
                  className="w-fit"
                  dot
                  variant={b.status === "metadata-verified" ? "success" : "info"}
                >
                  {verified && <Check className="size-3" />}
                  {b.status === "metadata-verified"
                    ? "ยืนยันข้อมูลบรรณานุกรม"
                    : "ยืนยันชื่อโดยผู้ใช้"}
                </GlowingBadge>
                <h2 className="mt-1 font-semibold text-lg leading-snug">{b.title}</h2>
                <p className="text-muted-foreground text-sm">ISBN {b.isbn}</p>
                <p className="text-muted-foreground text-sm">
                  {b.publisher ?? "ยังไม่มีข้อมูลสำนักพิมพ์"}
                </p>
                <p className="mt-2 rounded-xl bg-foreground/[0.04] p-3 text-secondary-foreground text-xs leading-relaxed">
                  {b.note}
                </p>
                {b.url && (
                  <a
                    className="mt-1 inline-flex w-fit items-center gap-1.5 text-brand-ink text-sm hover:underline"
                    href={b.url}
                    rel="noreferrer"
                    target="_blank"
                  >
                    ข้อมูลจากสำนักพิมพ์ <ExternalLink className="size-3.5" />
                  </a>
                )}
              </div>
            </article>
          );
        })}
      </div>
      <Panel className="mt-4 flex gap-4">
        <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-brand/12 text-brand-ink">
          <ShieldCheck className="size-5" />
        </span>
        <div>
          <h2 className="font-semibold">สถานะการนำเข้าเนื้อหา</h2>
          <p className="mt-1 text-muted-foreground text-sm leading-relaxed">
            บทเรียนและบทสนทนาที่ใช้งานอยู่เป็นเนื้อหาที่เขียนขึ้นใหม่สำหรับโครงการ
            (CC0) ไม่ใช่การคัดลอกหนังสือ
            ยังไม่มีการนำเข้าแบบฝึกหัดหรือไฟล์เสียงของหนังสือทั้งสอง ISBN
            การเชื่อมบทเรียนรายบทจะเพิ่มได้เมื่อมีสารบัญและเนื้อหาที่ได้รับอนุญาต
          </p>
        </div>
      </Panel>
    </>
  );
}
