"use client";

import Link from "next/link";
import { motion } from "motion/react";
import {
  ArrowUpRight,
  BookOpen,
  CheckCircle2,
  Flame,
  Layers,
  Library,
  RotateCcw,
  ShieldCheck,
  TrendingUp,
} from "lucide-react";
import { ContributionGraph } from "@/components/smoothui/contribution-graph";
import {
  Chip,
  Count,
  PageHeader,
  Panel,
  PanelTitle,
  StatTile,
  SupportNote,
} from "@/components/kotoba/ui";
import {
  categoryNames,
  contentStats,
  lessons,
  levels,
  type Category,
} from "@/lib/content";
import { localDate, streak } from "@/lib/progress";
import { cn } from "@/lib/utils";
import { useTrainer } from "../context";

export default function StatisticsSection() {
  const { progress } = useTrainer();
  const catalog = contentStats();
  const maxLevel = Math.max(...Object.values(catalog.byLevel));

  const byDate = new Map<string, number>();
  for (const a of progress.activity) byDate.set(a.date, (byDate.get(a.date) ?? 0) + 1);
  const goal = progress.goal;
  const graphData = [...byDate].map(([date, count]) => ({
    date,
    count,
    level: Math.min(4, Math.max(1, Math.ceil((count / goal) * 4))),
  }));
  const week = Array.from({ length: 7 }, (_, i) => {
    const date = new Date();
    date.setDate(date.getDate() - 6 + i);
    return { date, count: byDate.get(localDate(date)) ?? 0 };
  });
  const weekMax = Math.max(goal, ...week.map((d) => d.count));

  const personal = [
    { label: "บทเรียนที่เรียนแล้ว", value: progress.completed.length, icon: <BookOpen /> },
    {
      label: "ครั้งที่ทบทวน",
      value: progress.activity.filter((a) => a.kind === "review").length,
      icon: <RotateCcw />,
    },
    { label: "วันที่เรียนต่อเนื่อง", value: streak(progress.activity), icon: <Flame /> },
    {
      label: "คำตอบที่ถูกต้อง",
      value: progress.activity.filter((a) => a.kind === "quiz" && a.correct).length,
      icon: <CheckCircle2 />,
    },
  ];

  return (
    <>
      <PageHeader
        actions={
          <Link
            className="inline-flex items-center gap-1 text-brand-ink text-sm hover:underline"
            href="/api/v1/stats"
            target="_blank"
          >
            ดู JSON <ArrowUpRight className="size-4" />
          </Link>
        }
        description="ภาพรวมคลังเนื้อหาและสถิติส่วนตัวในพื้นที่ฝึกของฉัน"
        eyebrow="สรุปการเรียน"
        title="สถิติการเรียน"
      />

      <Panel className="mb-4">
        <PanelTitle
          action={
            <Chip>
              <ShieldCheck className="size-3.5" /> ในเครื่องนี้ / บัญชี
            </Chip>
          }
          description="ไม่มีการเผยแพร่ความก้าวหน้าของคุณต่อสาธารณะ"
          title="ความก้าวหน้าของคุณ"
        />
        <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
          {personal.map((s) => (
            <div
              className="flex flex-col gap-2 rounded-2xl bg-foreground/[0.03] p-4 ring-1 ring-foreground/[0.06]"
              key={s.label}
            >
              <span className="text-brand-ink [&_svg]:size-4">{s.icon}</span>
              <Count className="font-semibold text-3xl tracking-tight" value={s.value} />
              <span className="text-muted-foreground text-sm">{s.label}</span>
            </div>
          ))}
        </div>

        <div className="mt-6 grid gap-6 lg:grid-cols-[minmax(0,1fr)_280px]">
          <div className="min-w-0">
            <h3 className="mb-3 font-medium text-sm">กิจกรรมตลอดปี</h3>
            <div className="overflow-x-auto pb-2">
              <ContributionGraph className="min-w-[640px]" data={graphData} showLegend />
            </div>
          </div>
          <div>
            <h3 className="mb-3 font-medium text-sm">7 วันล่าสุด</h3>
            <div className="flex h-40 items-end gap-2" role="list">
              {week.map((d, i) => {
                const isToday = i === 6;
                return (
                  <div
                    aria-label={`${d.date.toLocaleDateString("th-TH", { weekday: "long" })} ${d.count} กิจกรรม`}
                    className="flex flex-1 flex-col items-center gap-1.5"
                    key={i}
                    role="listitem"
                  >
                    <span className="text-muted-foreground text-xs">{d.count}</span>
                    <div className="relative h-28 w-full overflow-hidden rounded-lg bg-foreground/[0.05]">
                      <motion.span
                        animate={{ scaleY: d.count ? Math.max(0.06, d.count / weekMax) : 0 }}
                        className={cn(
                          "absolute inset-0 origin-bottom rounded-lg",
                          isToday ? "bg-brand" : "bg-foreground/25",
                        )}
                        initial={{ scaleY: 0 }}
                        transition={{ delay: i * 0.04, type: "spring", stiffness: 200, damping: 24 }}
                      />
                    </div>
                    <span
                      className={cn(
                        "text-xs",
                        isToday ? "font-medium text-foreground" : "text-muted-foreground",
                      )}
                    >
                      {d.date.toLocaleDateString("th-TH", { weekday: "short" })}
                    </span>
                  </div>
                );
              })}
            </div>
            <p className="mt-2 text-muted-foreground text-xs">
              เป้าหมาย {goal} กิจกรรม / วัน
            </p>
          </div>
        </div>
      </Panel>

      <div className="mb-4 grid grid-cols-2 gap-3 lg:grid-cols-4">
        <StatTile icon={<BookOpen />} label="บทเรียนเริ่มต้น" value={lessons.length} />
        <StatTile icon={<TrendingUp />} label="ระดับ N5–N1" value={levels.length} />
        <StatTile icon={<Layers />} label="ประเภทการเรียน" value={4} />
        <StatTile icon={<Library />} label="ISBN ที่อ้างอิง" value={catalog.books} />
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        <Panel>
          <PanelTitle description="จำนวนบทเรียนที่พร้อมให้เรียน" title="เนื้อหาในแต่ละระดับ" />
          <LevelBars byLevel={catalog.byLevel} max={maxLevel} />
        </Panel>
        <Panel>
          <PanelTitle description="สัดส่วนเนื้อหาในคลัง" title="เนื้อหาแต่ละประเภท" />
          <div className="flex flex-col divide-y divide-border">
            {(Object.keys(categoryNames) as Category[]).map((c) => (
              <div className="flex items-center justify-between py-3" key={c}>
                <span>{categoryNames[c]}</span>
                <strong className="font-semibold">
                  {catalog.byCategory[c]}{" "}
                  <small className="font-normal text-muted-foreground">บท</small>
                </strong>
              </div>
            ))}
          </div>
        </Panel>
      </div>
      <SupportNote>
        เนื้อหาเป็นชุดเริ่มต้น ยังไม่ครอบคลุมหลักสูตร JLPT ทั้งหมด
        การจัดระดับเป็นแนวทางของโครงการ ไม่ใช่รายการทางการ
      </SupportNote>
    </>
  );
}

export function LevelBars({
  byLevel,
  max,
}: {
  byLevel: Record<string, number>;
  max: number;
}) {
  return (
    <div className="flex flex-col gap-3">
      {levels.map((l, i) => (
        <div className="grid grid-cols-[2.5rem_1fr_3.5rem] items-center gap-3" key={l}>
          <span className="font-medium text-muted-foreground text-sm">{l}</span>
          <div aria-hidden="true" className="h-2.5 overflow-hidden rounded-full bg-foreground/[0.06]">
            <motion.span
              className="block h-full origin-left rounded-full bg-gradient-to-r from-brand-secondary to-brand-light"
              initial={{ scaleX: 0 }}
              transition={{ delay: i * 0.06, duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
              viewport={{ once: true }}
              whileInView={{ scaleX: byLevel[l] / max }}
            />
          </div>
          <strong className="text-right font-semibold text-sm">
            {byLevel[l]} <small className="font-normal text-muted-foreground">บท</small>
          </strong>
        </div>
      ))}
    </div>
  );
}
