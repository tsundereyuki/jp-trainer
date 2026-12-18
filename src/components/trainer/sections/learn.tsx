"use client";

import Link from "next/link";
import { motion } from "motion/react";
import {
  ArrowRight,
  ArrowUpRight,
  BookOpen,
  Flame,
  GraduationCap,
  Headphones,
  MessageCircle,
  Play,
  Target,
  Volume2,
} from "lucide-react";
import SmoothButton from "@/components/smoothui/smooth-button";
import { Progress } from "@/components/animate";
import GlowHover from "@/components/smoothui/glow-hover-card";
import {
  Chip,
  Count,
  Eyebrow,
  LevelTabs,
  Panel,
} from "@/components/kotoba/ui";
import { categoryNames, lessons, type Category } from "@/lib/content";
import { streak } from "@/lib/progress";
import { useTrainer } from "../context";

const categories: {
  id: Category;
  icon: typeof BookOpen;
  glyph: string;
  blurb: string;
  hue: number;
}[] = [
  { id: "vocabulary", icon: MessageCircle, glyph: "ことば", blurb: "คำอ่าน ความหมาย และตัวอย่าง", hue: 174 },
  { id: "grammar", icon: BookOpen, glyph: "文法", blurb: "รูปประโยคพร้อมคำอธิบาย", hue: 210 },
  { id: "kanji", icon: GraduationCap, glyph: "漢字", blurb: "ตัวอักษร คำอ่าน และความหมาย", hue: 38 },
  { id: "conversation", icon: Headphones, glyph: "会話", blurb: "ฝึกฟังพร้อมคำแปลไทย", hue: 330 },
];

const rise = (i: number) => ({
  initial: { opacity: 0, y: 12 },
  animate: { opacity: 1, y: 0 },
  transition: { delay: 0.05 * i, duration: 0.45, ease: [0.22, 1, 0.36, 1] as const },
});

export default function LearnSection() {
  const {
    progress,
    level,
    levelLessons,
    due,
    learned,
    nextLesson,
    todayCount,
    changeLevel,
    openLesson,
    navigate,
    speak,
    speaking,
  } = useTrainer();
  const days = streak(progress.activity);
  const goalDone = Math.min(todayCount, progress.goal);

  return (
    <div className="flex flex-col gap-8">
      <motion.header
        {...rise(0)}
        className="flex flex-wrap items-end justify-between gap-4"
      >
        <div>
          <Eyebrow>สมุดฝึกภาษาญี่ปุ่น</Eyebrow>
          <h1 className="mt-2 font-semibold text-3xl tracking-tight sm:text-[34px]">
            การเรียนวันนี้
          </h1>
          <p className="mt-1 text-muted-foreground">
            เลือกบทเรียนหรือทบทวนสิ่งที่เรียนไปแล้ว
          </p>
        </div>
        <div className="flex items-center gap-3 rounded-2xl bg-foreground/[0.04] py-2 pr-4 pl-2 ring-1 ring-foreground/[0.07]">
          <span className="grid size-10 place-items-center rounded-xl bg-amber/15 text-amber-ink">
            <Flame className="size-5" />
          </span>
          <div className="leading-tight">
            <strong className="flex items-baseline gap-1 font-semibold text-lg">
              <Count value={days} /> วัน
            </strong>
            <small className="text-muted-foreground text-xs">
              เรียนรู้อย่างต่อเนื่อง
            </small>
          </div>
        </div>
      </motion.header>

      {/* Hero: the next real lesson */}
      <motion.section
        {...rise(1)}
        className="surface brand-glow relative grid overflow-hidden md:grid-cols-[1.1fr_0.9fr]"
      >
        <div
          aria-hidden="true"
          className="grid-fade pointer-events-none absolute inset-0 opacity-60"
        />
        <div className="relative flex flex-col justify-center gap-4 p-7 sm:p-10">
          <Eyebrow className="text-sm">
            บทเรียนถัดไป · {level} · {categoryNames[nextLesson.category]}
          </Eyebrow>
          <h2 className="font-semibold text-3xl leading-tight tracking-tight sm:text-4xl">
            {nextLesson.meaning}
          </h2>
          <p className="max-w-sm text-muted-foreground">
            อ่านคำอธิบาย ฟังการออกเสียง แล้วบันทึกบทเรียนที่เรียนแล้ว
          </p>
          <div className="flex flex-wrap gap-2 pt-1">
            <SmoothButton
              color="accent"
              onClick={() => openLesson(nextLesson)}
              shape="pill"
              size="lg"
              variant="candy"
            >
              ไปเรียนกัน <ArrowRight />
            </SmoothButton>
            {due.length > 0 && (
              <SmoothButton
                onClick={() => navigate("/-/flashcards")}
                shape="pill"
                size="lg"
                variant="ghost"
              >
                ทบทวน {due.length} การ์ด
              </SmoothButton>
            )}
          </div>
        </div>
        <button
          aria-label={`เปิดบทเรียน ${nextLesson.japanese}`}
          className="group relative m-3 flex flex-col items-center justify-center gap-1 rounded-[22px] bg-background/40 px-6 py-10 ring-1 ring-foreground/10 backdrop-blur-sm transition-colors hover:bg-background/55 md:m-4"
          onClick={() => openLesson(nextLesson)}
          type="button"
        >
          <span className="text-muted-foreground text-xs">
            {categoryNames[nextLesson.category]} / {level}
          </span>
          <span
            className="font-jp font-semibold text-6xl tracking-tight transition-transform duration-500 ease-out-soft group-hover:scale-105 sm:text-7xl"
            lang="ja"
          >
            {nextLesson.japanese}
          </span>
          {nextLesson.reading && (
            <span className="font-jp text-brand-ink" lang="ja">
              {nextLesson.reading}
            </span>
          )}
          <span className="text-secondary-foreground text-sm">
            {nextLesson.meaning}
          </span>
        </button>
      </motion.section>

      {/* Summary */}
      <motion.div {...rise(2)} className="grid gap-3 sm:grid-cols-3">
        <SummaryTile
          label="บทเรียนที่เรียนแล้ว"
          suffix={`/ ${lessons.length} บท`}
          value={progress.completed.length}
        />
        <SummaryTile
          href="/-/flashcards"
          label="การ์ดพร้อมทบทวน"
          suffix={`ใบ ในระดับ ${level}`}
          value={due.length}
        />
        <div className="surface flex flex-col gap-3 p-5">
          <div className="flex items-center justify-between text-muted-foreground text-sm">
            <span>เป้าหมายวันนี้</span>
            <Target className="size-4 text-brand-ink" />
          </div>
          <div className="flex items-baseline gap-1.5">
            <Count className="font-semibold text-3xl" value={goalDone} />
            <span className="text-muted-foreground text-sm">
              / {progress.goal} กิจกรรม
            </span>
          </div>
          <Progress
            className=""
            aria-label="ความคืบหน้าเป้าหมายวันนี้"
            max={progress.goal}
            size="sm"
            value={goalDone}
          />
        </div>
      </motion.div>

      <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_320px]">
        <div className="flex min-w-0 flex-col gap-8">
          <motion.section {...rise(3)}>
            <div className="mb-4 flex flex-wrap items-end justify-between gap-3">
              <div>
                <h2 className="font-semibold text-xl tracking-tight">
                  เลือกประเภทบทเรียน
                </h2>
                <p className="text-muted-foreground text-sm">
                  คำศัพท์ ไวยากรณ์ คันจิ และบทสนทนา
                </p>
              </div>
              <LevelTabs level={level} onChange={changeLevel} />
            </div>
            <GlowHover
              className="grid grid-cols-1 gap-3 sm:grid-cols-2"
              glowIntensity={0.12}
              items={categories.map((c) => ({
                id: c.id,
                theme: { hue: c.hue, saturation: 70, lightness: 62 },
                element: (
                  <button
                    className="group relative flex min-h-[150px] flex-col items-start overflow-hidden rounded-2xl border border-foreground/[0.07] bg-card p-5 text-left transition-colors hover:border-foreground/15"
                    onClick={() => navigate(`/-/library?category=${c.id}`)}
                    type="button"
                  >
                    <span
                      className="grid size-10 place-items-center rounded-xl"
                      style={{
                        background: `hsl(${c.hue} 70% 62% / 0.14)`,
                        color: `hsl(${c.hue} 75% 72%)`,
                      }}
                    >
                      <c.icon className="size-5" strokeWidth={1.75} />
                    </span>
                    <ArrowUpRight className="absolute top-5 right-5 size-4 text-muted-foreground transition-transform duration-300 ease-out-soft group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-foreground" />
                    <h3 className="mt-4 font-semibold">{categoryNames[c.id]}</h3>
                    <p className="text-muted-foreground text-sm">{c.blurb}</p>
                    <span className="mt-auto flex w-full items-center justify-between pt-3 text-muted-foreground text-xs">
                      {levelLessons.filter((l) => l.category === c.id).length}{" "}
                      บทเรียน
                      <span className="font-jp text-foreground/25 text-xl" lang="ja">
                        {c.glyph}
                      </span>
                    </span>
                  </button>
                ),
              }))}
            />
          </motion.section>

          <motion.section {...rise(4)}>
            <div className="mb-4 flex items-end justify-between gap-3">
              <div>
                <h2 className="font-semibold text-xl tracking-tight">
                  {learned > 0 ? "เรียนต่อจากครั้งก่อน" : "เริ่มบทเรียนแรก"}
                </h2>
                <p className="text-muted-foreground text-sm">
                  เริ่มจากบทเรียนสั้น ๆ เพียงไม่กี่นาที
                </p>
              </div>
              <Link
                className="inline-flex items-center gap-1 text-brand-ink text-sm hover:underline"
                href="/-/library"
              >
                ดูทั้งหมด <ArrowRight className="size-4" />
              </Link>
            </div>
            <button
              className="surface group flex w-full items-center gap-4 p-4 text-left transition-[box-shadow] hover:shadow-[0_0_0_1px_color-mix(in_oklab,var(--brand)_40%,transparent)]"
              onClick={() => openLesson(nextLesson)}
              type="button"
            >
              <span
                className="grid size-14 shrink-0 place-items-center rounded-2xl bg-brand/12 font-jp font-semibold text-2xl text-brand-ink"
                lang="ja"
              >
                {nextLesson.category === "kanji" ? nextLesson.japanese : "あ"}
              </span>
              <span className="flex min-w-0 flex-1 flex-col">
                <span className="text-muted-foreground text-xs">
                  {level} · {categoryNames[nextLesson.category]}
                </span>
                <strong className="truncate font-medium">{nextLesson.meaning}</strong>
                <span className="truncate text-muted-foreground text-sm">
                  <span className="font-jp" lang="ja">
                    {nextLesson.japanese}
                  </span>{" "}
                  · ประมาณ 3 นาที
                </span>
              </span>
              <span className="grid size-11 shrink-0 place-items-center rounded-full bg-brand text-on-brand transition-transform duration-300 ease-out-soft group-hover:scale-110">
                <Play className="ml-0.5 size-4" fill="currentColor" />
              </span>
            </button>
          </motion.section>
        </div>

        <motion.aside {...rise(5)} className="flex flex-col gap-4">
          <Panel className="relative overflow-hidden">
            <div className="flex items-center justify-between text-xs">
              <Eyebrow>คำศัพท์ประจำวัน</Eyebrow>
              <span className="font-jp text-muted-foreground" lang="ja">
                今日の言葉
              </span>
            </div>
            <div className="py-6 text-center">
              <span className="font-jp text-brand-ink text-sm" lang="ja">
                こもれび
              </span>
              <h3 className="font-jp font-semibold text-5xl tracking-tight" lang="ja">
                木漏れ日
              </h3>
              <span className="text-muted-foreground text-xs italic">
                komorebi
              </span>
              <p className="mt-3 text-secondary-foreground">
                แสงแดดที่ลอดผ่านใบไม้
              </p>
            </div>
            <SmoothButton
              className="w-full"
              onClick={() => speak("木漏れ日")}
              variant="soft"
            >
              <Volume2 />
              {speaking ? "หยุดเสียง" : "ฟังการออกเสียง"}
              <span className="text-muted-foreground text-xs">เสียงสังเคราะห์</span>
            </SmoothButton>
          </Panel>

          <Panel>
            <div className="flex items-center justify-between">
              <strong className="font-semibold">เส้นทางของคุณ</strong>
              <Chip tone="brand">{level}</Chip>
            </div>
            <p className="mt-1 text-muted-foreground text-sm">
              {learned === levelLessons.length
                ? "เรียนครบชุดเริ่มต้นระดับนี้แล้ว"
                : "บทเรียนที่บันทึกว่าเรียนแล้ว"}
            </p>
            <Progress
              className="mt-4"
              aria-label="ความคืบหน้าในระดับนี้"
              max={levelLessons.length}
              size="md"
              value={learned}
            />
            <div className="mt-2 flex items-center justify-between text-sm">
              <span className="text-muted-foreground">
                {learned} จาก {levelLessons.length} บทเรียน
              </span>
              <strong className="font-semibold">
                {Math.round((learned / levelLessons.length) * 100)}%
              </strong>
            </div>
          </Panel>
        </motion.aside>
      </div>
    </div>
  );
}

function SummaryTile({
  label,
  value,
  suffix,
  href,
}: {
  label: string;
  value: number;
  suffix: string;
  href?: string;
}) {
  const body = (
    <>
      <div className="flex items-center justify-between text-muted-foreground text-sm">
        <span>{label}</span>
        {href && (
          <ArrowUpRight className="size-4 transition-transform duration-300 ease-out-soft group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-foreground" />
        )}
      </div>
      <div className="flex items-baseline gap-1.5">
        <Count className="font-semibold text-3xl" value={value} />
        <span className="text-muted-foreground text-sm">{suffix}</span>
      </div>
    </>
  );
  return href ? (
    <Link
      aria-label={label}
      className="surface group flex flex-col gap-3 p-5 transition-[box-shadow] hover:shadow-[0_0_0_1px_color-mix(in_oklab,var(--brand)_35%,transparent)]"
      href={href}
    >
      {body}
    </Link>
  ) : (
    <div className="surface flex flex-col gap-3 p-5">{body}</div>
  );
}
