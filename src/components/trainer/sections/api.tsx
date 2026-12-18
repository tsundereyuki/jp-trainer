"use client";

import { ArrowUpRight, Code2 } from "lucide-react";
import ApiKeyManager from "@/components/api-key-manager";
import { Chip, PageHeader, Panel, PanelTitle, SupportNote } from "@/components/kotoba/ui";

const publicEndpoints = [
  {
    path: "/api/v1/content",
    description: "ดูบทเรียนทั้งหมด รองรับ level, category, q, limit และ offset",
    example: "/api/v1/content?level=N5&category=vocabulary",
  },
  {
    path: "/api/v1/stats",
    description: "สถิติคลังเนื้อหาสาธารณะ แยกตามระดับและประเภท",
    example: "/api/v1/stats",
  },
  {
    path: "/api/v1/books",
    description: "ข้อมูลหนังสืออ้างอิง และสถานะการยืนยัน ISBN",
    example: "/api/v1/books",
  },
  {
    path: "/api/v1/export",
    description: "ดาวน์โหลดบทเรียนทั้งหมดในรูปแบบ JSON หรือ CSV",
    example: "/api/v1/export?format=csv",
  },
];

export function CodeBlock({ children, title }: { children: string; title?: string }) {
  return (
    <div className="overflow-hidden rounded-2xl bg-background ring-1 ring-foreground/10">
      <div className="flex items-center gap-1.5 border-border border-b px-4 py-2.5">
        <span className="size-2.5 rounded-full bg-foreground/15" />
        <span className="size-2.5 rounded-full bg-foreground/15" />
        <span className="size-2.5 rounded-full bg-foreground/15" />
        {title && <span className="ml-2 text-muted-foreground text-xs">{title}</span>}
      </div>
      <pre className="overflow-x-auto p-4 font-mono text-[13px] text-secondary-foreground leading-relaxed">
        <code>{children}</code>
      </pre>
    </div>
  );
}

function Method() {
  return (
    <span className="rounded-md bg-green/12 px-1.5 py-0.5 font-mono font-semibold text-[11px] text-green-ink">
      GET
    </span>
  );
}

export default function ApiSection() {
  return (
    <>
      <PageHeader
        description="API สาธารณะสำหรับคลังบทเรียน และ API ส่วนตัวสำหรับข้อมูลบัญชีผ่าน Clerk"
        eyebrow="ข้อมูลสำหรับนักพัฒนา"
        title="Developer API"
      />
      <div className="surface brand-glow mb-4 flex items-center gap-4 p-6">
        <span className="grid size-12 shrink-0 place-items-center rounded-2xl bg-brand/15 text-brand-ink">
          <Code2 className="size-6" />
        </span>
        <div>
          <h2 className="font-semibold text-lg">API คลังบทเรียน</h2>
          <p className="text-muted-foreground text-sm">
            เนื้อหาเริ่มต้นเป็น CC0 · โค้ดแอปเป็น MIT · พร้อมทำงานบน Vercel
          </p>
        </div>
      </div>

      <div className="mb-4 grid gap-3 md:grid-cols-2">
        {publicEndpoints.map((e) => (
          <a
            className="surface group flex flex-col gap-2 p-5 transition-[box-shadow] hover:shadow-[0_0_0_1px_color-mix(in_oklab,var(--brand)_35%,transparent)]"
            href={e.example}
            key={e.path}
            rel="noreferrer"
            target="_blank"
          >
            <div className="flex items-center gap-2">
              <Method />
              <code className="font-mono text-sm">{e.path}</code>
              <ArrowUpRight
                aria-label={`เปิด ${e.path}`}
                className="ml-auto size-4 text-muted-foreground transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-foreground"
              />
            </div>
            <p className="text-muted-foreground text-sm">{e.description}</p>
            <code className="mt-1 truncate rounded-lg bg-foreground/[0.04] px-2.5 py-1.5 font-mono text-secondary-foreground text-xs">
              {e.example}
            </code>
          </a>
        ))}
      </div>

      <ApiKeyManager />

      <Panel className="mt-4">
        <PanelTitle
          action={<Chip>Clerk session / API key</Chip>}
          description="ยืนยันบัญชีด้วย Clerk session ในเว็บ หรือใช้ API key สำหรับโปรแกรมภายนอก"
          title="ข้อมูลบัญชีของฉัน"
        />
        <div className="mb-4 flex flex-wrap gap-2">
          {["/api/v1/me", "/api/v1/me/progress", "/api/v1/me/statistics", "/api/v1/me/export"].map(
            (path) => (
              <span
                className="inline-flex items-center gap-2 rounded-xl bg-foreground/[0.04] px-3 py-2 ring-1 ring-foreground/[0.06]"
                key={path}
              >
                <Method />
                <code className="font-mono text-sm">{path}</code>
              </span>
            ),
          )}
        </div>
        <CodeBlock title="account.ts">{`// ในเว็บที่เข้าสู่ระบบแล้ว
const response = await fetch('/api/v1/me/progress');
const { data, revision } = await response.json();

// ภายนอกเว็บ: ใช้ API key ของบัญชี
curl -H "Authorization: Bearer $KOTOBA_API_KEY" \\
  https://YOUR_DOMAIN/api/v1/me/export`}</CodeBlock>
        <SupportNote>
          PUT /api/v1/me/progress ใช้ If-Match จาก ETag ที่ได้จาก GET
          เพื่อป้องกันการเขียนทับข้อมูลจากอีกอุปกรณ์
        </SupportNote>
      </Panel>

      <Panel className="mt-4">
        <PanelTitle title="ตัวอย่างการเรียกใช้งาน" />
        <CodeBlock title="content.ts">{`const response = await fetch(
  '/api/v1/content?level=N5&limit=10'
);
const { data, total } = await response.json();
console.log(data, total);`}</CodeBlock>
        <SupportNote>
          API /me ใช้ Clerk session cookie หรือ API key ตามตัวอย่าง
          ข้อมูลที่ได้เป็นของบัญชีที่ยืนยันตัวตนเท่านั้น
        </SupportNote>
      </Panel>
    </>
  );
}
