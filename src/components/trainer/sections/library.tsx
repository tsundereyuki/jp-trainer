"use client";

import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { ArrowUpRight, Bookmark, CheckCircle2, Clock, Search } from "lucide-react";
import { Switch } from "@/components/animate";
import Empty from "@/components/smoothui/empty";
import SmoothButton from "@/components/smoothui/smooth-button";
import {
  TabsList,
  TabsRoot,
  TabsTab,
} from "@/components/animate";
import { LevelTabs, JapaneseWord, PageHeader } from "@/components/kotoba/ui";
import { categoryNames, type Category, type Lesson } from "@/lib/content";
import { cn } from "@/lib/utils";
import { useTrainer } from "../context";

export default function LibrarySection() {
  const { progress, level, levelLessons, changeLevel, query, setQuery, save, openLesson } =
    useTrainer();
  const [category, setCategory] = useState<Category | "all">("all");
  const [savedOnly, setSavedOnly] = useState(false);

  useEffect(() => {
    const c = new URLSearchParams(window.location.search).get("category");
    if (c && Object.hasOwn(categoryNames, c)) setCategory(c as Category);
  }, []);

  const filtered = levelLessons.filter(
    (l) =>
      (category === "all" || l.category === category) &&
      (!savedOnly || progress.saved.includes(l.id)) &&
      `${l.japanese} ${l.reading} ${l.meaning}`
        .toLowerCase()
        .includes(query.toLowerCase()),
  );

  return (
    <>
      <PageHeader
        description="เลือกหนึ่งเรื่อง แล้วเรียนให้เข้าใจ · เนื้อหาชุดเริ่มต้นที่เขียนขึ้นใหม่"
        eyebrow="เนื้อหาการเรียน"
        title="คลังบทเรียน"
      />

      <div className="surface mb-6 flex flex-col gap-4 p-4 sm:p-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <LevelTabs level={level} onChange={changeLevel} />
          <label className="flex cursor-pointer items-center gap-2.5 text-sm">
            <Bookmark className="size-4 text-muted-foreground" />
            เฉพาะที่บันทึกไว้
            <Switch
              aria-label="แสดงเฉพาะบทเรียนที่บันทึกไว้"
              checked={savedOnly}
              onCheckedChange={setSavedOnly}
            />
          </label>
        </div>
        <div className="flex flex-wrap items-center gap-3">
          <TabsRoot
            className="w-fit"
            onValueChange={(v) => setCategory(v as Category | "all")}
            value={category}
          >
            <TabsList aria-label="ประเภทบทเรียน" variant="underline">
              <TabsTab value="all">ทั้งหมด</TabsTab>
              {(Object.keys(categoryNames) as Category[]).map((c) => (
                <TabsTab key={c} value={c}>
                  {categoryNames[c]}
                </TabsTab>
              ))}
            </TabsList>
          </TabsRoot>
          <div className="relative ml-auto w-full sm:w-64">
            <Search className="-translate-y-1/2 pointer-events-none absolute top-1/2 left-3 size-4 text-muted-foreground" />
            <input
              aria-label="กรองบทเรียน"
              className="h-9 w-full rounded-lg bg-foreground/[0.05] pr-3 pl-9 text-sm outline-none ring-1 ring-foreground/10 placeholder:text-muted-foreground focus:ring-2 focus:ring-brand/60"
              onChange={(e) => setQuery(e.target.value)}
              placeholder="ญี่ปุ่น คำอ่าน หรือความหมาย"
              value={query}
            />
          </div>
        </div>
      </div>

      <p className="mb-4 text-muted-foreground text-sm" role="status">
        {filtered.length} บทเรียน
        {query && (
          <>
            {" "}
            · ค้นหา “{query}”{" "}
            <button
              className="text-brand-ink underline-offset-4 hover:underline"
              onClick={() => setQuery("")}
              type="button"
            >
              ล้างการค้นหา
            </button>
          </>
        )}
      </p>

      <motion.div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3" layout>
        <AnimatePresence initial={false} mode="popLayout">
          {filtered.map((l) => (
            <LessonCard
              completed={progress.completed.includes(l.id)}
              key={l.id}
              lesson={l}
              onOpen={() => openLesson(l)}
              onSave={() => save(l.id)}
              saved={progress.saved.includes(l.id)}
            />
          ))}
        </AnimatePresence>
      </motion.div>

      {filtered.length === 0 && (
        <Empty
          action={
            <SmoothButton
              onClick={() => {
                setQuery("");
                setCategory("all");
                setSavedOnly(false);
              }}
              variant="soft"
            >
              ล้างตัวกรอง
            </SmoothButton>
          }
          className="surface py-14"
          description="ลองเปลี่ยนคำค้น ระดับ หรือประเภทบทเรียน"
          icon={
            <span className="font-jp text-2xl" lang="ja">
              空
            </span>
          }
          title="ยังไม่พบบทเรียน"
        />
      )}
    </>
  );
}

function LessonCard({
  lesson: l,
  completed,
  saved,
  onOpen,
  onSave,
}: {
  lesson: Lesson;
  completed: boolean;
  saved: boolean;
  onOpen: () => void;
  onSave: () => void;
}) {
  const { furigana } = useTrainer();
  return (
    <motion.article
      animate={{ opacity: 1, scale: 1 }}
      className="surface group relative flex flex-col overflow-hidden transition-[box-shadow] hover:shadow-[0_0_0_1px_color-mix(in_oklab,var(--brand)_35%,transparent),0_18px_40px_-20px_oklch(0_0_0/0.7)]"
      exit={{ opacity: 0, scale: 0.96 }}
      initial={{ opacity: 0, scale: 0.96 }}
      layout
      transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }}
    >
      <div className="flex items-center justify-between px-5 pt-4">
        <span className="text-muted-foreground text-xs">
          {l.level} · {categoryNames[l.category]}
        </span>
        <button
          aria-label={saved ? "เลิกบันทึกบทเรียน" : "บันทึกบทเรียน"}
          aria-pressed={saved}
          className={cn(
            "relative z-10 grid size-8 place-items-center rounded-full transition-colors hover:bg-foreground/[0.06]",
            saved ? "text-brand-ink" : "text-muted-foreground",
          )}
          onClick={onSave}
          type="button"
        >
          <motion.span
            animate={{ scale: saved ? [1, 1.3, 1] : 1 }}
            className="grid"
            transition={{ duration: 0.3 }}
          >
            <Bookmark className="size-4" fill={saved ? "currentColor" : "none"} />
          </motion.span>
        </button>
      </div>
      <button
        className="flex flex-1 flex-col px-5 pt-2 pb-4 text-left after:absolute after:inset-0"
        onClick={onOpen}
        type="button"
      >
        {!furigana && (
          <span className="font-jp text-brand-ink text-xs" lang="ja">
            {l.reading || "会話"}
          </span>
        )}
        <h2
          className="font-jp font-semibold text-3xl tracking-tight transition-transform duration-300 ease-out-soft group-hover:translate-x-0.5"
          lang="ja"
        >
          <JapaneseWord furigana={furigana} reading={l.reading} text={l.japanese} />
        </h2>
        <p className="mt-1 text-secondary-foreground text-sm">{l.meaning}</p>
        <span className="mt-5 flex items-center justify-between border-border border-t pt-3 text-muted-foreground text-xs">
          {completed ? (
            <span className="inline-flex items-center gap-1.5 text-green-ink">
              <CheckCircle2 className="size-3.5" />
              เรียนแล้ว
            </span>
          ) : (
            <span className="inline-flex items-center gap-1.5">
              <Clock className="size-3.5" />3 นาที
            </span>
          )}
          <span className="inline-flex items-center gap-1 transition-colors group-hover:text-foreground">
            เปิดบทเรียน <ArrowUpRight className="size-3.5" />
          </span>
        </span>
      </button>
    </motion.article>
  );
}
