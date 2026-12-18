"use client";

import { useEffect, useState } from "react";
import { Bookmark, Check, Volume2, X } from "lucide-react";
import { Dialog } from "@/components/animate";
import { ExampleSentence, JapaneseWord } from "@/components/kotoba/ui";
import SmoothButton from "@/components/smoothui/smooth-button";
import { categoryNames, type Lesson } from "@/lib/content";
import { cn } from "@/lib/utils";
import { useTrainer } from "./context";

export default function LessonDialog({
  lesson,
  onClose,
}: {
  lesson: Lesson | null;
  onClose: () => void;
}) {
  const { progress, save, complete, speak, speaking, furigana } = useTrainer();
  // Keep the last lesson rendered while the exit animation plays.
  const [shown, setShown] = useState<Lesson | null>(lesson);
  useEffect(() => {
    if (lesson) setShown(lesson);
  }, [lesson]);
  const l = lesson ?? shown;
  const saved = l ? progress.saved.includes(l.id) : false;

  return (
    <Dialog.Root
      onOpenChange={(open) => {
        if (!open) onClose();
      }}
      open={lesson !== null}
    >
      <Dialog.Portal>
        <Dialog.Backdrop className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm" />
        <Dialog.Viewport className="fixed inset-0 z-50 grid place-items-center overflow-y-auto p-4">
          <Dialog.Popup
            aria-label="บทเรียนภาษาญี่ปุ่น"
            className="relative w-full max-w-xl overflow-hidden rounded-3xl border border-foreground/10 bg-card shadow-2xl shadow-black/50 outline-none"
            from="bottom"
          >
            <div className="flex items-center justify-between px-6 pt-5">
              <Dialog.Title className="font-medium text-muted-foreground text-xs">
                {l ? `${l.level} · ${categoryNames[l.category]}` : ""}
              </Dialog.Title>
              <Dialog.Close
                aria-label="ปิดบทเรียน"
                className="grid size-9 place-items-center rounded-full text-muted-foreground transition-colors hover:bg-foreground/[0.06] hover:text-foreground"
              >
                <X className="size-[18px]" />
              </Dialog.Close>
            </div>
      {l && (
        <div className="flex flex-col">
          <div className="relative overflow-hidden border-border border-b px-6 pt-4 pb-8 text-center sm:px-10">
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 bg-[radial-gradient(60%_80%_at_50%_0%,color-mix(in_oklab,var(--brand)_18%,transparent),transparent_70%)]"
            />
            <div className="relative">
              {l.reading && !furigana && (
                <p className="font-jp text-brand-ink text-sm" lang="ja">
                  {l.reading}
                </p>
              )}
              <h2
                className="mt-1 font-jp font-semibold text-5xl leading-tight tracking-tight sm:text-6xl"
                lang="ja"
              >
                <JapaneseWord furigana={furigana} reading={l.reading} text={l.japanese} />
              </h2>
              <h3 className="mt-3 font-medium text-lg text-secondary-foreground">
                {l.meaning}
              </h3>
              <SmoothButton
                className="mt-4"
                color="accent"
                onClick={() => speak(l.japanese.replaceAll("〜", ""))}
                shape="pill"
                size="sm"
                variant="soft"
              >
                <Volume2 />
                {speaking ? "หยุดเสียง" : "ฟังการออกเสียง"}
              </SmoothButton>
            </div>
          </div>

          <div className="flex flex-col gap-4 px-6 py-6 sm:px-8">
            {l.explanation && (
              <p className="rounded-2xl bg-foreground/[0.04] p-4 text-secondary-foreground text-sm leading-relaxed ring-1 ring-foreground/[0.06]">
                {l.explanation}
              </p>
            )}
            {l.lines ? (
              <div className="flex flex-col gap-2">
                {l.lines.map((line, i) => (
                  <div
                    className="flex items-start gap-3 rounded-2xl bg-foreground/[0.03] p-3"
                    key={i}
                  >
                    <span className="grid size-8 shrink-0 place-items-center rounded-full bg-brand/15 font-semibold text-brand-ink text-xs">
                      {line.speaker}
                    </span>
                    <p className="flex-1 font-jp" lang="ja">
                      {line.japanese}
                      <small className="mt-0.5 block font-sans text-muted-foreground text-sm">
                        {line.thai}
                      </small>
                    </p>
                    <ListenButton
                      label={`ฟังประโยคที่ ${i + 1}`}
                      onClick={() => speak(line.japanese)}
                    />
                  </div>
                ))}
              </div>
            ) : (
              <div className="relative rounded-2xl bg-foreground/[0.04] p-4 pr-14 ring-1 ring-foreground/[0.06]">
                <span className="text-muted-foreground text-xs">
                  ลองใช้ในประโยค
                </span>
                <p className="mt-1 font-jp text-lg" lang="ja">
                  <ExampleSentence
                    furigana={furigana}
                    reading={l.reading}
                    sentence={l.example}
                    target={l.japanese}
                  />
                </p>
                <span className="text-muted-foreground text-sm">
                  {l.translation}
                </span>
                <ListenButton
                  className="absolute top-3 right-3"
                  label="ฟังประโยคตัวอย่าง"
                  onClick={() => speak(l.example)}
                />
              </div>
            )}

            <div className="mt-2 flex flex-col-reverse gap-2 sm:flex-row sm:justify-between">
              <SmoothButton
                aria-pressed={saved}
                color={saved ? "accent" : undefined}
                onClick={() => save(l.id)}
                variant="soft"
              >
                <Bookmark fill={saved ? "currentColor" : "none"} />
                {saved ? "บันทึกไว้แล้ว" : "บันทึกไว้ทบทวน"}
              </SmoothButton>
              <SmoothButton
                color="accent"
                onClick={() => complete(l)}
                variant="candy"
              >
                <Check />
                เรียนบทนี้แล้ว
              </SmoothButton>
            </div>
            <p className="text-center text-muted-foreground text-xs">
              เนื้อหาต้นฉบับของโครงการ · เสียงสังเคราะห์จากอุปกรณ์
            </p>
          </div>
        </div>
      )}
          </Dialog.Popup>
        </Dialog.Viewport>
      </Dialog.Portal>
    </Dialog.Root>
  );
}

export function ListenButton({
  label,
  onClick,
  className,
}: {
  label: string;
  onClick: () => void;
  className?: string;
}) {
  return (
    <button
      aria-label={label}
      className={cn(
        "grid size-9 shrink-0 place-items-center rounded-full text-muted-foreground transition-colors hover:bg-brand/10 hover:text-brand-ink",
        className,
      )}
      onClick={onClick}
      type="button"
    >
      <Volume2 className="size-[18px]" />
    </button>
  );
}
