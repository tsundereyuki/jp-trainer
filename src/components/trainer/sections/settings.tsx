"use client";

import Link from "next/link";
import { useRef } from "react";
import { ArrowUpRight, Download, Minus, Plus, Upload, Volume2 } from "lucide-react";
import SmoothButton from "@/components/smoothui/smooth-button";
import { StatusDot } from "@/components/smoothui/badge";
import { AccountControls } from "@/components/account-session";
import { Switch } from "@/components/animate";
import { Count, LevelTabs, PageHeader, Panel, SupportNote } from "@/components/kotoba/ui";
import { download, useTrainer } from "../context";

const phaseText: Record<string, string> = {
  guest: "โหมดผู้เยี่ยมชม · บันทึกในเบราว์เซอร์นี้",
  saved: "บันทึกความก้าวหน้าในบัญชีแล้ว",
  saving: "กำลังบันทึกในบัญชี",
  conflict: "มีข้อมูลใหม่จากอีกอุปกรณ์ ส่งออกข้อมูลในเครื่องก่อนโหลดข้อมูลจากบัญชี",
  error: "ยังซิงก์บัญชีไม่ได้ ความก้าวหน้ายังเก็บอยู่ในเครื่อง",
};

export default function SettingsSection() {
  const {
    progress,
    setProgress,
    level,
    changeLevel,
    userId,
    syncPhase,
    retrySync,
    importGuest,
    loadAccountCopy,
    installApp,
    importProgress,
    speak,
    notify,
    furigana,
    setFurigana,
  } = useTrainer();
  const fileInput = useRef<HTMLInputElement>(null);
  const setGoal = (n: number) => {
    if (Number.isInteger(n) && n >= 1 && n <= 100)
      setProgress((p) => ({ ...p, goal: n }));
  };

  return (
    <>
      <PageHeader
        description="ตั้งเป้าหมายเล็ก ๆ และดูแลความก้าวหน้าของตัวเอง"
        eyebrow="การตั้งค่า"
        title="ตั้งค่าการเรียน"
      />
      <div className="grid gap-4 lg:grid-cols-2">
        <Panel className="flex flex-col gap-6">
          <div>
            <h2 className="font-semibold">ระดับที่กำลังเรียน</h2>
            <p className="mt-0.5 mb-3 text-muted-foreground text-sm">
              เปลี่ยนระดับได้ทุกเมื่อ ความก้าวหน้าเดิมยังอยู่
            </p>
            <LevelTabs level={level} onChange={changeLevel} />
          </div>
          <div className="border-border border-t pt-6">
            <h2 className="font-semibold">เป้าหมายต่อวัน</h2>
            <p className="mt-0.5 mb-3 text-muted-foreground text-sm">
              นับจากการเรียนบทเรียน ทบทวนการ์ด และตอบคำถาม
            </p>
            <div className="flex items-center gap-3">
              <div className="flex items-center rounded-xl bg-foreground/[0.05] p-1 ring-1 ring-foreground/10">
                <button
                  aria-label="ลดเป้าหมาย"
                  className="grid size-9 place-items-center rounded-lg hover:bg-foreground/[0.08] disabled:opacity-40"
                  disabled={progress.goal <= 1}
                  onClick={() => setGoal(progress.goal - 1)}
                  type="button"
                >
                  <Minus className="size-4" />
                </button>
                <label className="relative grid w-16 place-items-center">
                  <span className="sr-only">เป้าหมายกิจกรรมต่อวัน</span>
                  <Count className="pointer-events-none font-semibold text-xl" value={progress.goal} />
                  <input
                    aria-label="เป้าหมายกิจกรรมต่อวัน"
                    className="absolute inset-0 w-full bg-transparent text-center font-semibold text-transparent text-xl caret-foreground outline-none [appearance:textfield] focus:text-foreground [&::-webkit-inner-spin-button]:appearance-none"
                    max="100"
                    min="1"
                    onChange={(e) => setGoal(Number(e.target.value))}
                    type="number"
                    value={progress.goal}
                  />
                </label>
                <button
                  aria-label="เพิ่มเป้าหมาย"
                  className="grid size-9 place-items-center rounded-lg hover:bg-foreground/[0.08] disabled:opacity-40"
                  disabled={progress.goal >= 100}
                  onClick={() => setGoal(progress.goal + 1)}
                  type="button"
                >
                  <Plus className="size-4" />
                </button>
              </div>
              <span className="text-muted-foreground text-sm">กิจกรรม / วัน</span>
            </div>
          </div>
          <div className="border-border border-t pt-6">
            <h2 className="font-semibold">ฟุริงานะ</h2>
            <p className="mt-1 mb-4 text-muted-foreground text-sm">
              แสดงคำอ่านเหนือคำศัพท์ที่มีคันจิ
            </p>
            <label className="inline-flex cursor-pointer items-center gap-3 text-sm">
              <Switch checked={furigana} onCheckedChange={setFurigana} />
              แสดงฟุริงานะ
              <span className="font-jp text-muted-foreground" lang="ja">
                <ruby className="furigana-word">
                  漢字<rt>かんじ</rt>
                </ruby>
              </span>
            </label>
          </div>
        </Panel>

        <Panel className="flex flex-col gap-6">
          <div>
            <h2 className="font-semibold">เรียนได้ทุกที่</h2>
            <p className="mt-0.5 mb-3 text-muted-foreground text-sm">
              ติดตั้ง Kotoba ไว้บนหน้าจอหลักเพื่อเข้าถึงได้สะดวก
              ต้องออนไลน์เพื่อเข้าสู่ระบบและฝึก
            </p>
            <SmoothButton onClick={() => void installApp()} variant="soft">
              <Download />
              ติดตั้งแอป
            </SmoothButton>
          </div>
          <div className="border-border border-t pt-6">
            <h2 className="font-semibold">เสียงภาษาญี่ปุ่น</h2>
            <p className="mt-0.5 mb-3 text-muted-foreground text-sm">
              ใช้เสียงสังเคราะห์จากอุปกรณ์ ไม่ต้องใช้ API key
            </p>
            <SmoothButton
              onClick={() => speak("こんにちは。いっしょに日本語を勉強しましょう。")}
              variant="soft"
            >
              <Volume2 />
              ทดสอบเสียง
            </SmoothButton>
          </div>
        </Panel>

        <Panel className="lg:col-span-2">
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div className="max-w-xl">
              <h2 className="font-semibold text-lg">ข้อมูลของคุณ อยู่กับคุณ</h2>
              <p className="mt-1 text-muted-foreground text-sm">
                {userId
                  ? "บัญชีของคุณบันทึกความก้าวหน้าเพื่อใช้ข้ามอุปกรณ์และเรียกผ่าน API"
                  : "แบบผู้เยี่ยมชมเก็บความก้าวหน้าในเบราว์เซอร์นี้ เข้าสู่ระบบเมื่อต้องการเก็บไว้ในบัญชี"}{" "}
                ข้อมูลการเรียนของคุณไม่ถูกเผยแพร่ต่อสาธารณะ
              </p>
            </div>
            <div className="flex flex-wrap gap-2">
              <SmoothButton
                color="accent"
                onClick={() => download("kotoba-progress.json", progress)}
                variant="solid"
              >
                <Download />
                ส่งออกความก้าวหน้า
              </SmoothButton>
              <SmoothButton onClick={() => fileInput.current?.click()} variant="soft">
                <Upload />
                นำเข้าข้อมูล
              </SmoothButton>
              <input
                accept="application/json,.json"
                hidden
                onChange={(e) => {
                  const f = e.target.files?.[0];
                  if (f) void importProgress(f);
                  e.target.value = "";
                }}
                ref={fileInput}
                type="file"
              />
            </div>
          </div>

          <div className="mt-6 flex flex-col gap-4 rounded-2xl bg-foreground/[0.03] p-4 ring-1 ring-foreground/[0.06] sm:flex-row sm:flex-wrap sm:items-center">
            <span className="flex items-center gap-2.5 text-sm" role="status">
              <StatusDot
                pulse={syncPhase === "saving"}
                status={
                  syncPhase === "saved"
                    ? "online"
                    : syncPhase === "saving"
                      ? "away"
                      : syncPhase === "guest"
                        ? "offline"
                        : "busy"
                }
              />
              {phaseText[syncPhase] ?? "รอบันทึกความก้าวหน้าในบัญชี"}
            </span>
            <div className="flex flex-wrap items-center gap-2 sm:ml-auto">
              {userId ? (
                <>
                  <SmoothButton
                    disabled={syncPhase === "saving"}
                    loading={syncPhase === "saving"}
                    onClick={retrySync}
                    size="sm"
                    variant="soft"
                  >
                    ซิงก์อีกครั้ง
                  </SmoothButton>
                  <SmoothButton
                    onClick={() => {
                      try {
                        importGuest();
                        notify("นำเข้าความก้าวหน้าผู้เยี่ยมชมแล้ว");
                      } catch (e) {
                        notify(e instanceof Error ? e.message : "ไม่สามารถนำเข้าได้", "error");
                      }
                    }}
                    size="sm"
                    variant="ghost"
                  >
                    นำเข้าความก้าวหน้าผู้เยี่ยมชม
                  </SmoothButton>
                  {syncPhase === "conflict" && (
                    <SmoothButton
                      color="amber"
                      onClick={loadAccountCopy}
                      size="sm"
                      variant="soft"
                    >
                      ใช้ข้อมูลบัญชีแทนข้อมูลในเครื่อง
                    </SmoothButton>
                  )}
                  <Link
                    className="inline-flex items-center gap-1 px-2 text-brand-ink text-sm hover:underline"
                    href="/-/api"
                  >
                    ดู API ข้อมูลของฉัน <ArrowUpRight className="size-4" />
                  </Link>
                </>
              ) : (
                <AccountControls compact />
              )}
            </div>
          </div>
          <SupportNote>
            การนำเข้าจะแทนที่ความก้าวหน้าปัจจุบัน ข้อมูลผู้เยี่ยมชมและแต่ละบัญชีเก็บแยกกัน
          </SupportNote>
        </Panel>
      </div>
    </>
  );
}
