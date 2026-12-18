"use client";

import { useRef, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { ArrowLeft, ArrowRight, Check, RotateCcw, ShieldCheck, Volume2 } from "lucide-react";
import CardSwipeDeck, { type CardSwipeDeckHandle } from "@/components/smoothui/card-swipe-deck";
import SmoothButton from "@/components/smoothui/smooth-button";
import { Switch } from "@/components/animate";
import Empty from "@/components/smoothui/empty";
import {
  Chip,
  ExampleSentence,
  JapaneseWord,
  LevelTabs,
  PageHeader,
} from "@/components/kotoba/ui";
import { categoryNames, type Lesson } from "@/lib/content";
import { scheduleReview } from "@/lib/progress";
import { useTrainer } from "../context";

export default function FlashcardsSection() {
  const { progress, level, levelLessons, due, changeLevel, review, speak, userId } =
    useTrainer();
  const [allCards, setAllCards] = useState(false);
  const [reviewed, setReviewed] = useState<string[]>([]);
  const [flipped, setFlipped] = useState<string | null>(null);
  const [round, setRound] = useState(0);
  const deck = useRef<CardSwipeDeckHandle>(null);

  // Snapshot the session's cards when a round starts so the deck isn't reshuffled mid-swipe.
  const [pool, setPool] = useState<Lesson[]>(() => due);
  function restart(includeAll: boolean) {
    setAllCards(includeAll);
    setReviewed([]);
    setFlipped(null);
    setPool(
      includeAll ? levelLessons.filter((l) => l.category !== "conversation") : due,
    );
    setRound((r) => r + 1);
  }

  const remaining = pool.filter((l) => !reviewed.includes(l.id));
  const top = remaining[0];

  function onSwipe(id: string, direction: "left" | "right") {
    review(id, direction === "right");
    setReviewed((r) => [...r, id]);
    setFlipped(null);
  }

  return (
    <>
      <PageHeader
        description="พลิกการ์ด นึกคำตอบ แล้วปัดขวาเมื่อจำได้ ปัดซ้ายเมื่อยังไม่แน่ใจ ระบบจะวางแผนทบทวนครั้งต่อไปให้"
        eyebrow="ทบทวนแบบเว้นระยะ"
        title="ทบทวนให้จำขึ้นใจ"
      />
      <div className="mb-8 flex flex-wrap items-center justify-between gap-3">
        <LevelTabs level={level} onChange={changeLevel} />
        <label className="flex cursor-pointer items-center gap-2.5 text-sm">
          รวมการ์ดที่ยังไม่ถึงกำหนด
          <Switch
            aria-label="รวมการ์ดที่ยังไม่ถึงกำหนด"
            checked={allCards}
            onCheckedChange={(v) => restart(v)}
          />
        </label>
      </div>

      {top ? (
        <div className="mx-auto flex max-w-md flex-col items-center gap-6">
          <div className="flex w-full items-center justify-between text-sm">
            <Chip tone="brand">
              {level} · {categoryNames[top.category]}
            </Chip>
            <span className="text-muted-foreground">
              เหลือ <strong className="text-foreground">{remaining.length}</strong> ใบ ·
              ทบทวนแล้ว {reviewed.length}
            </span>
          </div>

          <div className="relative h-[380px] w-full max-w-[340px]">
            <CardSwipeDeck
              className="h-full w-full"
              items={pool.map((l) => ({
                id: l.id,
                content: (
                  <CardFace
                    flipped={flipped === l.id}
                    lesson={l}
                    onFlip={() => setFlipped((f) => (f === l.id ? null : l.id))}
                  />
                ),
              }))}
              key={round}
              labels={{ left: "ยังไม่ได้", right: "จำได้" }}
              onSwipe={onSwipe}
              ref={deck}
              stackSize={3}
            />
          </div>

          <SmoothButton
            onClick={() => speak(top.japanese.replaceAll("〜", ""))}
            shape="pill"
            size="sm"
            variant="ghost"
          >
            <Volume2 />
            ฟังการออกเสียง
          </SmoothButton>

          <AnimatePresence initial={false} mode="wait">
            {flipped === top.id ? (
              <motion.div
                animate={{ opacity: 1, y: 0 }}
                className="grid w-full grid-cols-2 gap-3"
                exit={{ opacity: 0, y: 6 }}
                initial={{ opacity: 0, y: 6 }}
                key="grade"
              >
                <SmoothButton
                  className="h-auto flex-col gap-0.5 py-3"
                  color="destructive"
                  onClick={() => deck.current?.swipeLeft()}
                  variant="soft"
                >
                  <span className="flex items-center gap-2">
                    <ArrowLeft /> ยังจำไม่ได้
                  </span>
                  <small className="font-normal opacity-75">อีก 10 นาที</small>
                </SmoothButton>
                <SmoothButton
                  className="h-auto flex-col gap-0.5 py-3"
                  color="accent"
                  onClick={() => deck.current?.swipeRight()}
                  variant="candy"
                >
                  <span className="flex items-center gap-2">
                    <Check /> จำได้แล้ว
                  </span>
                  <small className="font-normal opacity-80">
                    อีก {scheduleReview(progress.reviews[top.id], true).interval} วัน
                  </small>
                </SmoothButton>
              </motion.div>
            ) : (
              <motion.div
                animate={{ opacity: 1, y: 0 }}
                className="w-full"
                exit={{ opacity: 0, y: 6 }}
                initial={{ opacity: 0, y: 6 }}
                key="reveal"
              >
                <SmoothButton
                  className="w-full"
                  color="accent"
                  onClick={() => setFlipped(top.id)}
                  size="lg"
                  variant="solid"
                >
                  แสดงคำตอบ <ArrowRight />
                </SmoothButton>
              </motion.div>
            )}
          </AnimatePresence>

          <p className="flex items-center gap-1.5 text-muted-foreground text-xs">
            <ShieldCheck className="size-3.5" />
            {userId
              ? "กำหนดทบทวนและคำตอบบันทึกในบัญชีของคุณ"
              : "กำหนดทบทวนและคำตอบบันทึกเฉพาะในเบราว์เซอร์นี้"}
          </p>
        </div>
      ) : (
        <Empty
          action={
            <SmoothButton color="accent" onClick={() => restart(true)} variant="soft">
              ฝึกการ์ดทั้งหมดอีกครั้ง <RotateCcw />
            </SmoothButton>
          }
          className="surface py-16"
          description="พักสักนิด แล้วกลับมาเรียนรู้ด้วยกันอีกครั้ง หรือฝึกการ์ดทั้งหมดได้เลย"
          icon={
            <span className="font-jp text-xl" lang="ja">
              休
            </span>
          }
          title={reviewed.length ? "ทบทวนชุดนี้ครบแล้ว" : "วันนี้ทบทวนครบแล้ว"}
        />
      )}
    </>
  );
}

function CardFace({
  lesson: l,
  flipped,
  onFlip,
}: {
  lesson: Lesson;
  flipped: boolean;
  onFlip: () => void;
}) {
  const { furigana } = useTrainer();
  return (
    <div
      className="relative flex h-full w-full select-none flex-col items-center justify-center gap-2 bg-card p-8 text-center"
      onDoubleClick={onFlip}
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(70%_60%_at_50%_0%,color-mix(in_oklab,var(--brand)_16%,transparent),transparent_70%)]"
      />
      <AnimatePresence initial={false} mode="wait">
        {flipped ? (
          <motion.div
            animate={{ opacity: 1, rotateX: 0 }}
            className="relative flex flex-col items-center gap-2"
            exit={{ opacity: 0, rotateX: 60 }}
            initial={{ opacity: 0, rotateX: -60 }}
            key="back"
            transition={{ duration: 0.25 }}
          >
            <span className="text-muted-foreground text-xs">ความหมาย</span>
            <span className="font-semibold text-3xl">{l.meaning}</span>
            <span className="mt-2 font-jp text-secondary-foreground" lang="ja">
              <ExampleSentence
                furigana={furigana}
                reading={l.reading}
                sentence={l.example}
                target={l.japanese}
              />
            </span>
            <span className="text-muted-foreground text-sm">{l.translation}</span>
          </motion.div>
        ) : (
          <motion.div
            animate={{ opacity: 1, rotateX: 0 }}
            className="relative flex flex-col items-center gap-2"
            exit={{ opacity: 0, rotateX: -60 }}
            initial={{ opacity: 0, rotateX: 60 }}
            key="front"
            transition={{ duration: 0.25 }}
          >
            <span className="text-muted-foreground text-xs">ลองนึกความหมายของคำนี้</span>
            <span className="font-jp font-semibold text-6xl tracking-tight" lang="ja">
              <JapaneseWord furigana={furigana} reading={l.reading} text={l.japanese} />
            </span>
            {!furigana && (
              <span className="font-jp text-brand-ink" lang="ja">
                {l.reading}
              </span>
            )}
          </motion.div>
        )}
      </AnimatePresence>
      <span className="absolute bottom-5 inline-flex items-center gap-1.5 text-muted-foreground text-xs">
        <RotateCcw className="size-3" />
        ลากเพื่อให้คะแนน · ปุ่มด้านล่างเพื่อพลิก
      </span>
    </div>
  );
}
