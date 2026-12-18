"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { ArrowRight, CheckCircle2, RotateCcw, XCircle } from "lucide-react";
import SmoothButton from "@/components/smoothui/smooth-button";
import { Progress } from "@/components/animate";
import { Count, Panel } from "@/components/kotoba/ui";
import { cn } from "@/lib/utils";

export type QuizOption = { value: string; label: ReactNode };

const ease = [0.22, 1, 0.36, 1] as const;
/** How long a correct answer stays highlighted before the next question. */
const CORRECT_HOLD_MS = 420;

/**
 * One multiple-choice question. A correct pick pops and advances on its own;
 * a wrong pick shakes and shows `feedback` with a button to continue.
 * Number keys 1–n pick an option, Enter continues after a mistake.
 */
export function QuizCard({
  questionKey,
  index,
  total,
  instruction,
  prompt,
  promptLang,
  hint,
  options,
  correct,
  feedback,
  onAnswer,
  onNext,
  progressLabel,
}: {
  questionKey: string;
  index: number;
  total: number;
  instruction: string;
  prompt: ReactNode;
  promptLang: "ja" | "th";
  hint?: ReactNode;
  options: QuizOption[];
  correct: string;
  feedback: ReactNode;
  /** Called once per question with whether the pick was right. */
  onAnswer: (value: string, right: boolean) => void;
  onNext: () => void;
  progressLabel: string;
}) {
  const reduce = useReducedMotion();
  const [picked, setPicked] = useState<string | null>(null);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  const right = picked === correct;
  const isLast = index + 1 === total;

  useEffect(() => {
    setPicked(null);
    return () => clearTimeout(timer.current);
  }, [questionKey]);

  function choose(value: string) {
    if (picked !== null) return;
    setPicked(value);
    const ok = value === correct;
    onAnswer(value, ok);
    if (ok) timer.current = setTimeout(onNext, reduce ? 0 : CORRECT_HOLD_MS);
  }

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.target as HTMLElement).closest("input, textarea, select, [role=combobox]"))
        return;
      const n = Number(e.key);
      if (picked === null && n >= 1 && n <= options.length) choose(options[n - 1].value);
      else if (picked !== null && !right && e.key === "Enter") {
        e.preventDefault();
        onNext();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  });

  return (
    <Panel className="mx-auto w-full max-w-2xl p-6 sm:p-8">
      <div className="flex items-center justify-between text-muted-foreground text-sm">
        <span>{instruction}</span>
        <span className="tabular-nums">
          {index + 1} / {total}
        </span>
      </div>
      <Progress
        aria-label={progressLabel}
        className="mt-3"
        max={total}
        size="sm"
        value={index + (picked !== null ? 1 : 0)}
      />

      <AnimatePresence initial={false} mode="popLayout">
        <motion.div
          animate={{ opacity: 1, x: 0, filter: "blur(0px)" }}
          exit={reduce ? { opacity: 0 } : { opacity: 0, x: -24, filter: "blur(4px)" }}
          initial={reduce ? { opacity: 0 } : { opacity: 0, x: 24, filter: "blur(4px)" }}
          key={questionKey}
          transition={{ duration: 0.3, ease }}
        >
          <div className="mt-10 text-center">
            <h2
              className={cn(
                "font-semibold tracking-tight",
                promptLang === "ja" ? "font-jp text-5xl sm:text-6xl" : "text-3xl sm:text-4xl",
              )}
              lang={promptLang}
            >
              {prompt}
            </h2>
            {hint && <div className="mt-2 font-jp text-brand-ink">{hint}</div>}
          </div>

          <div className="mt-10 grid gap-2.5 sm:grid-cols-2">
            {options.map((o, i) => {
              const state =
                picked === null
                  ? "idle"
                  : o.value === correct
                    ? "correct"
                    : picked === o.value
                      ? "wrong"
                      : "dim";
              return (
                <motion.button
                  animate={
                    state === "wrong"
                      ? { opacity: 1, y: 0, x: [0, -7, 7, -4, 4, 0] }
                      : state === "correct"
                        ? { opacity: 1, y: 0, scale: [1, 1.04, 1] }
                        : { opacity: 1, y: 0 }
                  }
                  className={cn(
                    "flex min-h-14 items-center gap-3 rounded-xl px-4 py-3 text-left ring-1 transition-[background-color,color,opacity,box-shadow] duration-200",
                    state === "idle" &&
                      "bg-foreground/[0.03] ring-foreground/10 hover:bg-foreground/[0.06] hover:ring-foreground/20",
                    state === "correct" && "bg-green/12 text-green-ink ring-green/40",
                    state === "wrong" && "bg-destructive/12 text-destructive-ink ring-destructive/40",
                    state === "dim" && "opacity-45 ring-foreground/[0.06]",
                  )}
                  disabled={picked !== null}
                  initial={reduce ? false : { opacity: 0, y: 10 }}
                  key={o.value}
                  onClick={() => choose(o.value)}
                  transition={
                    state === "idle"
                      ? { delay: 0.05 + i * 0.04, duration: 0.3, ease }
                      : { duration: 0.35 }
                  }
                  type="button"
                  whileTap={picked === null ? { scale: 0.98 } : undefined}
                >
                  <span
                    className={cn(
                      "grid size-7 shrink-0 place-items-center rounded-lg font-medium text-xs",
                      state === "idle"
                        ? "bg-foreground/[0.07] text-muted-foreground"
                        : "bg-current/10",
                    )}
                  >
                    {i + 1}
                  </span>
                  <span className="flex-1">{o.label}</span>
                  {state === "correct" && <CheckCircle2 className="size-5" />}
                  {state === "wrong" && <XCircle className="size-5" />}
                </motion.button>
              );
            })}
          </div>
        </motion.div>
      </AnimatePresence>

      <AnimatePresence>
        {picked !== null && !right && (
          <motion.div
            animate={{ opacity: 1, height: "auto" }}
            className="overflow-hidden"
            exit={{ opacity: 0, height: 0 }}
            initial={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.3, ease }}
          >
            <div className="mt-6 flex flex-col gap-4 rounded-2xl bg-foreground/[0.04] p-5 ring-1 ring-foreground/10 sm:flex-row sm:items-end sm:justify-between">
              <div className="min-w-0">{feedback}</div>
              <SmoothButton autoFocus color="accent" onClick={onNext} variant="solid">
                {isLast ? "ดูผลการฝึก" : "ข้อถัดไป"} <ArrowRight />
              </SmoothButton>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </Panel>
  );
}

export function QuizResult({
  title,
  score,
  total,
  message,
  onRestart,
}: {
  title: string;
  score: number;
  total: number;
  message: string;
  onRestart: () => void;
}) {
  const percent = total ? Math.round((score / total) * 100) : 0;
  return (
    <motion.div
      animate={{ opacity: 1, scale: 1 }}
      initial={{ opacity: 0, scale: 0.96 }}
      transition={{ type: "spring", stiffness: 260, damping: 24 }}
    >
      <Panel className="brand-glow mx-auto flex max-w-xl flex-col items-center py-12 text-center">
        <span className="font-jp text-muted-foreground text-xs" lang="ja">
          結果 / ผลการฝึก
        </span>
        <h2 className="mt-2 font-semibold text-2xl">{title}</h2>
        <div className="mt-6 flex items-baseline gap-2">
          <Count className="font-semibold text-7xl tracking-tight" value={score} />
          <span className="text-2xl text-muted-foreground">/ {total}</span>
        </div>
        <p className="mt-3 text-muted-foreground">
          ตอบถูก {percent}% · {message}
        </p>
        <SmoothButton
          className="mt-6"
          color="accent"
          onClick={onRestart}
          shape="pill"
          variant="candy"
        >
          ฝึกอีกครั้ง <RotateCcw />
        </SmoothButton>
      </Panel>
    </motion.div>
  );
}
