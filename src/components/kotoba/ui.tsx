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
        "grid size-9 shrink-0 place-items-center rounded-md bg-primary font-jp font-semibold text-lg text-primary-foreground",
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
      className={cn("flex min-h-11 min-w-0 items-center gap-2.5 rounded-md", className)}
      href={href}
    >
      <BrandMark />
      <span className="flex min-w-0 flex-col">
        <span className="type-card">
          kotoba<span className="text-primary">.</span>
        </span>
        <span className="type-caption truncate font-normal text-muted-foreground max-sm:hidden">
          {caption}
        </span>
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
    <p className={cn("type-caption text-muted-foreground", className)}>{children}</p>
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
    <header className="mb-6 flex flex-wrap items-end justify-between gap-4">
      <div className="min-w-0 max-w-2xl">
        <Eyebrow>{eyebrow}</Eyebrow>
        <h1 className="type-title mt-1">
          {title}
        </h1>
        {description && (
          <p className="mt-1 text-muted-foreground">{description}</p>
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
  return <section className={cn("surface p-5", className)} {...props} />;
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
    <div className="mb-4 flex flex-wrap items-start justify-between gap-4">
      <div>
        <h2 className="type-card">{title}</h2>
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
        "type-caption inline-flex min-h-6 items-center gap-1.5 rounded-sm px-2",
        tone === "brand"
          ? "bg-accent text-accent-foreground"
          : "bg-secondary text-secondary-foreground",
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
      <TabsList aria-label="ระดับ JLPT">
        {levels.map((l) => (
          <TabsTab key={l} value={l}>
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
    <div className={cn("surface flex flex-col gap-2 p-5", className)}>
      <div className="flex items-center justify-between text-muted-foreground text-sm">
        <span>{label}</span>
        {icon && <span className="[&_svg]:size-4">{icon}</span>}
      </div>
      <div className="flex items-baseline gap-1.5">
        {value === null ? (
          <span className="type-title">—</span>
        ) : (
          <Count className="type-title" value={value} />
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
        "mt-12 flex flex-wrap items-center justify-between gap-3 border-t pt-4 text-muted-foreground text-xs",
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
