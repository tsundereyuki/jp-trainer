"use client";

import { motion } from "motion/react";
import { Check, Play, Square, Volume2 } from "lucide-react";
import SmoothButton from "@/components/smoothui/smooth-button";
import { Chip, LevelTabs, PageHeader, SupportNote } from "@/components/kotoba/ui";
import { cn } from "@/lib/utils";
import { useTrainer } from "../context";
import { ListenButton } from "../lesson-dialog";

export default function ConversationsSection() {
  const { level, levelLessons, changeLevel, speak, speaking, complete, progress } =
    useTrainer();
  const dialogues = levelLessons.filter((l) => l.category === "conversation");

  return (
    <>
      <PageHeader
        description="บทสนทนาสั้น ๆ ในชีวิตประจำวัน พร้อมคำแปลไทยและเสียงสังเคราะห์ภาษาญี่ปุ่น"
        eyebrow="การฟังและการสนทนา"
        title="ฝึกฟังและสนทนา"
      />
      <LevelTabs className="mb-6" level={level} onChange={changeLevel} />

      {dialogues.map((l) => (
        <section className="surface mb-4 overflow-hidden" key={l.id}>
          <div className="flex flex-wrap items-center justify-between gap-4 border-border border-b p-6">
            <div>
              <Chip tone="brand">{level} · บทสนทนา</Chip>
              <h2 className="mt-3 font-jp font-semibold text-3xl" lang="ja">
                {l.japanese}
              </h2>
              <p className="text-muted-foreground">{l.meaning}</p>
            </div>
            <SmoothButton
              color="accent"
              onClick={() => speak(l.lines!.map((x) => x.japanese).join("。"))}
              shape="pill"
              variant={speaking ? "soft" : "candy"}
            >
              {speaking ? <Square fill="currentColor" /> : <Play fill="currentColor" />}
              {speaking ? "หยุดเสียง" : "ฟังทั้งบท"}
            </SmoothButton>
          </div>

          <div className="flex flex-col gap-4 p-6">
            {l.lines?.map((line, i) => {
              const other = i % 2 === 1;
              return (
                <motion.div
                  className={cn("flex items-end gap-3", other && "flex-row-reverse")}
                  initial={{ opacity: 0, y: 10 }}
                  key={i}
                  transition={{ delay: i * 0.08, duration: 0.35 }}
                  viewport={{ once: true }}
                  whileInView={{ opacity: 1, y: 0 }}
                >
                  <span
                    className={cn(
                      "grid size-9 shrink-0 place-items-center rounded-full font-semibold text-xs",
                      other
                        ? "bg-blue/15 text-blue-ink"
                        : "bg-brand/15 text-brand-ink",
                    )}
                  >
                    {line.speaker}
                  </span>
                  <div
                    className={cn(
                      "group relative max-w-[min(32rem,85%)] rounded-2xl px-4 py-3",
                      other
                        ? "rounded-br-md bg-foreground/[0.06]"
                        : "rounded-bl-md bg-brand/10 ring-1 ring-brand/15",
                    )}
                  >
                    <p className="font-jp text-[17px]" lang="ja">
                      {line.japanese}
                    </p>
                    <span className="text-muted-foreground text-sm">{line.thai}</span>
                  </div>
                  <ListenButton
                    label={`ฟังประโยคที่ ${i + 1}`}
                    onClick={() => speak(line.japanese)}
                  />
                </motion.div>
              );
            })}
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 border-border border-t bg-foreground/[0.02] px-6 py-4">
            <p className="flex items-center gap-2 text-muted-foreground text-sm">
              <Volume2 className="size-4" />
              เสียง TTS ของอุปกรณ์ · ความเร็ว 0.85×
            </p>
            <SmoothButton onClick={() => complete(l)} variant="soft">
              <Check />
              {progress.completed.includes(l.id)
                ? "ฝึกบทนี้อีกครั้งแล้ว"
                : "ฝึกบทนี้แล้ว"}
            </SmoothButton>
          </div>
        </section>
      ))}
      <SupportNote>
        คุณภาพและการใช้งานออฟไลน์ของเสียงขึ้นอยู่กับเสียงภาษาญี่ปุ่นที่ติดตั้งบนอุปกรณ์
        ไม่ใช่ไฟล์เสียงจากหนังสือ
      </SupportNote>
    </>
  );
}
