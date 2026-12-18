"use client";
import { useEffect, useState } from "react";
import { Copy, KeyRound, RotateCcw, Trash2, X } from "lucide-react";
import { cn } from "@/lib/utils";

const panel = "surface mt-4 p-6";
const field =
  "h-10 w-full rounded-lg bg-foreground/[0.05] px-3 text-sm text-foreground outline-none ring-1 ring-foreground/10 placeholder:text-muted-foreground focus:ring-2 focus:ring-brand/60";
const iconButton =
  "grid size-9 place-items-center rounded-lg text-muted-foreground transition-colors hover:bg-foreground/[0.07] hover:text-foreground disabled:pointer-events-none disabled:opacity-35 [&_svg]:size-4";
import { AccountControls, useLearnerSession } from "./account-session";
import type { ApiKeyMetadata } from "@/lib/api-key-crypto";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
export default function ApiKeyManager() {
  const session = useLearnerSession();
  if (!session.ready)
    return (
      <section className={panel}>
        <p className="text-muted-foreground text-sm" role="status">
          กำลังโหลดบัญชี
        </p>
      </section>
    );
  if (!session.userId)
    return (
      <section className={cn(panel, "flex flex-col items-start gap-3")}>
        <h2 className="font-semibold text-lg">API keys ของฉัน</h2>
        <p className="text-muted-foreground text-sm">
          เข้าสู่ระบบด้วย Clerk
          เพื่อสร้างคีย์สำหรับเรียกข้อมูลบัญชีจากโปรแกรมภายนอก
        </p>
        <AccountControls />
      </section>
    );
  return <SignedInKeys key={session.userId} />;
}
function SignedInKeys() {
  const [keys, setKeys] = useState<ApiKeyMetadata[]>([]),
    [name, setName] = useState(""),
    [scope, setScope] = useState<"read" | "read-write">("read"),
    [days, setDays] = useState(90),
    [busy, setBusy] = useState(false),
    [loading, setLoading] = useState(true),
    [message, setMessage] = useState(""),
    [issued, setIssued] = useState<{
      data: ApiKeyMetadata;
      key: string;
    } | null>(null);
  useEffect(() => {
    const controller = new AbortController();
    void fetch("/api/v1/me/api-keys", {
      cache: "no-store",
      signal: controller.signal,
    })
      .then(async (response) => {
        const result = await response.json();
        if (!response.ok) throw Error(result.error ?? "ไม่สามารถโหลดคีย์ได้");
        setKeys(result.data);
      })
      .catch((error) => {
        if (!controller.signal.aborted)
          setMessage(
            error instanceof Error ? error.message : "ไม่สามารถโหลดคีย์ได้",
          );
      })
      .finally(() => {
        if (!controller.signal.aborted) setLoading(false);
      });
    return () => controller.abort();
  }, []);
  async function operate(
    operation: "create" | "rotate" | "revoke",
    key?: ApiKeyMetadata,
  ) {
    if (busy) return;
    setBusy(true);
    setMessage("");
    try {
      const path =
        "/api/v1/me/api-keys" +
        (key ? "/" + key.id : "") +
        (operation === "rotate" ? "/rotate" : "");
      const response = await fetch(path, {
        method: operation === "revoke" ? "DELETE" : "POST",
        headers: {
          "Content-Type": "application/json",
          ...(operation === "rotate"
            ? { "If-Match": `"${key!.version}"` }
            : {}),
        },
        body:
          operation === "create"
            ? JSON.stringify({ name, scope, expiresInDays: days })
            : undefined,
      });
      const result = await response.json();
      if (!response.ok) throw Error(result.error ?? "ไม่สามารถจัดการคีย์ได้");
      if (operation === "revoke") {
        setKeys((current) =>
          current.map((item) =>
            item.id === key!.id
              ? { ...item, revokedAt: new Date().toISOString() }
              : item,
          ),
        );
        setIssued((current) => (current?.data.id === key!.id ? null : current));
        setMessage("ยกเลิกคีย์แล้ว");
      } else {
        setIssued(result);
        setKeys((current) =>
          operation === "create"
            ? [...current, result.data]
            : current.map((item) => (item.id === key!.id ? result.data : item)),
        );
        if (operation === "create") setName("");
      }
    } catch (error) {
      setMessage(
        error instanceof Error ? error.message : "ไม่สามารถจัดการคีย์ได้",
      );
    } finally {
      setBusy(false);
    }
  }
  const date = (value: string) =>
    new Intl.DateTimeFormat("th-TH", { dateStyle: "medium" }).format(
      new Date(value),
    );
  return (
    <section className={panel}>
      <div className="mb-5 flex items-start justify-between gap-4">
        <div>
          <h2 className="font-semibold text-lg">API keys ของฉัน</h2>
          <p className="mt-0.5 text-muted-foreground text-sm">
            สร้างคีย์ได้สูงสุด 10 คีย์ที่ยังใช้งานอยู่ เก็บเฉพาะ hash
            ฝั่งเซิร์ฟเวอร์
          </p>
        </div>
        <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-brand/12 text-brand-ink">
          <KeyRound className="size-5" />
        </span>
      </div>
      <form
        className="grid items-end gap-3 rounded-2xl bg-foreground/[0.03] p-4 ring-1 ring-foreground/[0.06] sm:grid-cols-2 lg:grid-cols-[1.4fr_1fr_0.8fr_auto]"
        onSubmit={(event) => {
          event.preventDefault();
          void operate("create");
        }}
      >
        <label className="flex flex-col gap-1.5 text-muted-foreground text-xs">
          ชื่อคีย์
          <input
            className={field}
            value={name}
            onChange={(event) => setName(event.target.value)}
            maxLength={64}
            placeholder="เช่น Personal script"
            required
            autoComplete="off"
          />
        </label>
        <div className="flex flex-col gap-1.5 text-muted-foreground text-xs">
          <label htmlFor="api-key-scope">สิทธิ์</label>
          <Select
            items={[
              { value: "read", label: "อ่านข้อมูลเท่านั้น" },
              { value: "read-write", label: "อ่านและบันทึกความก้าวหน้า" },
            ]}
            onValueChange={(value) =>
              value && setScope(value as "read" | "read-write")
            }
            value={scope}
          >
            <SelectTrigger className="text-foreground" id="api-key-scope">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="read">อ่านข้อมูลเท่านั้น</SelectItem>
              <SelectItem value="read-write">อ่านและบันทึกความก้าวหน้า</SelectItem>
            </SelectContent>
          </Select>
        </div>
        <div className="flex flex-col gap-1.5 text-muted-foreground text-xs">
          <label htmlFor="api-key-expiry">หมดอายุ</label>
          <Select
            items={[30, 90, 365].map((value) => ({ value, label: `${value} วัน` }))}
            onValueChange={(value) => value !== null && setDays(value)}
            value={days}
          >
            <SelectTrigger className="text-foreground" id="api-key-expiry">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {[30, 90, 365].map((value) => (
                <SelectItem key={value} value={value}>
                  {value} วัน
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
        <button
          className="h-10 rounded-lg bg-brand px-4 font-medium text-on-brand text-sm shadow-[inset_0_1px_0_rgb(255_255_255/0.35)] transition-[transform,opacity] active:scale-[0.97] disabled:opacity-40"
          type="submit"
          disabled={busy || loading || !name.trim()}
        >
          สร้าง API key
        </button>
      </form>
      {issued && (
        <div
          className="mt-4 rounded-2xl bg-brand/8 p-4 ring-1 ring-brand/25"
          role="status"
        >
          <div className="flex items-center justify-between gap-2">
            <strong className="font-medium text-brand-ink">
              {issued.data.version > 1
                ? "หมุนเวียนคีย์แล้ว คีย์เดิมใช้ไม่ได้ทันที"
                : "สร้างคีย์แล้ว"}
            </strong>
            <button
              className={iconButton}
              aria-label="ซ่อนคีย์"
              onClick={() => setIssued(null)}
            >
              <X />
            </button>
          </div>
          <p className="mt-1 text-muted-foreground text-sm">
            คัดลอกก่อนปิดข้อความนี้ ระบบจะแสดงคีย์เต็มเฉพาะตอนสร้างหรือหมุนเวียน
          </p>
          <div className="mt-3 flex items-center gap-2">
            <input
              className={cn(field, "font-mono text-xs")}
              aria-label="API key ที่สร้างแล้ว"
              value={issued.key}
              readOnly
              autoComplete="off"
              spellCheck={false}
              onFocus={(event) => event.target.select()}
            />
            <button
              className={iconButton}
              aria-label="คัดลอก API key"
              onClick={() => {
                void navigator.clipboard
                  .writeText(issued.key)
                  .then(() => setMessage("คัดลอกคีย์แล้ว"))
                  .catch(() => setMessage("กรุณาเลือกคีย์และคัดลอกด้วยตนเอง"));
              }}
            >
              <Copy />
            </button>
          </div>
        </div>
      )}
      {message && (
        <p className="mt-3 text-secondary-foreground text-sm" role="status">
          {message}
        </p>
      )}
      {loading ? (
        <p className="mt-4 text-muted-foreground text-sm" role="status">
          กำลังโหลดคีย์
        </p>
      ) : keys.length === 0 ? (
        <p className="mt-4 text-muted-foreground text-sm">ยังไม่มี API key</p>
      ) : (
        <div className="mt-4 flex flex-col divide-y divide-border overflow-hidden rounded-2xl ring-1 ring-foreground/[0.07]">
          {keys.map((key) => {
            const active =
              !key.revokedAt && Date.parse(key.expiresAt) > Date.now();
            return (
              <article
                key={key.id}
                className={cn(
                  "flex items-center gap-4 bg-foreground/[0.02] px-4 py-3",
                  !active && "opacity-60",
                )}
              >
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <strong className="font-medium">{key.name}</strong>
                    <code className="rounded-md bg-foreground/[0.06] px-1.5 py-0.5 font-mono text-xs">
                      {key.prefix}
                    </code>
                  </div>
                  <p className="text-muted-foreground text-xs">
                    {key.scope === "read" ? "อ่านอย่างเดียว" : "อ่านและบันทึก"}{" "}
                    · เวอร์ชัน {key.version} · หมดอายุ {date(key.expiresAt)}
                  </p>
                  {key.rotatedAt && (
                    <p className="text-muted-foreground text-xs">
                      หมุนเวียนล่าสุด {date(key.rotatedAt)}
                    </p>
                  )}
                  {!active && (
                    <span className="mt-1 inline-block rounded-full bg-destructive/12 px-2 py-0.5 text-destructive-ink text-xs">
                      {key.revokedAt ? "ยกเลิกแล้ว" : "หมดอายุแล้ว"}
                    </span>
                  )}
                </div>
                <div className="flex gap-1">
                  <button
                    className={iconButton}
                    aria-label={`หมุนเวียนคีย์ ${key.name}`}
                    disabled={busy || !active}
                    onClick={() => void operate("rotate", key)}
                  >
                    <RotateCcw />
                  </button>
                  <button
                    className={cn(iconButton, "hover:bg-destructive/12 hover:text-destructive-ink")}
                    aria-label={`ยกเลิกคีย์ ${key.name}`}
                    disabled={busy || !active}
                    onClick={() => void operate("revoke", key)}
                  >
                    <Trash2 />
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      )}
      <p className="mt-4 text-muted-foreground text-xs leading-relaxed">
        การหมุนเวียนเปลี่ยนเฉพาะ secret และยกเลิก secret เดิมทันที
        โดยคงสิทธิ์และวันหมดอายุเดิม คีย์ไม่สามารถจัดการคีย์อื่นได้
      </p>
      <pre className="mt-3 overflow-x-auto rounded-xl bg-background p-4 font-mono text-[13px] text-secondary-foreground ring-1 ring-foreground/10">
        <code>
          {
            'curl -H "Authorization: Bearer $KOTOBA_API_KEY" https://YOUR_DOMAIN/api/v1/me/export'
          }
        </code>
      </pre>
    </section>
  );
}
