"use client";

import { useEffect, useMemo, useState, type ReactNode } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import {
  ArrowUpRight,
  BookOpen,
  ChartNoAxesCombined,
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
        className="mx-auto flex min-h-dvh max-w-7xl flex-col gap-6 px-3 pt-3 pb-10 sm:px-6"
        role="status"
      >
        <div className="glass flex h-14 items-center rounded-full px-5">
          <h1 className="type-card">กำลังเตรียมพื้นที่เรียน</h1>
        </div>
        <p className="text-muted-foreground">
          กำลังโหลดความก้าวหน้าของคุณ{" "}
          <Link className="text-primary underline-offset-4 hover:underline" href="/">
            ดูคลังเนื้อหาสาธารณะ
          </Link>
        </p>
        <div aria-hidden="true" className="flex animate-pulse flex-col gap-4">
          <div className="h-52 rounded-xl bg-muted" />
          <div className="grid gap-4 sm:grid-cols-3">
            <div className="h-28 rounded-xl bg-muted" />
            <div className="h-28 rounded-xl bg-muted" />
            <div className="h-28 rounded-xl bg-muted" />
          </div>
          <div className="h-64 rounded-xl bg-muted" />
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
          className="-translate-y-20 fixed top-3 left-3 z-[60] rounded-full bg-primary px-4 py-2 font-medium text-primary-foreground focus:translate-y-0"
          href="#main"
        >
          ข้ามไปเนื้อหา
        </a>

        <aside className="glass fixed inset-y-3 left-3 z-30 hidden w-[264px] overflow-hidden rounded-2xl lg:block">
          <Sidebar dueCount={derived.due.length} section={section} />
        </aside>

        <MobileDrawer onClose={() => setMenu(false)} open={menu}>
          <Sidebar
            dueCount={derived.due.length}
            onClose={() => setMenu(false)}
            section={section}
          />
        </MobileDrawer>

        <div className="lg:pl-[276px]">
          <div className="sticky top-3 z-20 mx-3 mt-3">
            <header className="glass flex h-14 items-center gap-2 rounded-full px-2 sm:pl-5 max-lg:sm:pl-2">
              <button
                aria-controls="mobile-navigation"
                aria-expanded={menu}
                aria-label="เปิดเมนู"
                className="icon-button lg:hidden"
                onClick={() => setMenu(true)}
                type="button"
              >
                <Menu className="size-5" />
              </button>
              <nav
                aria-label="ตำแหน่งปัจจุบัน"
                className="flex min-w-0 items-center gap-1.5 text-sm"
              >
                <span className="hidden whitespace-nowrap text-muted-foreground md:inline">
                  การเรียนรู้ของฉัน /
                </span>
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
                    className="field w-44 rounded-full pr-10 pl-9 lg:w-64"
                    id="lesson-search"
                    onChange={(e) => setQuery(e.target.value)}
                    placeholder="ค้นหาบทเรียน"
                    value={query}
                  />
                  <Kbd className="-translate-y-1/2 absolute top-1/2 right-3 group-focus-within:hidden">
                    /
                  </Kbd>
                </form>
                <Link
                  aria-label="ค้นหาบทเรียน"
                  className="icon-button sm:hidden"
                  href="/-/library"
                >
                  <Search className="size-5" />
                </Link>
                <AccountControls compact />
              </div>
            </header>
          </div>

          <div className="mx-auto max-w-7xl px-4 sm:px-6">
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

            <main className="py-6" id="main">
              <motion.div
                animate={{ opacity: 1, y: 0 }}
                initial={{ opacity: 0, y: 8 }}
                key={sectionKey}
                transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
              >
                {content[section]}
              </motion.div>
              <footer className="mt-12 flex flex-wrap items-center justify-between gap-3 border-t pt-6 text-muted-foreground text-xs">
                <span>
                  <span className="font-semibold text-foreground">kotoba.</span>{" "}
                  สมุดฝึกภาษาญี่ปุ่น
                </span>
                <span>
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
          "flex h-10 items-center gap-3 rounded-lg px-3 font-medium transition-colors duration-150 max-lg:h-11",
          selected
            ? "bg-accent text-accent-foreground"
            : "text-muted-foreground hover:bg-accent/50 hover:text-foreground",
        )}
        href={`/-/${n.path}`}
        key={n.path}
        onClick={onClose}
      >
        <n.icon
          className="size-[18px] shrink-0"
          fill={selected ? "currentColor" : "none"}
          fillOpacity={0.25}
          strokeWidth={1.75}
        />
        <span className="flex-1">{n.label}</span>
        {extra}
      </Link>
    );
  };

  return (
    <div className="flex h-full flex-col gap-4 overflow-y-auto p-2.5">
      <div className="flex items-center justify-between pt-1 pl-1.5">
        <Brand href="/-/learn" label="Kotoba พื้นที่เรียน" />
        {onClose && (
          <button
            aria-label="ปิดแถบเมนู"
            className="icon-button"
            onClick={onClose}
            type="button"
          >
            <X className="size-5" />
          </button>
        )}
      </div>

      <div>
        <p className="type-caption mb-1.5 px-3 text-muted-foreground">
          เรียน
        </p>
        <nav aria-label="เมนูหลัก">
          <div className="flex flex-col gap-0.5">
            {nav.map((n) =>
              item(
                n,
                n.path === "flashcards" && dueCount > 0 ? (
                  <span className="grid h-5 min-w-5 place-items-center rounded-sm bg-accent px-1.5 font-medium text-[11px] text-primary">
                    {dueCount}
                  </span>
                ) : null,
              ),
            )}
          </div>
        </nav>
      </div>

      <div>
        <p className="type-caption mb-1.5 px-3 text-muted-foreground">
          เพิ่มเติม
        </p>
        <nav aria-label="เพิ่มเติม">
          <div className="flex flex-col gap-0.5">
            {[
              ...secondaryNav.map((n) => item(n)),
              <Link
              className="flex h-10 items-center gap-3 rounded-lg px-3 font-medium text-muted-foreground transition-colors duration-150 hover:bg-accent/50 hover:text-foreground max-lg:h-11"
              href="/"
              key="overview"
            >
              <ChartNoAxesCombined className="size-[18px]" strokeWidth={1.75} />
              <span className="flex-1">ภาพรวมคลังเนื้อหา</span>
              <ArrowUpRight className="size-3.5" />
              </Link>,
              <Link
                className="flex h-10 items-center gap-3 rounded-lg px-3 font-medium text-muted-foreground transition-colors duration-150 hover:bg-accent/50 hover:text-foreground max-lg:h-11"
                href="/about"
                key="about"
              >
                <Info className="size-[18px]" strokeWidth={1.75} />
                <span className="flex-1">เกี่ยวกับ Kotoba</span>
              </Link>,
            ]}
          </div>
        </nav>
      </div>

      <div className="mt-auto flex flex-col gap-2">
        <div className="relative overflow-hidden rounded-lg border bg-card p-4">
          <span
            aria-hidden="true"
            className="-right-2 -bottom-6 pointer-events-none absolute font-jp font-semibold text-6xl text-foreground/5"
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
            className="absolute inset-0 bg-overlay"
            exit={{ opacity: 0 }}
            initial={{ opacity: 0 }}
            onClick={onClose}
            type="button"
          />
          <motion.aside
            animate={{ x: 0 }}
            className="absolute inset-y-0 left-0 glass-strong w-[288px] max-w-[85vw] rounded-r-2xl"
            exit={{ x: reduce ? 0 : "-100%" }}
            id="mobile-navigation"
            initial={{ x: reduce ? 0 : "-100%" }}
            transition={{ duration: 0.3, ease: "easeOut" }}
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
          "mt-4 flex items-center gap-2.5 rounded-xl border px-4 py-3",
          tone === "warning"
            ? "border-warning/40 bg-card text-warning"
            : "bg-card",
        )}
      >
        {icon}
        <span>{children}</span>
      </div>
    </motion.div>
  );
}
