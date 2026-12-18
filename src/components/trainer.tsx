"use client";

import { useEffect, useMemo, useState, type ReactNode } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import {
  ArrowUpRight,
  BookOpen,
  ChartNoAxesCombined,
  ChevronRight,
  Code2,
  GraduationCap,
  Headphones,
  Info,
  Keyboard,
  Languages,
  Layers,
  Library,
  Menu,
  Search,
  Settings,
  WifiOff,
  X,
} from "lucide-react";
import { AccountControls, useLearnerSession } from "@/components/account-session";
import { useLearnerProgress } from "@/hooks/use-learner-progress";
import { lessons, type Lesson, type Level } from "@/lib/content";
import { localDate, parseProgress, scheduleReview } from "@/lib/progress";
import { cn } from "@/lib/utils";
import { toast } from "@/components/smoothui/toast";
import Kbd from "@/components/smoothui/kbd";
import { Highlight } from "@/components/animate";
import { Brand } from "@/components/kotoba/ui";
import { TrainerContext, type TrainerState } from "@/components/trainer/context";
import LessonDialog from "@/components/trainer/lesson-dialog";
import LearnSection from "@/components/trainer/sections/learn";
import LibrarySection from "@/components/trainer/sections/library";
import FlashcardsSection from "@/components/trainer/sections/flashcards";
import PracticeSection from "@/components/trainer/sections/practice";
import KanaSection from "@/components/trainer/sections/kana";
import ConversationsSection from "@/components/trainer/sections/conversations";
import StatisticsSection from "@/components/trainer/sections/statistics";
import BooksSection from "@/components/trainer/sections/books";
import SettingsSection from "@/components/trainer/sections/settings";
import ApiSection from "@/components/trainer/sections/api";

const nav = [
  { path: "learn", label: "พื้นที่เรียน", icon: GraduationCap },
  { path: "library", label: "คลังบทเรียน", icon: BookOpen },
  { path: "flashcards", label: "แฟลชการ์ด", icon: Layers },
  { path: "practice", label: "ฝึกคำศัพท์", icon: Keyboard },
  { path: "kana", label: "ฮิรางานะ / คาตาคานะ", icon: Languages },
  { path: "conversations", label: "ฝึกฟังและสนทนา", icon: Headphones },
  { path: "statistics", label: "สถิติของฉัน", icon: ChartNoAxesCombined },
];
const secondaryNav = [
  { path: "books", label: "หนังสืออ้างอิง", icon: Library },
  { path: "api", label: "Developer API", icon: Code2 },
  { path: "settings", label: "ตั้งค่าการเรียน", icon: Settings },
];
const titles: Record<string, string> = {
  learn: "พื้นที่เรียน",
  library: "คลังบทเรียน",
  flashcards: "แฟลชการ์ด",
  practice: "ฝึกคำศัพท์",
  kana: "ฝึกฮิรางานะ / คาตาคานะ",
  conversations: "ฝึกฟังและสนทนา",
  statistics: "สถิติการเรียนของฉัน",
  books: "หนังสืออ้างอิง",
  settings: "ตั้งค่าการเรียน",
  api: "Developer API",
};

const FURIGANA_KEY = "kotoba.furigana.v1";

interface InstallPrompt extends Event {
  prompt: () => Promise<void>;
}

export default function Trainer({ section }: { section: string }) {
  const router = useRouter();
  const session = useLearnerSession();
  const {
    progress,
    setProgress,
    loaded,
    storageError,
    syncPhase,
    retrySync,
    loadAccountCopy,
    importGuest,
  } = useLearnerProgress();
  const [menu, setMenu] = useState(false);
  const [query, setQuery] = useState("");
  const [active, setActive] = useState<Lesson | null>(null);
  const [offline, setOffline] = useState(false);
  const [install, setInstall] = useState<InstallPrompt | null>(null);
  const [speaking, setSpeaking] = useState(false);
  const [furigana, setFuriganaState] = useState(true);

  useEffect(() => {
    try {
      setFuriganaState(localStorage.getItem(FURIGANA_KEY) !== "false");
    } catch {
      // Keep the default when browser storage is unavailable.
    }
  }, []);
  function setFurigana(enabled: boolean) {
    setFuriganaState(enabled);
    try {
      localStorage.setItem(FURIGANA_KEY, String(enabled));
    } catch {
      // The setting still applies to the current screen.
    }
  }

  function navigate(path: string) {
    if (!navigator.onLine) {
      window.location.assign(path);
      return;
    }
    router.push(path);
  }

  useEffect(() => {
    const onOnline = () => setOffline(!navigator.onLine);
    onOnline();
    window.addEventListener("online", onOnline);
    window.addEventListener("offline", onOnline);
    const prompt = (e: Event) => {
      e.preventDefault();
      setInstall(e as InstallPrompt);
    };
    window.addEventListener("beforeinstallprompt", prompt);
    // Offline: full page loads hit the service worker cache instead of RSC fetches.
    const offlineNavigation = (e: MouseEvent) => {
      if (
        navigator.onLine ||
        e.defaultPrevented ||
        e.button !== 0 ||
        e.metaKey ||
        e.ctrlKey ||
        e.shiftKey ||
        e.altKey
      )
        return;
      const anchor = (e.target as Element).closest("a");
      if (
        anchor &&
        anchor.origin === location.origin &&
        !anchor.target &&
        !anchor.hasAttribute("download") &&
        !anchor.hash
      ) {
        e.preventDefault();
        e.stopPropagation();
        location.assign(anchor.href);
      }
    };
    document.addEventListener("click", offlineNavigation, true);
    return () => {
      window.removeEventListener("online", onOnline);
      window.removeEventListener("offline", onOnline);
      window.removeEventListener("beforeinstallprompt", prompt);
      document.removeEventListener("click", offlineNavigation, true);
      window.speechSynthesis?.cancel();
    };
  }, []);

  useEffect(() => {
    setQuery(new URLSearchParams(window.location.search).get("q") ?? "");
    setMenu(false);
  }, [section]);

  useEffect(() => {
    if (!menu) return;
    const close = (e: KeyboardEvent) => {
      if (e.key === "Escape") setMenu(false);
    };
    window.addEventListener("keydown", close);
    return () => window.removeEventListener("keydown", close);
  }, [menu]);

  // "/" focuses lesson search, like most study tools.
  useEffect(() => {
    const focusSearch = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement;
      if (
        e.key !== "/" ||
        target.closest("input, textarea, select, [contenteditable]")
      )
        return;
      e.preventDefault();
      document.getElementById("lesson-search")?.focus();
    };
    window.addEventListener("keydown", focusSearch);
    return () => window.removeEventListener("keydown", focusSearch);
  }, []);

  useEffect(() => {
    setMenu(false);
    setActive(null);
    setSpeaking(false);
    window.speechSynthesis?.cancel();
  }, [session.userId]);

  const level = progress.level;
  const today = localDate();
  const derived = useMemo(() => {
    const levelLessons = lessons.filter((l) => l.level === level);
    const now = Date.now();
    const due = levelLessons.filter(
      (l) =>
        l.category !== "conversation" &&
        (!progress.reviews[l.id] || progress.reviews[l.id].due <= now),
    );
    return {
      levelLessons,
      due,
      learned: levelLessons.filter((l) => progress.completed.includes(l.id))
        .length,
      nextLesson:
        levelLessons.find((l) => !progress.completed.includes(l.id)) ??
        levelLessons[0],
      todayCount: progress.activity.filter((a) => a.date === today).length,
    };
  }, [level, progress, today]);

  function notify(message: string, kind: "success" | "error" | "info" = "success") {
    toast[kind](message);
  }

  function speak(text: string) {
    if (!("speechSynthesis" in window)) {
      notify("เบราว์เซอร์นี้ไม่รองรับเสียงสังเคราะห์", "error");
      return;
    }
    const synth = window.speechSynthesis;
    if (speaking) {
      synth.cancel();
      setSpeaking(false);
      return;
    }
    synth.cancel();
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = "ja-JP";
    utterance.rate = 0.85;
    const voice = synth.getVoices().find((v) => v.lang.startsWith("ja"));
    if (voice) utterance.voice = voice;
    utterance.onstart = () => setSpeaking(true);
    utterance.onend = () => setSpeaking(false);
    utterance.onerror = () => {
      setSpeaking(false);
      notify(
        "ไม่สามารถเล่นเสียงได้ กรุณาตรวจสอบเสียงภาษาญี่ปุ่นในการตั้งค่าอุปกรณ์",
        "error",
      );
    };
    synth.speak(utterance);
  }

  const state: TrainerState = {
    section,
    progress,
    setProgress,
    userId: session.userId,
    level,
    ...derived,
    query,
    setQuery,
    speaking,
    syncPhase,
    furigana,
    setFurigana,
    changeLevel: (value: Level) =>
      setProgress((p) => ({ ...p, level: value })),
    save: (id) =>
      setProgress((p) => ({
        ...p,
        saved: p.saved.includes(id)
          ? p.saved.filter((x) => x !== id)
          : [...p.saved, id],
      })),
    complete: (l) => {
      setProgress((p) => ({
        ...p,
        completed: [...new Set([...p.completed, l.id])],
        activity: [
          ...p.activity,
          { date: localDate(), kind: "lesson", id: l.id },
        ],
      }));
      setActive(null);
      notify("บันทึกบทเรียนแล้ว");
    },
    review: (id, remembered) =>
      setProgress((p) => ({
        ...p,
        reviews: {
          ...p.reviews,
          [id]: scheduleReview(p.reviews[id], remembered),
        },
        activity: [
          ...p.activity,
          { date: localDate(), kind: "review", id, correct: remembered },
        ],
      })),
    speak,
    openLesson: setActive,
    notify,
    navigate,
    retrySync,
    loadAccountCopy,
    importGuest,
    installApp: async () => {
      if (install) {
        await install.prompt();
        setInstall(null);
      } else
        notify(
          "ติดตั้งผ่านเมนูเบราว์เซอร์ “ติดตั้งแอป” หรือบน iOS เลือกแชร์ → เพิ่มไปยังหน้าจอโฮม",
          "info",
        );
    },
    importProgress: async (file) => {
      try {
        if (file.size > 5_000_000) throw Error("ไฟล์ต้องมีขนาดไม่เกิน 5 MB");
        setProgress(parseProgress(JSON.parse(await file.text())));
        notify("นำเข้าความก้าวหน้าเรียบร้อย");
      } catch (e) {
        notify(e instanceof Error ? e.message : "ไม่สามารถนำเข้าไฟล์ได้", "error");
      }
    },
  };

  if (!loaded)
    return (
      <main
        className="grid min-h-dvh place-items-center p-6 text-center"
        role="status"
      >
        <div className="flex flex-col items-center gap-3">
          <span
            className="animate-pulse font-jp font-semibold text-5xl text-brand"
            lang="ja"
          >
            言葉
          </span>
          <h1 className="font-semibold text-lg">กำลังเตรียมพื้นที่เรียน</h1>
          <p className="text-muted-foreground text-sm">
            กำลังโหลดความก้าวหน้าของคุณ
          </p>
          <Link className="text-brand-ink text-sm hover:underline" href="/">
            ดูคลังเนื้อหาสาธารณะ
          </Link>
        </div>
      </main>
    );

  const sectionKey = `${section}-${level}-${session.userId ?? "guest"}`;
  const content: Record<string, ReactNode> = {
    learn: <LearnSection />,
    library: <LibrarySection />,
    flashcards: <FlashcardsSection />,
    practice: <PracticeSection />,
    kana: <KanaSection />,
    conversations: <ConversationsSection />,
    statistics: <StatisticsSection />,
    books: <BooksSection />,
    settings: <SettingsSection />,
    api: <ApiSection />,
  };

  return (
    <TrainerContext.Provider value={state}>
      <div className="relative min-h-dvh">
        <a
          className="-translate-y-20 fixed top-3 left-3 z-[60] rounded-lg bg-brand px-4 py-2 font-medium text-on-brand text-sm focus:translate-y-0"
          href="#main"
        >
          ข้ามไปเนื้อหา
        </a>

        <aside className="fixed inset-y-0 left-0 z-30 hidden w-[264px] border-border border-r bg-sidebar lg:block">
          <Sidebar dueCount={derived.due.length} section={section} />
        </aside>

        <MobileDrawer onClose={() => setMenu(false)} open={menu}>
          <Sidebar
            dueCount={derived.due.length}
            onClose={() => setMenu(false)}
            section={section}
          />
        </MobileDrawer>

        <div className="lg:pl-[264px]">
          <header className="sticky top-0 z-20 border-border border-b bg-background/75 backdrop-blur-xl">
            <div className="mx-auto flex h-16 max-w-6xl items-center gap-3 px-4 sm:px-8">
              <button
                aria-controls="mobile-navigation"
                aria-expanded={menu}
                aria-label="เปิดเมนู"
                className="-ml-2 grid size-10 place-items-center rounded-lg text-muted-foreground hover:bg-foreground/[0.06] hover:text-foreground lg:hidden"
                onClick={() => setMenu(true)}
                type="button"
              >
                <Menu className="size-5" />
              </button>
              <nav
                aria-label="ตำแหน่งปัจจุบัน"
                className="flex min-w-0 items-center gap-1.5 text-sm"
              >
                <span className="hidden text-muted-foreground sm:inline">
                  การเรียนรู้ของฉัน
                </span>
                <ChevronRight className="hidden size-3.5 text-muted-foreground sm:block" />
                <strong className="truncate font-medium">{titles[section]}</strong>
              </nav>
              <div className="ml-auto flex items-center gap-2">
                <form
                  className="group relative hidden sm:block"
                  onSubmit={(e) => {
                    e.preventDefault();
                    navigate(`/-/library?q=${encodeURIComponent(query)}`);
                  }}
                  role="search"
                >
                  <Search className="-translate-y-1/2 pointer-events-none absolute top-1/2 left-3 size-4 text-muted-foreground" />
                  <input
                    aria-label="ค้นหาบทเรียน"
                    className="h-9 w-56 rounded-lg bg-foreground/[0.05] pr-10 pl-9 text-sm outline-none ring-1 ring-foreground/10 transition-[width,box-shadow] duration-300 ease-out-soft placeholder:text-muted-foreground focus:w-72 focus:ring-2 focus:ring-brand/60"
                    id="lesson-search"
                    onChange={(e) => setQuery(e.target.value)}
                    placeholder="ค้นหาบทเรียน"
                    value={query}
                  />
                  <Kbd className="-translate-y-1/2 absolute top-1/2 right-2 group-focus-within:hidden">
                    /
                  </Kbd>
                </form>
                <Link
                  aria-label="ค้นหาบทเรียน"
                  className="grid size-10 place-items-center rounded-lg text-muted-foreground hover:bg-foreground/[0.06] sm:hidden"
                  href="/-/library"
                >
                  <Search className="size-5" />
                </Link>
                <AccountControls compact />
              </div>
            </div>
          </header>

          <div className="mx-auto max-w-6xl px-4 sm:px-8">
            <AnimatePresence initial={false}>
              {offline && (
                <Notice icon={<WifiOff className="size-4" />} key="offline">
                  กำลังใช้งานออฟไลน์ · ความก้าวหน้าบันทึกไว้ในเครื่อง ·
                  ระบบบัญชีจะซิงก์อีกครั้งเมื่อเชื่อมต่ออินเทอร์เน็ต
                </Notice>
              )}
              {session.userId &&
                (syncPhase === "error" || syncPhase === "conflict") && (
                  <Notice key="sync" tone="warning">
                    {syncPhase === "conflict"
                      ? "มีความก้าวหน้าใหม่จากอีกอุปกรณ์ ข้อมูลในเครื่องยังไม่ถูกเขียนทับ"
                      : "ยังซิงก์บัญชีไม่ได้ ความก้าวหน้าบนเครื่องยังอยู่"}{" "}
                    <Link className="underline underline-offset-4" href="/-/settings">
                      จัดการข้อมูล
                    </Link>
                  </Notice>
                )}
              {storageError && (
                <Notice key="storage" tone="warning">
                  ไม่สามารถอ่านหรือบันทึกข้อมูลในเครื่องได้
                  กรุณาส่งออกความก้าวหน้าเพื่อสำรองข้อมูล
                </Notice>
              )}
            </AnimatePresence>

            <main className="py-8 sm:py-10" id="main">
              <motion.div
                animate={{ opacity: 1, y: 0 }}
                initial={{ opacity: 0, y: 8 }}
                key={sectionKey}
                transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
              >
                {content[section]}
              </motion.div>
              <footer className="mt-16 flex flex-wrap items-center justify-between gap-3 border-border border-t pt-6 text-muted-foreground text-xs">
                <span>
                  <span className="font-semibold text-foreground">kotoba.</span>{" "}
                  สมุดฝึกภาษาญี่ปุ่น
                </span>
                <span className="inline-flex items-center gap-2">
                  <span className="size-1.5 rounded-full bg-brand" />
                  เรียนได้ทุกคน · โค้ดเปิดเผย
                </span>
                <Link className="hover:text-foreground" href="/-/api">
                  API &amp; Data <ArrowUpRight className="inline size-3" />
                </Link>
              </footer>
            </main>
          </div>
        </div>

        <LessonDialog lesson={active} onClose={() => setActive(null)} />
      </div>
    </TrainerContext.Provider>
  );
}

function Sidebar({
  section,
  dueCount,
  onClose,
}: {
  section: string;
  dueCount: number;
  onClose?: () => void;
}) {
  const item = (
    n: { path: string; label: string; icon: typeof BookOpen },
    extra?: ReactNode,
  ) => {
    const selected = section === n.path;
    return (
      <Link
        aria-current={selected ? "page" : undefined}
        className={cn(
          "relative z-10 flex h-10 items-center gap-3 rounded-xl px-3 text-sm transition-colors duration-200",
          selected
            ? "bg-foreground/[0.07] font-medium text-foreground"
            : "text-muted-foreground hover:text-foreground",
        )}
        data-value={n.path}
        href={`/-/${n.path}`}
        key={n.path}
        onClick={onClose}
      >
        {selected && (
          <motion.span
            className="-translate-y-1/2 absolute top-1/2 left-0 h-5 w-[3px] rounded-r-full bg-brand shadow-[0_0_12px_var(--brand)]"
            layoutId={onClose ? "nav-active-mobile" : "nav-active"}
            transition={{ type: "spring", stiffness: 500, damping: 40 }}
          />
        )}
        <n.icon
          className={cn("size-[18px]", selected && "text-brand-ink")}
          strokeWidth={1.75}
        />
        <span className="flex-1">{n.label}</span>
        {extra}
      </Link>
    );
  };

  return (
    <div className="flex h-full flex-col gap-6 overflow-y-auto px-4 py-5">
      <div className="flex items-center justify-between px-1">
        <Brand href="/-/learn" label="Kotoba พื้นที่เรียน" />
        {onClose && (
          <button
            aria-label="ปิดแถบเมนู"
            className="grid size-9 place-items-center rounded-lg text-muted-foreground hover:bg-foreground/[0.06]"
            onClick={onClose}
            type="button"
          >
            <X className="size-5" />
          </button>
        )}
      </div>

      <div>
        <p className="mb-2 px-3 font-medium text-[11px] text-muted-foreground/80 uppercase tracking-wider">
          เรียน
        </p>
        <nav aria-label="เมนูหลัก">
          <Highlight
            className="rounded-xl bg-foreground/[0.05]"
            containerClassName="flex flex-col gap-0.5"
            hover
            mode="parent"
          >
            {nav.map((n) =>
              item(
                n,
                n.path === "flashcards" && dueCount > 0 ? (
                  <span className="grid h-5 min-w-5 place-items-center rounded-full bg-brand/15 px-1.5 font-medium text-[11px] text-brand-ink">
                    {dueCount}
                  </span>
                ) : null,
              ),
            )}
          </Highlight>
        </nav>
      </div>

      <div>
        <p className="mb-2 px-3 font-medium text-[11px] text-muted-foreground/80 uppercase tracking-wider">
          เพิ่มเติม
        </p>
        <nav aria-label="เพิ่มเติม">
          <Highlight
            className="rounded-xl bg-foreground/[0.05]"
            containerClassName="flex flex-col gap-0.5"
            hover
            mode="parent"
          >
            {[
              ...secondaryNav.map((n) => item(n)),
              <Link
              className="relative z-10 flex h-10 items-center gap-3 rounded-xl px-3 text-muted-foreground text-sm hover:text-foreground"
              data-value="overview"
              href="/"
              key="overview"
            >
              <ChartNoAxesCombined className="size-[18px]" strokeWidth={1.75} />
              <span className="flex-1">ภาพรวมคลังเนื้อหา</span>
              <ArrowUpRight className="size-3.5" />
              </Link>,
              <Link
                className="relative z-10 flex h-10 items-center gap-3 rounded-xl px-3 text-muted-foreground text-sm hover:text-foreground"
                data-value="about"
                href="/about"
                key="about"
              >
                <Info className="size-[18px]" strokeWidth={1.75} />
                <span className="flex-1">เกี่ยวกับ Kotoba</span>
              </Link>,
            ]}
          </Highlight>
        </nav>
      </div>

      <div className="mt-auto flex flex-col gap-3">
        <div className="relative overflow-hidden rounded-2xl bg-foreground/[0.04] p-4 ring-1 ring-foreground/[0.06]">
          <span
            aria-hidden="true"
            className="-right-2 -bottom-6 pointer-events-none absolute font-jp font-bold text-7xl text-foreground/[0.05]"
            lang="ja"
          >
            毎日
          </span>
          <strong className="block font-medium text-sm">
            สมุดฝึกภาษาญี่ปุ่นของฉัน
          </strong>
          <p className="mt-1 text-muted-foreground text-xs leading-relaxed">
            ฝึกวันละนิด ตามจังหวะของฉัน เรียนได้ทั้งแบบผู้เยี่ยมชมและบัญชี
          </p>
        </div>
        <AccountControls />
      </div>
    </div>
  );
}

function MobileDrawer({
  open,
  onClose,
  children,
}: {
  open: boolean;
  onClose: () => void;
  children: ReactNode;
}) {
  const reduce = useReducedMotion();
  return (
    <AnimatePresence>
      {open && (
        <div className="fixed inset-0 z-50 lg:hidden">
          <motion.button
            animate={{ opacity: 1 }}
            aria-label="ปิดเมนู"
            className="absolute inset-0 bg-black/60 backdrop-blur-sm"
            exit={{ opacity: 0 }}
            initial={{ opacity: 0 }}
            onClick={onClose}
            type="button"
          />
          <motion.aside
            animate={{ x: 0 }}
            className="absolute inset-y-0 left-0 w-[288px] max-w-[85vw] border-border border-r bg-sidebar shadow-2xl"
            exit={{ x: reduce ? 0 : "-100%" }}
            id="mobile-navigation"
            initial={{ x: reduce ? 0 : "-100%" }}
            transition={{ type: "spring", stiffness: 420, damping: 40 }}
          >
            {children}
          </motion.aside>
        </div>
      )}
    </AnimatePresence>
  );
}

function Notice({
  children,
  icon,
  tone = "info",
}: {
  children: ReactNode;
  icon?: ReactNode;
  tone?: "info" | "warning";
}) {
  return (
    <motion.div
      animate={{ opacity: 1, height: "auto" }}
      className="overflow-hidden"
      exit={{ opacity: 0, height: 0 }}
      initial={{ opacity: 0, height: 0 }}
      role="status"
    >
      <div
        className={cn(
          "mt-4 flex items-center gap-2.5 rounded-xl px-4 py-3 text-sm ring-1",
          tone === "warning"
            ? "bg-warning/10 text-amber-ink ring-warning/25"
            : "bg-foreground/[0.04] text-secondary-foreground ring-foreground/10",
        )}
      >
        {icon}
        <span>{children}</span>
      </div>
    </motion.div>
  );
}
