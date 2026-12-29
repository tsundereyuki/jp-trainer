import Link from "next/link";
import { ArrowRight, BookOpen, Cloud, Layers, Library, TrendingUp, UserRound } from "lucide-react";
import { AccountControls } from "./account-session";
import SmoothButton from "@/components/smoothui/smooth-button";
import Badge from "@/components/smoothui/badge";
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
    <div className="min-h-dvh pt-3">
      <div className="sticky top-3 z-20 px-3">
        <header className="glass mx-auto flex h-14 max-w-7xl items-center justify-between gap-2 rounded-full px-2 sm:px-3">
          <Brand caption="เรียนญี่ปุ่น ทีละนิด ทุกวัน" label="Kotoba หน้าแรก" />
          <div className="flex items-center gap-2">
            <Link
              className="hidden h-10 items-center rounded-full px-3 font-medium text-muted-foreground transition-colors hover:bg-accent hover:text-accent-foreground sm:inline-flex"
              href="/about"
            >
              เกี่ยวกับ
            </Link>
            <AccountControls compact />
            <SmoothButton asChild className="max-sm:hidden" color="accent" variant="soft">
              <Link href="/-/learn">
                เริ่มเรียน <ArrowRight />
              </Link>
            </SmoothButton>
          </div>
        </header>
      </div>

      <main className="mx-auto max-w-7xl px-4 sm:px-6" id="main">
        <section className="grid items-center gap-8 py-10 md:grid-cols-2 md:py-14">
          <div>
            <Badge>
              <span lang="ja">ことば</span> · เรียนภาษาญี่ปุ่น
            </Badge>
            <h1 className="type-title mt-4">
              เรียนญี่ปุ่น
              <br />
              <span className="text-primary">
                ในจังหวะของคุณ
              </span>
            </h1>
            <p className="mt-2 max-w-md text-muted-foreground">
              คำศัพท์ ไวยากรณ์ คันจิ และบทสนทนา ทุกคนเรียนได้ทั้งแบบผู้เยี่ยมชมและบัญชีส่วนตัว
            </p>
            <div className="mt-6 flex flex-wrap items-center gap-2">
              <SmoothButton asChild color="accent" variant="solid">
                <Link href="/-/learn">
                  เริ่มเรียนเลย <ArrowRight />
                </Link>
              </SmoothButton>
              <SmoothButton asChild variant="ghost">
                <Link href="/-/library">ดูคลังบทเรียน</Link>
              </SmoothButton>
            </div>
            <p className="mt-4 text-muted-foreground">
              เรียนได้โดยไม่ต้องสมัคร · ข้อมูลบัญชีเป็นส่วนตัว
            </p>
          </div>
          <HeroWord
            level={word.level}
            meaning={word.meaning}
            reading={word.reading}
            word={word.japanese}
          />
        </section>

        <section aria-labelledby="catalog-title">
          <div className="mb-4">
            <h2 className="type-section" id="catalog-title">
              ภาพรวมคลังบทเรียน
            </h2>
            <p className="mt-1 text-muted-foreground">
              ข้อมูลเนื้อหาที่พร้อมให้ทุกคนเรียน · ไม่แสดงความก้าวหน้าส่วนบุคคล
            </p>
          </div>
          <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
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
          <div className="grid grid-cols-2 gap-4 md:grid-cols-4">
            {(Object.keys(categoryNames) as Category[]).map((category) => (
              <Link
                className="inset-block relative overflow-hidden p-4 transition-colors hover:bg-accent"
                href={`/-/library?category=${category}`}
                key={category}
              >
                <span
                  aria-hidden="true"
                  className="-right-1 -bottom-3 absolute font-jp font-semibold text-5xl text-foreground/[0.07]"
                  lang="ja"
                >
                  {categoryGlyph[category]}
                </span>
                <span className="text-muted-foreground text-sm">{categoryNames[category]}</span>
                <strong className="type-title mt-1 block">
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

        <section className="mt-12 flex flex-col items-center gap-2 text-center">
          <span className="font-jp type-title" lang="ja">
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
      className="inset-block flex gap-4 p-4 transition-colors hover:bg-accent"
      href={href}
    >
      <span className="grid size-10 shrink-0 place-items-center rounded-md bg-accent text-accent-foreground">
        {icon}
      </span>
      <span className="flex flex-col">
        <h3 className="type-card">{title}</h3>
        <span className="text-muted-foreground text-sm">{text}</span>
        <span className="mt-2 inline-flex items-center gap-1 text-primary text-sm">
          {cta}
          <ArrowRight className="size-4" />
        </span>
      </span>
    </Link>
  );
}
