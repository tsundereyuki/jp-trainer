"use client";

import { Check, ExternalLink, ShieldCheck } from "lucide-react";
import Badge from "@/components/smoothui/badge";
import { PageHeader, Panel } from "@/components/kotoba/ui";
import { books } from "@/lib/content";

const covers = ["あきこと\n友だち", "みんなの\n日本語 1"];

export default function BooksSection() {
  return (
    <>
      <PageHeader
        description="ติดตามข้อมูลหนังสือและสถานะการเชื่อมเนื้อหากับบทเรียน"
        eyebrow="แหล่งอ้างอิง"
        title="ชั้นหนังสืออ้างอิง"
      />
      <div className="grid gap-4 md:grid-cols-2">
        {books.map((b, i) => {
          const verified =
            b.status === "metadata-verified" || b.status === "user-confirmed";
          return (
            <article className="surface flex gap-5 p-5" key={b.isbn}>
              <div
                aria-hidden="true"
                className="flex aspect-[3/4] w-24 shrink-0 flex-col justify-between self-start rounded-md border border-l-4 border-l-primary bg-muted p-2.5 sm:w-28"
              >
                <span className="text-[11px] text-muted-foreground leading-4">หนังสืออ้างอิง</span>
                <strong
                  className="whitespace-pre-line font-jp font-semibold text-base leading-snug"
                  lang="ja"
                >
                  {covers[i % covers.length]}
                </strong>
                <span className="line-clamp-2 text-[11px] text-muted-foreground leading-4">{b.title}</span>
              </div>
              <div className="flex min-w-0 flex-col gap-1.5">
                <Badge variant={b.status === "metadata-verified" ? "success" : "default"}>
                  {verified && <Check className="size-3" />}
                  {b.status === "metadata-verified"
                    ? "ยืนยันข้อมูลบรรณานุกรม"
                    : "ยืนยันชื่อโดยผู้ใช้"}
                </Badge>
                <h2 className="type-card mt-1">{b.title}</h2>
                <p className="text-muted-foreground text-sm">ISBN {b.isbn}</p>
                <p className="text-muted-foreground text-sm">
                  {b.publisher ?? "ยังไม่มีข้อมูลสำนักพิมพ์"}
                </p>
                <p className="mt-2 inset-block p-3 text-foreground text-xs leading-relaxed">
                  {b.note}
                </p>
                {b.url && (
                  <a
                    className="text-link mt-1 w-fit"
                    href={b.url}
                    rel="noreferrer"
                    target="_blank"
                  >
                    ข้อมูลจากสำนักพิมพ์ <ExternalLink className="size-3.5" />
                  </a>
                )}
              </div>
            </article>
          );
        })}
      </div>
      <Panel className="mt-4 flex gap-4">
        <span className="grid size-10 shrink-0 place-items-center rounded-md bg-accent text-accent-foreground">
          <ShieldCheck className="size-5" />
        </span>
        <div>
          <h2 className="type-card">สถานะการนำเข้าเนื้อหา</h2>
          <p className="mt-1 text-muted-foreground text-sm leading-relaxed">
            บทเรียนและบทสนทนาที่ใช้งานอยู่เป็นเนื้อหาที่เขียนขึ้นใหม่สำหรับโครงการ
            (CC0) ไม่ใช่การคัดลอกหนังสือ
            ยังไม่มีการนำเข้าแบบฝึกหัดหรือไฟล์เสียงของหนังสือทั้งสอง ISBN
            การเชื่อมบทเรียนรายบทจะเพิ่มได้เมื่อมีสารบัญและเนื้อหาที่ได้รับอนุญาต
          </p>
        </div>
      </Panel>
    </>
  );
}
