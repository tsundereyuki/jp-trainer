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
}[] = [
  { id: "vocabulary", icon: MessageCircle, glyph: "ことば", blurb: "คำอ่าน ความหมาย และตัวอย่าง" },
  { id: "grammar", icon: BookOpen, glyph: "文法", blurb: "รูปประโยคพร้อมคำอธิบาย" },
  { id: "kanji", icon: GraduationCap, glyph: "漢字", blurb: "ตัวอักษร คำอ่าน และความหมาย" },
  { id: "conversation", icon: Headphones, glyph: "会話", blurb: "ฝึกฟังพร้อมคำแปลไทย" },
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
    <div className="flex flex-col gap-6">
      <motion.header
        {...rise(0)}
        className="flex flex-wrap items-end justify-between gap-4"
      >
        <div>
          <Eyebrow>สมุดฝึกภาษาญี่ปุ่น</Eyebrow>
          <h1 className="type-title mt-1">
            การเรียนวันนี้
          </h1>
          <p className="mt-1 text-muted-foreground">
            เลือกบทเรียนหรือทบทวนสิ่งที่เรียนไปแล้ว
          </p>
        </div>
        <div className="flex items-center gap-3 rounded-xl border bg-card py-2 pr-4 pl-2">
          <span className="grid size-10 place-items-center rounded-md bg-accent text-accent-foreground">
            <Flame className="size-5" />
          </span>
          <div>
            <strong className="type-card flex items-baseline gap-1">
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
        className="surface grid gap-5 p-5 md:grid-cols-[1.1fr_0.9fr]"
      >
        <div className="flex flex-col justify-center gap-3 md:p-3">
          <Eyebrow>
            บทเรียนถัดไป · {level} · {categoryNames[nextLesson.category]}
          </Eyebrow>
          <h2 className="type-section">
            {nextLesson.meaning}
          </h2>
          <p className="max-w-sm text-muted-foreground">
            อ่านคำอธิบาย ฟังการออกเสียง แล้วบันทึกบทเรียนที่เรียนแล้ว
          </p>
          <div className="flex flex-wrap gap-2 pt-1">
            <SmoothButton
              color="accent"
              onClick={() => openLesson(nextLesson)}
              variant="solid"
            >
              ไปเรียนกัน <ArrowRight />
            </SmoothButton>
            {due.length > 0 && (
              <SmoothButton
                onClick={() => navigate("/-/flashcards")}
                variant="ghost"
              >
                ทบทวน {due.length} การ์ด
              </SmoothButton>
            )}
          </div>
        </div>
        <button
          aria-label={`เปิดบทเรียน ${nextLesson.japanese}`}
          className="tint-hover flex flex-col items-center justify-center gap-1 rounded-md border bg-muted px-6 py-10"
          onClick={() => openLesson(nextLesson)}
          type="button"
        >
          <span className="text-muted-foreground text-xs">
            {categoryNames[nextLesson.category]} / {level}
          </span>
          <span
            className="font-jp font-semibold text-6xl sm:text-7xl"
            lang="ja"
          >
            {nextLesson.japanese}
          </span>
          {nextLesson.reading && (
            <span className="font-jp text-primary" lang="ja">
              {nextLesson.reading}
            </span>
          )}
          <span className="text-foreground text-sm">
            {nextLesson.meaning}
          </span>
        </button>
      </motion.section>

      {/* Summary */}
      <motion.div {...rise(2)} className="grid gap-4 sm:grid-cols-3">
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
        <div className="surface flex flex-col gap-2 p-5">
          <div className="flex items-center justify-between text-muted-foreground text-sm">
            <span>เป้าหมายวันนี้</span>
            <Target className="size-4" />
          </div>
          <div className="flex items-baseline gap-1.5">
            <Count className="type-title" value={goalDone} />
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

      <div className="grid gap-6 lg:grid-cols-3">
        <div className="flex min-w-0 flex-col gap-6 lg:col-span-2">
          <motion.section {...rise(3)}>
            <div className="mb-4 flex flex-wrap items-end justify-between gap-3">
              <div>
                <h2 className="type-section">
                  เลือกประเภทบทเรียน
                </h2>
                <p className="text-muted-foreground text-sm">
                  คำศัพท์ ไวยากรณ์ คันจิ และบทสนทนา
                </p>
              </div>
              <LevelTabs level={level} onChange={changeLevel} />
            </div>
            <div className="grid gap-4 sm:grid-cols-2">
              {categories.map((c) => (
                <button
                  className="surface tint-hover relative flex min-h-36 flex-col items-start overflow-hidden p-5 text-left"
                  key={c.id}
                  onClick={() => navigate(`/-/library?category=${c.id}`)}
                  type="button"
                >
                  <span className="grid size-10 place-items-center rounded-md bg-muted text-muted-foreground">
                    <c.icon className="size-5" strokeWidth={1.75} />
                  </span>
                  <ArrowUpRight className="absolute top-5 right-5 size-4 text-muted-foreground" />
                  <h3 className="type-card mt-3">{categoryNames[c.id]}</h3>
                  <p className="text-muted-foreground">{c.blurb}</p>
                  <span className="type-caption mt-auto flex w-full items-center justify-between pt-3 text-muted-foreground">
                    {levelLessons.filter((l) => l.category === c.id).length}{" "}
                    บทเรียน
                    <span aria-hidden="true" className="font-jp text-xl" lang="ja">
                      {c.glyph}
                    </span>
                  </span>
                </button>
              ))}
            </div>
          </motion.section>

          <motion.section {...rise(4)}>
            <div className="mb-4 flex items-end justify-between gap-3">
              <div>
                <h2 className="type-section">
                  {learned > 0 ? "เรียนต่อจากครั้งก่อน" : "เริ่มบทเรียนแรก"}
                </h2>
                <p className="text-muted-foreground text-sm">
                  เริ่มจากบทเรียนสั้น ๆ เพียงไม่กี่นาที
                </p>
              </div>
              <Link
                className="text-link"
                href="/-/library"
              >
                ดูทั้งหมด <ArrowRight className="size-4" />
              </Link>
            </div>
            <button
              className="surface tint-hover flex w-full items-center gap-4 p-4 text-left"
              onClick={() => openLesson(nextLesson)}
              type="button"
            >
              <span
                className="grid size-14 shrink-0 place-items-center rounded-md bg-muted font-jp font-semibold text-2xl"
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
              <span className="grid size-11 shrink-0 place-items-center rounded-full bg-accent text-accent-foreground">
                <Play className="ml-0.5 size-4" fill="currentColor" />
              </span>
            </button>
          </motion.section>
        </div>

        <motion.aside {...rise(5)} className="flex flex-col gap-4">
          <Panel>
            <div className="flex items-center justify-between text-xs">
              <Eyebrow>คำศัพท์ประจำวัน</Eyebrow>
              <span className="font-jp text-muted-foreground" lang="ja">
                今日の言葉
              </span>
            </div>
            <div className="py-6 text-center">
              <span className="font-jp text-primary text-sm" lang="ja">
                こもれび
              </span>
              <h3 className="font-jp font-semibold text-5xl" lang="ja">
                木漏れ日
              </h3>
              <span className="text-muted-foreground text-xs italic">
                komorebi
              </span>
              <p className="mt-3 text-foreground">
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
          <ArrowUpRight className="size-4 group-hover:text-foreground" />
        )}
      </div>
      <div className="flex items-baseline gap-1.5">
        <Count className="type-title" value={value} />
        <span className="text-muted-foreground text-sm">{suffix}</span>
      </div>
    </>
  );
  return href ? (
    <Link
      aria-label={label}
      className="surface tint-hover flex flex-col gap-2 p-5"
      href={href}
    >
      {body}
    </Link>
  ) : (
    <div className="surface flex flex-col gap-2 p-5">{body}</div>
  );
}
