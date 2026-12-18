"use client";

import { useMemo, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { Play, RotateCcw } from "lucide-react";
import { Checkbox } from "@/components/animate";
import SmoothButton from "@/components/smoothui/smooth-button";
import { PageHeader, Panel, SupportNote } from "@/components/kotoba/ui";
import { createKanaRound, kanaRows, type KanaMode, type KanaQuestion } from "@/lib/kana";
import { cn } from "@/lib/utils";
import { QuizCard, QuizResult } from "../quiz";
import { DirectionToggle } from "./practice";

const modes = [
  ["hiragana", "ฮิรางานะ"],
  ["katakana", "คาตาคานะ"],
  ["combined", "รวมทั้งสองชุด"],
] as const;

export default function KanaSection() {
  const [mode, setMode] = useState<KanaMode>("hiragana");
  const [selectedRows, setSelectedRows] = useState(() => kanaRows.map((row) => row.id));
  const [questions, setQuestions] = useState<KanaQuestion[]>([]);
  const [round, setRound] = useState(0);
  const [index, setIndex] = useState(0);
  const [score, setScore] = useState(0);
  const question = questions[index];
  const finished = questions.length > 0 && index === questions.length;

  function clearRound() {
    setQuestions([]);
    setIndex(0);
    setScore(0);
  }
  function start() {
    if (!selectedRows.length) return;
    setQuestions(createKanaRound(mode, selectedRows));
    setRound((r) => r + 1);
    setIndex(0);
    setScore(0);
  }
  function changeRows(rows: string[]) {
    setSelectedRows(rows);
    clearRound();
  }

  const options = useMemo(
    () => question?.options.map((value) => ({ value, label: value })) ?? [],
    [question],
  );

  return (
    <>
      <PageHeader
        description="ดูตัวอักษรแล้วเลือกเสียงอ่านโรมาจิ ฝึกครั้งละไม่เกิน 10 ข้อตามวรรคที่เลือก"
        eyebrow="かな / ตัวอักษรญี่ปุ่น"
        title="ฝึกฮิรางานะและคาตาคานะ"
      />

      <Panel aria-label="ตั้งค่าการฝึกตัวอักษร" className="mb-6 flex flex-col gap-5 p-5">
        <div className="flex flex-col gap-1.5">
          <span className="text-muted-foreground text-xs">ชุดตัวอักษร</span>
          <DirectionToggle
            items={modes}
            label="ชุดตัวอักษร"
            onChange={(v) => {
              setMode(v);
              clearRound();
            }}
            value={mode}
          />
        </div>

        <fieldset>
          <legend className="sr-only">เลือกวรรค</legend>
          <div className="mb-3 flex flex-wrap items-center gap-2">
            <strong className="mr-auto font-medium text-sm">
              เลือกวรรค
              <span className="ml-2 font-normal text-muted-foreground text-xs tabular-nums">
                เลือกแล้ว {selectedRows.length} / {kanaRows.length} วรรค
              </span>
            </strong>
            <SmoothButton
              onClick={() => changeRows(kanaRows.map((row) => row.id))}
              size="sm"
              variant="ghost"
            >
              เลือกทั้งหมด
            </SmoothButton>
            <SmoothButton onClick={() => changeRows([])} size="sm" variant="ghost">
              ล้างการเลือก
            </SmoothButton>
          </div>
          <div className="grid grid-cols-2 gap-2 sm:grid-cols-3 lg:grid-cols-5">
            {kanaRows.map((row) => {
              const checked = selectedRows.includes(row.id);
              return (
                <label
                  className={cn(
                    "flex cursor-pointer items-center gap-3 rounded-xl px-3 py-2.5 ring-1 transition-colors",
                    checked
                      ? "bg-brand/[0.08] ring-brand/30"
                      : "bg-foreground/[0.03] ring-foreground/[0.06] hover:bg-foreground/[0.05]",
                  )}
                  key={row.id}
                >
                  <Checkbox
                    checked={checked}
                    onCheckedChange={(value) =>
                      changeRows(
                        value
                          ? [...selectedRows, row.id]
                          : selectedRows.filter((id) => id !== row.id),
                      )
                    }
                  />
                  <span className="flex min-w-0 flex-col">
                    <span className="truncate font-jp text-base" lang="ja">
                      {mode === "hiragana"
                        ? row.hiragana
                        : mode === "katakana"
                          ? row.katakana
                          : `${row.hiragana} / ${row.katakana}`}
                    </span>
                    <small className="truncate text-muted-foreground text-xs">
                      {row.readings}
                    </small>
                  </span>
                </label>
              );
            })}
          </div>
        </fieldset>

        <div className="flex flex-wrap items-center justify-between gap-3">
          <p className="text-muted-foreground text-xs" role="status">
            {selectedRows.length
              ? "เปลี่ยนชุดตัวอักษรหรือวรรคจะเริ่มรอบใหม่ โดยไม่สุ่มคำถามนอกวรรคที่เลือก"
              : "เลือกอย่างน้อยหนึ่งวรรคเพื่อเริ่มฝึก"}
          </p>
          <SmoothButton
            color="accent"
            disabled={!selectedRows.length}
            onClick={start}
            shape="pill"
            variant="candy"
          >
            {questions.length ? (
              <>
                เริ่มรอบใหม่ <RotateCcw />
              </>
            ) : (
              <>
                เริ่มฝึก <Play />
              </>
            )}
          </SmoothButton>
        </div>
      </Panel>

      <AnimatePresence mode="wait">
        {finished ? (
          <QuizResult
            key="result"
            message="ฝึกซ้ำเพื่อจดจำตัวอักษรให้คล่องขึ้น"
            onRestart={start}
            score={score}
            title="ผลการฝึกตัวอักษร"
            total={questions.length}
          />
        ) : question ? (
          <motion.div
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            initial={{ opacity: 0, y: 12 }}
            key={`round-${round}`}
          >
            <QuizCard
              correct={question.reading}
              feedback={
                <>
                  <strong className="font-semibold" role="status">
                    คำตอบที่ถูกคือ {question.reading}
                  </strong>
                  <p className="mt-1 text-muted-foreground text-sm">
                    <span className="font-jp text-secondary-foreground" lang="ja">
                      {question.character}
                    </span>{" "}
                    อ่านว่า {question.reading}
                  </p>
                </>
              }
              index={index}
              instruction="เลือกเสียงอ่านที่ถูกต้อง"
              onAnswer={(_v, right) => {
                if (right) setScore((n) => n + 1);
              }}
              onNext={() => setIndex((i) => i + 1)}
              options={options}
              progressLabel="ความคืบหน้าการฝึกตัวอักษร"
              prompt={<span className="text-7xl sm:text-8xl">{question.character}</span>}
              promptLang="ja"
              questionKey={`${round}-${index}`}
              total={questions.length}
            />
          </motion.div>
        ) : null}
      </AnimatePresence>

      <SupportNote className="mt-6">
        ตัวอักษรพื้นฐานชุดละ 46 ตัว ยังไม่รวมเสียงขุ่น เสียงกึ่งขุ่น และเสียงควบ ·
        ใช้ shi, chi, tsu, fu และ wo สำหรับ を / ヲ
        ซึ่งเมื่อใช้เป็นคำช่วยจะออกเสียง o
      </SupportNote>
    </>
  );
}
