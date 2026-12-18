import Link from "next/link";
import { ArrowRight, BookOpen, Cloud, Layers, Library, TrendingUp, UserRound } from "lucide-react";
import { AccountControls } from "./account-session";
import SmoothButton from "@/components/smoothui/smooth-button";
import { GlowingBadge } from "@/components/unlumen-ui/glowing-badge";
import { ShimmeringText } from "@/components/animate";
import {
  Brand,
  Panel,
  PanelTitle,
  SiteFooter,
  StatTile,
  SupportNote,
} from "@/components/kotoba/ui";
import { LevelBars } from "@/components/trainer/sections/statistics";
import { HeroWord } from "@/components/public-hero-word";
import {
  categoryNames,
  contentStats,
  lessons,
  levels,
  type Category,
} from "@/lib/content";

const categoryGlyph: Record<Category, string> = {
  vocabulary: "ことば",
  grammar: "文法",
  kanji: "漢字",
  conversation: "会話",
};

export default function PublicStatistics() {
  const catalog = contentStats();
  const word = lessons.find((lesson) => lesson.id === "N5-k2")!;
  const maxLevel = Math.max(...Object.values(catalog.byLevel));

  return (
    <div className="relative min-h-dvh overflow-x-clip">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 h-[720px] bg-[radial-gradient(60%_60%_at_70%_0%,color-mix(in_oklab,var(--brand)_16%,transparent),transparent_70%)]"
      />
      <div aria-hidden="true" className="grid-fade pointer-events-none absolute inset-x-0 top-0 h-[720px]" />

      <header className="sticky top-0 z-20 border-transparent border-b bg-background/60 backdrop-blur-xl">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-4 px-4 sm:px-8">
          <Brand caption="เรียนญี่ปุ่น ทีละนิด ทุกวัน" label="Kotoba หน้าแรก" />
          <div className="flex items-center gap-2">
            <Link
              className="hidden rounded-lg px-3 py-2 text-muted-foreground text-sm transition-colors hover:bg-foreground/[0.06] hover:text-foreground sm:inline-flex"
              href="/about"
            >
              เกี่ยวกับ
            </Link>
            <AccountControls compact />
            <SmoothButton asChild color="accent" shape="pill" size="sm" variant="soft">
              <Link href="/-/learn">
                เริ่มเรียน <ArrowRight />
              </Link>
            </SmoothButton>
          </div>
        </div>
      </header>

      <main className="relative mx-auto max-w-6xl px-4 sm:px-8" id="main">
        <section className="grid items-center gap-12 py-16 md:grid-cols-[1.15fr_0.85fr] md:py-24">
          <div>
            <GlowingBadge dot pulse variant="default">
              <span lang="ja">ことば</span> · เรียนภาษาญี่ปุ่น
            </GlowingBadge>
            <h1 className="mt-6 font-semibold text-5xl leading-[1.1] tracking-tight sm:text-6xl">
              เรียนญี่ปุ่น
              <br />
              <span className="bg-gradient-to-r from-brand-lighter via-brand to-brand-secondary bg-clip-text text-transparent">
                ในจังหวะของคุณ
              </span>
            </h1>
            <p className="mt-5 max-w-md text-lg text-muted-foreground">
              คำศัพท์ ไวยากรณ์ คันจิ และบทสนทนา ทุกคนเรียนได้ทั้งแบบผู้เยี่ยมชมและบัญชีส่วนตัว
            </p>
            <div className="mt-8 flex flex-wrap items-center gap-3">
              <SmoothButton asChild color="accent" shape="pill" size="lg" variant="candy">
                <Link href="/-/learn">
                  เริ่มเรียนเลย <ArrowRight />
                </Link>
              </SmoothButton>
              <SmoothButton asChild shape="pill" size="lg" variant="ghost">
                <Link href="/-/library">ดูคลังบทเรียน</Link>
              </SmoothButton>
            </div>
            <ShimmeringText
              className="mt-6 text-sm"
              color="var(--muted-foreground)"
              shimmeringColor="var(--foreground)"
              text="เรียนได้โดยไม่ต้องสมัคร · ข้อมูลบัญชีเป็นส่วนตัว"
            />
          </div>
          <HeroWord
            level={word.level}
            meaning={word.meaning}
            reading={word.reading}
            word={word.japanese}
          />
        </section>

        <section aria-labelledby="catalog-title">
          <div className="mb-6">
            <h2 className="font-semibold text-2xl tracking-tight" id="catalog-title">
              ภาพรวมคลังบทเรียน
            </h2>
            <p className="mt-1 text-muted-foreground">
              ข้อมูลเนื้อหาที่พร้อมให้ทุกคนเรียน · ไม่แสดงความก้าวหน้าส่วนบุคคล
            </p>
          </div>
          <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
            <StatTile icon={<BookOpen />} label="บทเรียนในคลัง" unit="บท" value={catalog.total} />
            <StatTile icon={<TrendingUp />} label="ระดับ N5–N1" unit="ระดับ" value={levels.length} />
            <StatTile
              icon={<Layers />}
              label="ประเภทการเรียน"
              unit="ประเภท"
              value={Object.keys(categoryNames).length}
            />
            <StatTile icon={<Library />} label="หนังสืออ้างอิง" unit="เล่ม" value={catalog.books} />
          </div>
        </section>

        <div className="mt-4 grid gap-4 lg:grid-cols-[1.1fr_0.9fr]">
          <Panel>
            <PanelTitle description="จำนวนบทเรียนต้นฉบับของโครงการ" title="เนื้อหาในแต่ละระดับ" />
            <LevelBars byLevel={catalog.byLevel} max={maxLevel} />
            <SupportNote>ชุดเริ่มต้น ยังไม่ครอบคลุมหลักสูตร JLPT ทั้งหมด</SupportNote>
          </Panel>
          <Panel>
            <PanelTitle
              description="เนื้อหาและแบบฝึกหัดชุดเดียวกันสำหรับทุกคน"
              title="เลือกวิธีเก็บความก้าวหน้า"
            />
            <div className="flex flex-col gap-3">
              <ModeCard
                cta="เริ่มเรียนโดยไม่เข้าสู่ระบบ"
                href="/-/learn"
                icon={<UserRound className="size-5" />}
                text="เปิดเรียนได้ทันที ความก้าวหน้าบันทึกในเบราว์เซอร์นี้ และส่งออกเป็นไฟล์ได้"
                title="เรียนแบบผู้เยี่ยมชม"
              />
              <ModeCard
                cta="เข้าสู่ระบบหรือสร้างบัญชี"
                href="/-/login"
                icon={<Cloud className="size-5" />}
                text="ใช้ Clerk เข้าสู่ระบบเพื่อเก็บความก้าวหน้าข้ามอุปกรณ์ และเรียกข้อมูลส่วนตัวผ่าน API"
                title="เรียนด้วยบัญชี"
              />
            </div>
          </Panel>
        </div>

        <Panel className="mt-4">
          <PanelTitle
            description={`เนื้อหาต้นฉบับ ${lessons.length} บทเรียน · N5–N1`}
            title="เนื้อหาที่เรียนได้"
          />
          <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
            {(Object.keys(categoryNames) as Category[]).map((category) => (
              <Link
                className="group relative overflow-hidden rounded-2xl bg-foreground/[0.03] p-4 ring-1 ring-foreground/[0.07] transition-colors hover:bg-foreground/[0.06]"
                href={`/-/library?category=${category}`}
                key={category}
              >
                <span
                  aria-hidden="true"
                  className="-right-1 -bottom-3 absolute font-jp font-bold text-5xl text-foreground/[0.06] transition-transform duration-500 ease-out-soft group-hover:-translate-y-1"
                  lang="ja"
                >
                  {categoryGlyph[category]}
                </span>
                <span className="text-muted-foreground text-sm">{categoryNames[category]}</span>
                <strong className="mt-1 block font-semibold text-2xl">
                  {catalog.byCategory[category]}
                  <small className="ml-1 font-normal text-muted-foreground text-sm">บท</small>
                </strong>
              </Link>
            ))}
          </div>
          <SupportNote>
            ระดับเป็นแนวทางของโครงการ ไม่ใช่รายการ JLPT ทางการ · หนังสืออ้างอิง:
            มินนะ โนะ นิฮงโกะ 1 และอะกิโกะโตะโทะโมะดะจิ 1
          </SupportNote>
        </Panel>

        <section className="mt-16 flex flex-col items-center gap-2 text-center">
          <span className="font-jp font-semibold text-4xl tracking-tight sm:text-5xl" lang="ja">
            少しずつ、毎日。
          </span>
          <span className="text-muted-foreground">ทีละนิด ในทุกวัน</span>
        </section>

        <SiteFooter className="mb-10" />
      </main>
    </div>
  );
}

function ModeCard({
  title,
  text,
  href,
  cta,
  icon,
}: {
  title: string;
  text: string;
  href: string;
  cta: string;
  icon: React.ReactNode;
}) {
  return (
    <Link
      className="group flex gap-4 rounded-2xl bg-foreground/[0.03] p-4 ring-1 ring-foreground/[0.07] transition-colors hover:bg-foreground/[0.06]"
      href={href}
    >
      <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-brand/12 text-brand-ink">
        {icon}
      </span>
      <span className="flex flex-col">
        <h3 className="font-semibold">{title}</h3>
        <span className="text-muted-foreground text-sm">{text}</span>
        <span className="mt-2 inline-flex items-center gap-1 text-brand-ink text-sm">
          {cta}
          <ArrowRight className="size-4 transition-transform group-hover:translate-x-0.5" />
        </span>
      </span>
    </Link>
  );
}
