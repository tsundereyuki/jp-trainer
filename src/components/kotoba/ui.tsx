"use client";

import Link from "next/link";
import type { ComponentProps, ReactNode } from "react";
import { cn } from "@/lib/utils";
import { levels, type Level } from "@/lib/content";
import {
  TabsList,
  TabsRoot,
  TabsTab,
  Count,
} from "@/components/animate";

export function BrandMark({ className }: { className?: string }) {
  return (
    <span
      aria-hidden="true"
      className={cn(
        "relative grid size-9 shrink-0 place-items-center overflow-hidden rounded-[11px] bg-gradient-to-br from-brand-light to-brand-secondary font-jp font-bold text-[17px] text-on-brand shadow-[inset_0_1px_0_rgb(255_255_255/0.45),0_6px_16px_-6px_var(--brand)]",
        className,
      )}
      lang="ja"
    >
      言
    </span>
  );
}

export function Brand({
  href = "/",
  caption = "ญี่ปุ่น ทีละนิด ทุกวัน",
  className,
  label = "Kotoba",
}: {
  href?: string;
  caption?: string;
  className?: string;
  label?: string;
}) {
  return (
    <Link
      aria-label={label}
      className={cn("group flex items-center gap-3 rounded-xl", className)}
      href={href}
    >
      <BrandMark className="transition-transform duration-300 ease-out-soft group-hover:-rotate-6" />
      <span className="flex flex-col leading-tight">
        <span className="font-semibold text-[17px] tracking-tight">
          kotoba<span className="text-brand">.</span>
        </span>
        <span className="text-muted-foreground text-xs">{caption}</span>
      </span>
    </Link>
  );
}

export function Eyebrow({
  children,
  className,
}: {
  children: ReactNode;
  className?: string;
}) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-2 font-medium text-brand-ink text-xs",
        className,
      )}
    >
      <span className="size-1.5 rounded-full bg-brand shadow-[0_0_10px_var(--brand)]" />
      {children}
    </span>
  );
}

export function PageHeader({
  eyebrow,
  title,
  description,
  actions,
}: {
  eyebrow: string;
  title: string;
  description?: string;
  actions?: ReactNode;
}) {
  return (
    <header className="mb-8 flex flex-wrap items-end justify-between gap-4">
      <div className="min-w-0 max-w-2xl">
        <Eyebrow>{eyebrow}</Eyebrow>
        <h1 className="mt-2 font-semibold text-3xl tracking-tight sm:text-[34px]">
          {title}
        </h1>
        {description && (
          <p className="mt-2 text-muted-foreground">{description}</p>
        )}
      </div>
      {actions}
    </header>
  );
}

export function Panel({
  className,
  ...props
}: ComponentProps<"section">) {
  return <section className={cn("surface p-6", className)} {...props} />;
}

export function PanelTitle({
  title,
  description,
  action,
}: {
  title: string;
  description?: string;
  action?: ReactNode;
}) {
  return (
    <div className="mb-5 flex items-start justify-between gap-4">
      <div>
        <h2 className="font-semibold text-lg tracking-tight">{title}</h2>
        {description && (
          <p className="mt-0.5 text-muted-foreground text-sm">{description}</p>
        )}
      </div>
      {action}
    </div>
  );
}

export function Chip({
  children,
  className,
  tone = "neutral",
}: {
  children: ReactNode;
  className?: string;
  tone?: "neutral" | "brand";
}) {
  return (
    <span
      className={cn(
        "inline-flex h-7 items-center gap-1.5 rounded-full px-3 font-medium text-xs",
        tone === "brand"
          ? "bg-brand/12 text-brand-ink ring-1 ring-brand/25"
          : "bg-foreground/[0.06] text-secondary-foreground ring-1 ring-foreground/10",
        className,
      )}
    >
      {children}
    </span>
  );
}

export function LevelTabs({
  level,
  onChange,
  className,
}: {
  level: Level;
  onChange: (level: Level) => void;
  className?: string;
}) {
  return (
    <TabsRoot
      className={cn("w-fit", className)}
      onValueChange={(value) => onChange(value as Level)}
      value={level}
    >
      <TabsList aria-label="ระดับ JLPT" variant="pill">
        {levels.map((l) => (
          <TabsTab className="px-4 font-medium" key={l} value={l}>
            {l}
          </TabsTab>
        ))}
      </TabsList>
    </TabsRoot>
  );
}

export { Count };

export function StatTile({
  label,
  value,
  unit,
  icon,
  className,
}: {
  label: string;
  value: number | null;
  unit?: string;
  icon?: ReactNode;
  className?: string;
}) {
  return (
    <div className={cn("surface flex flex-col gap-3 p-5", className)}>
      <div className="flex items-center justify-between text-muted-foreground text-sm">
        <span>{label}</span>
        {icon && <span className="text-brand-ink [&_svg]:size-4">{icon}</span>}
      </div>
      <div className="flex items-baseline gap-1.5">
        {value === null ? (
          <span className="font-semibold text-3xl">—</span>
        ) : (
          <Count className="font-semibold text-3xl tracking-tight" value={value} />
        )}
        {unit && <span className="text-muted-foreground text-sm">{unit}</span>}
      </div>
    </div>
  );
}

export function SupportNote({
  children,
  className,
}: {
  children: ReactNode;
  className?: string;
}) {
  return (
    <p className={cn("mt-4 text-muted-foreground text-xs leading-relaxed", className)}>
      {children}
    </p>
  );
}

export function SiteFooter({ className }: { className?: string }) {
  return (
    <footer
      className={cn(
        "mt-16 flex flex-wrap items-center justify-between gap-3 border-border border-t pt-6 text-muted-foreground text-xs",
        className,
      )}
    >
      <span>
        <span className="font-semibold text-foreground">kotoba.</span>{" "}
        สมุดฝึกภาษาญี่ปุ่น · เรียนได้ทุกคน · โค้ดเปิดเผย
      </span>
      <span lang="ja" className="font-jp">
        少しずつ、毎日。
      </span>
      <Link className="hover:text-foreground" href="/-/api">
        Developer API →
      </Link>
    </footer>
  );
}

/** Shows furigana over a word that contains kanji, when furigana is on. */
export function JapaneseWord({
  text,
  reading,
  furigana,
}: {
  text: string;
  reading: string;
  furigana: boolean;
}) {
  if (!furigana || !reading || !/\p{Script=Han}/u.test(text)) return <>{text}</>;
  return (
    <ruby className="furigana-word">
      {text}
      <rt>{reading}</rt>
    </ruby>
  );
}

/** Example sentence with furigana over the lesson word only. */
export function ExampleSentence({
  sentence,
  target,
  reading,
  furigana,
}: {
  sentence: string;
  target: string;
  reading: string;
  furigana: boolean;
}) {
  if (!furigana || !target || !sentence.includes(target)) return <>{sentence}</>;
  return (
    <>
      {sentence.split(target).flatMap((part, index, parts) => [
        part,
        ...(index < parts.length - 1
          ? [
              <JapaneseWord
                furigana
                key={`${target}-${index}`}
                reading={reading}
                text={target}
              />,
            ]
          : []),
      ])}
    </>
  );
}
