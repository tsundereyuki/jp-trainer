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
        <Dialog.Backdrop className="fixed inset-0 z-50 bg-overlay" />
        <Dialog.Viewport className="fixed inset-0 z-50 grid place-items-center overflow-y-auto p-4">
          <Dialog.Popup
            aria-label="บทเรียนภาษาญี่ปุ่น"
            className="relative w-full max-w-xl overflow-hidden rounded-2xl border bg-card"
            from="bottom"
          >
            <div className="flex items-center justify-between py-3 pr-3 pl-6">
              <Dialog.Title className="type-caption text-muted-foreground">
                {l ? `${l.level} · ${categoryNames[l.category]}` : ""}
              </Dialog.Title>
              <Dialog.Close
                aria-label="ปิดบทเรียน"
                className="icon-button"
              >
                <X className="size-[18px]" />
              </Dialog.Close>
            </div>
      {l && (
        <div className="flex flex-col">
          <div className="border-b px-6 pt-2 pb-6 text-center">
            <div className="relative">
              {l.reading && !furigana && (
                <p className="font-jp text-primary text-sm" lang="ja">
                  {l.reading}
                </p>
              )}
              <h2
                className="mt-1 font-jp font-semibold text-5xl leading-tight sm:text-6xl"
                lang="ja"
              >
                <JapaneseWord furigana={furigana} reading={l.reading} text={l.japanese} />
              </h2>
              <h3 className="mt-3 type-section">
                {l.meaning}
              </h3>
              <SmoothButton
                className="mt-4"
                color="accent"
                onClick={() => speak(l.japanese.replaceAll("〜", ""))}
                size="sm"
                variant="soft"
              >
                <Volume2 />
                {speaking ? "หยุดเสียง" : "ฟังการออกเสียง"}
              </SmoothButton>
            </div>
          </div>

          <div className="flex flex-col gap-4 p-6">
            {l.explanation && (
              <p className="inset-block p-4 text-foreground text-sm leading-relaxed">
                {l.explanation}
              </p>
            )}
            {l.lines ? (
              <div className="flex flex-col gap-2">
                {l.lines.map((line, i) => (
                  <div
                    className="flex items-start gap-3 inset-block p-3"
                    key={i}
                  >
                    <span className="type-caption grid size-8 shrink-0 place-items-center rounded-full bg-accent text-accent-foreground">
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
              <div className="relative inset-block p-4 pr-14">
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
                variant="solid"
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
        "icon-button",
        className,
      )}
      onClick={onClick}
      type="button"
    >
      <Volume2 className="size-[18px]" />
    </button>
  );
}
