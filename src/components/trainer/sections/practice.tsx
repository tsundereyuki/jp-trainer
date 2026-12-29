"use client";

import { useEffect, useMemo, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { ArrowLeftRight } from "lucide-react";
import { Checkbox, segment, Toggle, ToggleGroup } from "@/components/animate";
import Empty from "@/components/smoothui/empty";
import SmoothButton from "@/components/smoothui/smooth-button";
import {
  JapaneseWord,
  PageHeader,
  Panel,
  SupportNote,
} from "@/components/kotoba/ui";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { practiceBooks, type Level, type PracticeWord } from "@/lib/content";
import { localDate } from "@/lib/progress";
import { cn } from "@/lib/utils";
import { useTrainer } from "../context";
import { QuizCard, QuizResult } from "../quiz";

type Direction = "thai-to-japanese" | "japanese-to-thai";

function shuffle<T>(items: T[], seedText: string) {
  let seed = [...seedText].reduce(
    (value, character) => (value * 31 + character.charCodeAt(0)) >>> 0,
    2166136261,
  );
  const result = [...items];
  for (let index = result.length - 1; index > 0; index -= 1) {
    seed = (seed * 1664525 + 1013904223) >>> 0;
    const swapIndex = seed % (index + 1);
    [result[index], result[swapIndex]] = [result[swapIndex], result[index]];
  }
  return result;
}

export function DirectionToggle<T extends string>({
  value,
  onChange,
  items,
  label,
}: {
  value: T;
  onChange: (value: T) => void;
  items: readonly (readonly [T, string])[];
  label: string;
}) {
  return (
    <ToggleGroup
      aria-label={label}
      className="flex w-fit flex-wrap gap-0.5 rounded-md border bg-card p-1"
      onValueChange={(next) => {
        const v = next[0] as T | undefined;
        if (v) onChange(v);
      }}
      value={[value]}
    >
      {items.map(([v, text]) => (
        <Toggle
          className={cn(
            segment,
            "data-[pressed]:bg-accent data-[pressed]:text-accent-foreground",
          )}
          key={v}
          value={v}
        >
          {text}
        </Toggle>
      ))}
    </ToggleGroup>
  );
}

export default function PracticeSection() {
  const { setProgress, notify, furigana } = useTrainer();
  const [bookId, setBookId] = useState(practiceBooks[0].id);
  const [selectedUnits, setSelectedUnits] = useState<string[]>(
    practiceBooks[0].units.map((unit) => unit.id),
  );
  const [direction, setDirection] = useState<Direction>("thai-to-japanese");
  const [index, setIndex] = useState(0);
  const [seed, setSeed] = useState(0);
  const [score, setScore] = useState(0);
  const [done, setDone] = useState(false);
  const [kanji, setKanji] = useState<PracticeWord[]>([]);
  const [kanjiLoading, setKanjiLoading] = useState(false);

  const book = practiceBooks.find((b) => b.id === bookId) ?? practiceBooks[0];
  const isKanjiBook = bookId === "jlpt-kanji";
  const chosenUnits = book.units.filter((unit) => selectedUnits.includes(unit.id));
  const kanjiLevels = chosenUnits
    .map((unit) => unit.lesson)
    .filter((lesson): lesson is Level => typeof lesson === "string");
  const questions = isKanjiBook ? kanji : chosenUnits.flatMap((unit) => unit.words);
  const allWords = useMemo(
    () => (isKanjiBook ? kanji : book.units.flatMap((unit) => unit.words)),
    [isKanjiBook, kanji, book],
  );
  const question = questions[index];
  const toJapanese = direction === "thai-to-japanese";

  function reset() {
    setIndex(0);
    setScore(0);
    setDone(false);
    setSeed((s) => s + 1);
  }

  useEffect(() => {
    if (!isKanjiBook) {
      setKanji([]);
      setKanjiLoading(false);
      return;
    }
    if (!kanjiLevels.length) {
      setKanji([]);
      return;
    }
    const controller = new AbortController();
    setKanjiLoading(true);
    fetch(`/api/v1/jlpt-kanji?levels=${kanjiLevels.join(",")}`, {
      signal: controller.signal,
    })
      .then(async (response) => {
        if (!response.ok) throw Error();
        return (await response.json()) as { data: PracticeWord[] };
      })
      .then((response) => setKanji(response.data))
      .catch(() => {
        if (!controller.signal.aborted) {
          setKanji([]);
          notify("ไม่สามารถโหลดชุดคันจิ OpenJLPT ได้", "error");
        }
      })
      .finally(() => {
        if (!controller.signal.aborted) setKanjiLoading(false);
      });
    return () => controller.abort();
    // kanjiLevels is derived from these two.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [bookId, selectedUnits]);

  const correct = question ? (toJapanese ? question.japanese : question.meaning) : "";
  const options = useMemo(() => {
    if (!question) return [];
    const distractors = [
      ...new Set(
        allWords
          .map((word) => (toJapanese ? word.japanese : word.meaning))
          .filter((option) => option !== correct),
      ),
    ];
    const key = `${question.id}-${seed}`;
    return shuffle([correct, ...shuffle(distractors, `${key}-distractors`).slice(0, 3)], key).map(
      (value) => {
        const word = toJapanese ? allWords.find((w) => w.japanese === value) : undefined;
        return {
          value,
          label: word ? (
            <span className="font-jp text-lg" lang="ja">
              <JapaneseWord furigana={furigana} reading={word.reading} text={value} />
            </span>
          ) : (
            value
          ),
        };
      },
    );
  }, [question, seed, toJapanese, allWords, correct, furigana]);

  function answer(_value: string, right: boolean) {
    if (!question) return;
    if (right) setScore((n) => n + 1);
    setProgress((p) => ({
      ...p,
      activity: [
        ...p.activity,
        { date: localDate(), kind: "quiz", id: question.id, correct: right },
      ],
    }));
  }
  function next() {
    if (index + 1 >= questions.length) setDone(true);
    else setIndex((i) => i + 1);
  }
  function selectAll() {
    setSelectedUnits(book.units.map((u) => u.id));
    reset();
  }

  const lessons = [...new Set(book.units.map((unit) => unit.lesson))];

  return (
    <>
      <PageHeader
        description="เลือกหนังสือ บท และทิศทางการแปล แล้วเลือกคำตอบที่ถูกจาก 4 ตัวเลือก · กดตัวเลข 1–4 เพื่อตอบ"
        eyebrow="ฝึกแปลคำศัพท์"
        title="ฝึกคำศัพท์"
      />

      <Panel aria-label="ตั้งค่าการฝึกคำศัพท์" className="mb-6 flex flex-col gap-5">
        <div className="grid gap-4 md:grid-cols-[minmax(0,1fr)_auto] md:items-end">
          <div className="flex min-w-0 flex-col gap-1.5">
            <label className="text-muted-foreground text-xs" htmlFor="practice-book">
              หนังสือ
            </label>
            <Select
              items={practiceBooks.map((b) => ({ value: b.id, label: b.title }))}
              onValueChange={(value) => {
                if (!value) return;
                setBookId(value);
                setSelectedUnits(
                  practiceBooks.find((b) => b.id === value)?.units.map((u) => u.id) ?? [],
                );
                reset();
              }}
              value={bookId}
            >
              <SelectTrigger id="practice-book">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {practiceBooks.map((b) => (
                  <SelectItem key={b.id} value={b.id}>
                    {b.title}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <div className="flex flex-col gap-1.5">
            <span className="flex items-center gap-1.5 text-muted-foreground text-xs">
              <ArrowLeftRight className="size-3.5" /> ทิศทางการแปล
            </span>
            <DirectionToggle
              items={[
                ["thai-to-japanese", "ไทย → ญี่ปุ่น"],
                ["japanese-to-thai", "ญี่ปุ่น → ไทย"],
              ]}
              label="ทิศทางการแปล"
              onChange={(v) => {
                setDirection(v);
                reset();
              }}
              value={direction}
            />
          </div>
        </div>

        <div>
          <div className="mb-3 flex flex-wrap items-center gap-2">
            <strong className="mr-auto font-medium text-sm">
              เลือกบทและ <span lang="ja">れんしゅう</span>
              <span className="ml-2 font-normal text-muted-foreground text-xs tabular-nums">
                {selectedUnits.length} / {book.units.length}
              </span>
            </strong>
            <SmoothButton onClick={selectAll} size="sm" variant="ghost">
              เลือกทั้งหมด
            </SmoothButton>
            <SmoothButton
              onClick={() => {
                setSelectedUnits([]);
                reset();
              }}
              size="sm"
              variant="ghost"
            >
              ล้าง
            </SmoothButton>
          </div>
          <div className="grid max-h-72 gap-3 overflow-y-auto overscroll-contain pr-1 sm:grid-cols-2 lg:grid-cols-3">
            {lessons.map((lesson) => (
              <fieldset
                className="inset-block p-3"
                key={lesson}
              >
                <legend className="float-left mb-2 w-full font-medium text-xs">
                  {typeof lesson === "number" ? `บท ${lesson}` : lesson}
                </legend>
                <div className="clear-both flex flex-col gap-1">
                  {book.units
                    .filter((unit) => unit.lesson === lesson)
                    .map((unit) => {
                      const checked = selectedUnits.includes(unit.id);
                      return (
                        <label
                          className={cn(
                            "flex cursor-pointer items-center gap-2.5 rounded-sm px-2 py-1.5 max-md:min-h-11 transition-colors hover:bg-accent",
                            checked ? "text-foreground" : "text-muted-foreground",
                          )}
                          key={unit.id}
                        >
                          <Checkbox
                            checked={checked}
                            onCheckedChange={(value) => {
                              setSelectedUnits((current) =>
                                value
                                  ? [...current, unit.id]
                                  : current.filter((id) => id !== unit.id),
                              );
                              reset();
                            }}
                          />
                          <span className="flex-1">
                            {unit.exercise === null ? (
                              "คำศัพท์ทั้งหมด"
                            ) : (
                              <>
                                <span lang="ja">れんしゅう</span> {unit.exercise}
                              </>
                            )}
                          </span>
                          <small className="text-muted-foreground text-xs tabular-nums">
                            {unit.wordCount ?? unit.words.length} คำ
                          </small>
                        </label>
                      );
                    })}
                </div>
              </fieldset>
            ))}
          </div>
        </div>
      </Panel>

      <AnimatePresence mode="wait">
        {kanjiLoading ? (
          <motion.div
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            initial={{ opacity: 0 }}
            key="loading"
          >
            <Panel
              className="mx-auto flex max-w-2xl flex-col gap-2"
              role="status"
            >
              <h2 className="type-card">กำลังโหลดคันจิ</h2>
              <p className="text-muted-foreground text-sm">
                กำลังเตรียมชุดคันจิ JLPT ตามระดับที่เลือก
              </p>
              <div aria-hidden="true" className="mt-4 flex animate-pulse flex-col gap-6">
                <div className="mx-auto h-16 w-40 rounded-md bg-muted" />
                <div className="grid gap-2.5 sm:grid-cols-2">
                  {[0, 1, 2, 3].map((i) => (
                    <div className="h-14 rounded-md bg-muted" key={i} />
                  ))}
                </div>
              </div>
            </Panel>
          </motion.div>
        ) : questions.length === 0 ? (
          <motion.div
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            initial={{ opacity: 0 }}
            key="empty"
          >
            <Empty
              action={
                <SmoothButton color="accent" onClick={selectAll} variant="solid">
                  เลือกทั้งหมด
                </SmoothButton>
              }
              className="surface"
              description="เลือกอย่างน้อยหนึ่ง れんしゅう เพื่อเริ่มฝึกคำศัพท์"
              title="ยังไม่ได้เลือก れんしゅう"
            />
          </motion.div>
        ) : done ? (
          <QuizResult
            key="result"
            message="ลองทบทวนคำที่ยังไม่คุ้นอีกครั้ง"
            onRestart={reset}
            score={score}
            title="ผลการฝึกคำศัพท์"
            total={questions.length}
          />
        ) : (
          <motion.div
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            initial={{ opacity: 0 }}
            key="quiz"
          >
            <QuizCard
              correct={correct}
              feedback={
                <>
                  <strong className="font-semibold" role="status">
                    คำตอบที่ถูกคือ{" "}
                    <span lang={toJapanese ? "ja" : "th"}>{correct}</span>
                  </strong>
                  <p className="mt-1 text-muted-foreground text-sm">
                    คำอ่าน:{" "}
                    <span className="font-jp text-foreground" lang="ja">
                      {question.reading}
                    </span>
                    <br />
                    ความหมาย: {question.meaning}
                  </p>
                </>
              }
              hint={
                !toJapanese && !furigana ? (
                  <span lang="ja">{question.reading}</span>
                ) : undefined
              }
              index={index}
              instruction={
                toJapanese ? "เลือกคำภาษาญี่ปุ่นที่ถูกต้อง" : "เลือกคำแปลภาษาไทยที่ถูกต้อง"
              }
              onAnswer={answer}
              onNext={next}
              options={options}
              progressLabel="ความคืบหน้าการฝึกคำศัพท์"
              prompt={
                toJapanese ? (
                  question.meaning
                ) : (
                  <JapaneseWord
                    furigana={furigana}
                    reading={question.reading}
                    text={question.japanese}
                  />
                )
              }
              promptLang={toJapanese ? "th" : "ja"}
              questionKey={`${question.id}-${seed}`}
              total={questions.length}
            />
          </motion.div>
        )}
      </AnimatePresence>

      {isKanjiBook && (
        <SupportNote className="mt-6">
          รายการคันจิ OpenJLPT 0.3.0 · CC BY-SA 4.0 ·
          ความหมายแปลไทยอัตโนมัติจากต้นฉบับภาษาอังกฤษ ·
          ระดับเป็นรายการอ้างอิงทั่วไป ไม่ใช่รายการทางการของ JLPT
        </SupportNote>
      )}
    </>
  );
}
