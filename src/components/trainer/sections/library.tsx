"use client";

import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { ArrowUpRight, Bookmark, CheckCircle2, Clock, Search, SlidersHorizontal, X } from "lucide-react";
import { Dialog, Switch } from "@/components/animate";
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
  const [filtersOpen, setFiltersOpen] = useState(false);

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

  const activeFilters = (category === "all" ? 0 : 1) + (savedOnly ? 1 : 0);
  const filters = (
    <>
      <TabsRoot
        className="w-fit max-w-full"
        onValueChange={(v) => setCategory(v as Category | "all")}
        value={category}
      >
        <TabsList aria-label="ประเภทบทเรียน">
          <TabsTab value="all">ทั้งหมด</TabsTab>
          {(Object.keys(categoryNames) as Category[]).map((c) => (
            <TabsTab key={c} value={c}>
              {categoryNames[c]}
            </TabsTab>
          ))}
        </TabsList>
      </TabsRoot>
      <label className="flex min-h-11 cursor-pointer items-center gap-2.5">
        <Bookmark className="size-4 text-muted-foreground" />
        เฉพาะที่บันทึกไว้
        <Switch
          aria-label="แสดงเฉพาะบทเรียนที่บันทึกไว้"
          checked={savedOnly}
          className="max-md:ml-auto"
          onCheckedChange={setSavedOnly}
        />
      </label>
    </>
  );

  return (
    <>
      <PageHeader
        description="เลือกหนึ่งเรื่อง แล้วเรียนให้เข้าใจ · เนื้อหาชุดเริ่มต้นที่เขียนขึ้นใหม่"
        eyebrow="เนื้อหาการเรียน"
        title="คลังบทเรียน"
      />

      <div className="mb-4 flex flex-wrap items-center gap-3">
        <LevelTabs level={level} onChange={changeLevel} />
        <div className="relative flex-1 max-md:order-last max-md:basis-full md:ml-auto md:max-w-64">
          <Search className="-translate-y-1/2 pointer-events-none absolute top-1/2 left-3 size-4 text-muted-foreground" />
          <input
            aria-label="กรองบทเรียน"
            className="field w-full pl-9"
            onChange={(e) => setQuery(e.target.value)}
            placeholder="ญี่ปุ่น คำอ่าน หรือความหมาย"
            value={query}
          />
        </div>
        <SmoothButton
          aria-label="ตัวกรอง"
          className="px-3.5 md:hidden max-md:ml-auto"
          onClick={() => setFiltersOpen(true)}
          variant="outline"
        >
          <SlidersHorizontal />
          {activeFilters > 0 && activeFilters}
        </SmoothButton>
      </div>
      <div className="mb-4 hidden flex-wrap items-center justify-between gap-3 md:flex">
        {filters}
      </div>

      <Dialog.Root onOpenChange={setFiltersOpen} open={filtersOpen}>
        <Dialog.Portal>
          <Dialog.Backdrop className="fixed inset-0 z-50 bg-overlay" />
          <Dialog.Viewport className="fixed inset-0 z-50 flex items-end">
            <Dialog.Popup
              className="glass-strong flex max-h-[85dvh] w-full flex-col gap-3 overflow-y-auto rounded-t-2xl p-5"
              from="bottom"
              transition={{ duration: 0.3, ease: "easeOut" }}
            >
              <div className="flex items-center justify-between">
                <Dialog.Title className="type-section">ตัวกรอง</Dialog.Title>
                <Dialog.Close aria-label="ปิดตัวกรอง" className="icon-button -mr-2">
                  <X className="size-5" />
                </Dialog.Close>
              </div>
              {filters}
            </Dialog.Popup>
          </Dialog.Viewport>
        </Dialog.Portal>
      </Dialog.Root>

      <p className="mb-4 text-muted-foreground text-sm" role="status">
        {filtered.length} บทเรียน
        {query && (
          <>
            {" "}
            · ค้นหา “{query}”{" "}
            <button
              className="text-primary underline-offset-4 hover:underline"
              onClick={() => setQuery("")}
              type="button"
            >
              ล้างการค้นหา
            </button>
          </>
        )}
      </p>

      <motion.div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3" layout>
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
      animate={{ opacity: 1 }}
      className="surface tint-hover relative flex flex-col overflow-hidden"
      exit={{ opacity: 0 }}
      initial={{ opacity: 0 }}
      layout
      transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }}
    >
      <div className="flex items-center justify-between pt-2 pr-2 pl-5">
        <span className="text-muted-foreground text-xs">
          {l.level} · {categoryNames[l.category]}
        </span>
        <button
          aria-label={saved ? "เลิกบันทึกบทเรียน" : "บันทึกบทเรียน"}
          aria-pressed={saved}
          className={cn(
            "icon-button relative z-10",
            saved && "text-primary",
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
        className="flex flex-1 flex-col px-5 pb-4 text-left after:absolute after:inset-0"
        onClick={onOpen}
        type="button"
      >
        {!furigana && (
          <span className="font-jp text-primary text-xs" lang="ja">
            {l.reading || "会話"}
          </span>
        )}
        <h2
          className="font-jp font-semibold text-2xl leading-relaxed"
          lang="ja"
        >
          <JapaneseWord furigana={furigana} reading={l.reading} text={l.japanese} />
        </h2>
        <p className="mt-1 pb-4 text-foreground">{l.meaning}</p>
        <span className="mt-auto flex items-center justify-between border-t pt-3 text-muted-foreground text-xs">
          {completed ? (
            <span className="inline-flex items-center gap-1.5 text-success">
              <CheckCircle2 className="size-3.5" />
              เรียนแล้ว
            </span>
          ) : (
            <span className="inline-flex items-center gap-1.5">
              <Clock className="size-3.5" />3 นาที
            </span>
          )}
          <span className="inline-flex items-center gap-1">
            เปิดบทเรียน <ArrowUpRight className="size-3.5" />
          </span>
        </span>
      </button>
    </motion.article>
  );
}
