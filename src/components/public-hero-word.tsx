"use client";

import { motion, useReducedMotion } from "motion/react";
import { Tilt, TiltContent } from "@/components/animate";

/** The landing visual: a real kanji from the catalog on a tilting card. */
export function HeroWord({
  word,
  reading,
  meaning,
  level,
}: {
  word: string;
  reading: string;
  meaning: string;
  level: string;
}) {
  const reduce = useReducedMotion();

  return (
    <motion.div
      animate={{ opacity: 1, y: 0 }}
      aria-label="ตัวอย่างคันจิจากคลังบทเรียน"
      className="relative mx-auto w-full max-w-sm"
      initial={{ opacity: 0, y: 16 }}
      role="figure"
      transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
    >
      <Tilt maxTilt={reduce ? 0 : 10} perspective={900} transition={{ stiffness: 200, damping: 20 }}>
      <TiltContent
        className="surface brand-glow relative flex aspect-[4/5] flex-col items-center justify-center gap-2 overflow-hidden p-8 text-center"
        style={{ transformStyle: "preserve-3d" }}
      >
        <div aria-hidden="true" className="grid-fade pointer-events-none absolute inset-0" />
        <span className="absolute top-5 left-5 text-muted-foreground text-xs">
          จากคลังบทเรียน · {level}
        </span>
        <span
          className="font-jp font-bold text-[150px] leading-none tracking-tight drop-shadow-[0_20px_40px_rgb(0_0_0/0.5)]"
          lang="ja"
          style={{ transform: "translateZ(60px)" }}
        >
          {word}
        </span>
        <span className="font-jp text-brand-ink text-lg" lang="ja" style={{ transform: "translateZ(30px)" }}>
          {reading}
        </span>
        <strong className="font-semibold text-xl" style={{ transform: "translateZ(30px)" }}>
          {meaning}
        </strong>
      </TiltContent>
      </Tilt>
      <motion.span
        animate={{ y: [0, -6, 0] }}
        className="-left-4 absolute top-16 rounded-xl bg-popover px-3 py-2 font-jp text-sm shadow-xl ring-1 ring-foreground/10"
        lang="ja"
        transition={{ duration: 4, repeat: reduce ? 0 : Infinity, ease: "easeInOut" }}
      >
        日本語を学びます。
      </motion.span>
      <motion.span
        animate={{ y: [0, 6, 0] }}
        className="-right-3 absolute bottom-20 rounded-xl bg-popover px-3 py-2 text-sm shadow-xl ring-1 ring-foreground/10"
        transition={{ duration: 5, repeat: reduce ? 0 : Infinity, ease: "easeInOut" }}
      >
        เรียนภาษาญี่ปุ่น
      </motion.span>
    </motion.div>
  );
}
