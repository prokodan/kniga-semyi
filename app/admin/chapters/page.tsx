// /admin/chapters — главы сборщика книги 2.0 (#447, флаг book_assembler): что собрано, что отклонено проверками и почему,
// и «пробелы» — пустые must-пункты костяка раздела (их закроет интервью, 2c). Только команда: вход — наш ADMIN_PIN.
// Текстов глав и токенов семей здесь нет — статус, оценки и замечания проверок.
import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { Badge, Card, fmtTime, Notice, Section } from "@/components/admin/ui";
import { BLOCKS } from "@/content/questions/blocks";
import { COHERENCE_MIN, VOICE_MIN } from "@/lib/book/assemble/checks";
import { getDbOrNull } from "@/lib/db";
import { flag } from "@/lib/flags";
import type { BookChapter } from "@/lib/types";
import { isAdmin, isAdminConfigured } from "../ai/_lib/session";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Главы · админка · Книга семьи", robots: { index: false, follow: false } };

type Tone = "ok" | "near" | "over" | "off" | "info";
const STATUS: Record<BookChapter["status"], { label: string; tone: Tone }> = {
  assembling: { label: "собирается", tone: "near" },
  checking: { label: "ждёт оценщика", tone: "near" },
  translating: { label: "переводится", tone: "near" },
  ready: { label: "готова", tone: "ok" },
  rejected: { label: "отклонена проверками — показываем историями", tone: "over" },
  failed: { label: "не прошла — показываем историями", tone: "over" },
};

const pct = (n: unknown) => (typeof n === "number" ? `${Math.round(n * 100)} %` : "—");
const num = (n: unknown) => (typeof n === "number" ? n.toFixed(2) : "—");

export default async function ChaptersPage() {
  if (!isAdminConfigured() || !(await isAdmin())) redirect("/admin");
  const db = getDbOrNull();
  let rows: BookChapter[] = [];
  let error: string | null = null;
  const names = new Map<string, string>();
  const tellers = new Map<string, string>();
  if (db) {
    const res = await db.from("book_chapters").select("*").order("updated_at", { ascending: false }).limit(200);
    if (res.error) error = res.error.message;
    rows = (res.data ?? []) as BookChapter[];
    const fam = [...new Set(rows.map((r) => r.family_id))];
    const tel = [...new Set(rows.map((r) => r.storyteller_id))];
    if (fam.length) for (const f of ((await db.from("families").select("id, name").in("id", fam)).data ?? []) as { id: string; name: string }[]) names.set(f.id, f.name);
    if (tel.length) for (const t of ((await db.from("storytellers").select("id, name").in("id", tel)).data ?? []) as { id: string; name: string }[]) tellers.set(t.id, t.name);
  }
  const ru = rows.filter((r) => r.lang === "ru");
  const gaps = ru.filter((r) => r.gaps?.length);
  const blockRu = (b: string) => BLOCKS.find((x) => x.id === b)?.ru ?? b;

  return (
    <main className="mx-auto flex w-full max-w-3xl flex-col gap-4 p-4 text-ink">
      <h1 className="text-xl font-semibold">Главы сборщика</h1>
      <p className="text-sm text-muted">
        Глава = раздел карты жизни одним связным текстом (флаг <code className="font-mono">book_assembler</code>:{" "}
        {flag("book_assembler") ? "включён в этом окружении" : "здесь выключен — только семьям из «Семьи»"}). Собирается через ~10 минут после
        готовой истории. Порог «Голоса» — {pct(VOICE_MIN)}, «Связности» — {COHERENCE_MIN}. Показ на странице семьи и в PDF — #464.
      </p>
      <Link href="/admin" className="flex min-h-12 items-center rounded-button border border-line bg-paper px-4 text-sm">
        ← Пульт
      </Link>
      {!db ? <Notice tone="info">База не настроена — глав нет.</Notice> : null}
      {error ? <Notice tone="err">Не удалось прочитать главы: {error}. Если миграция ещё не применена — запустите migrate.</Notice> : null}

      <Section id="gaps" title={`Пробелы — пустые обязательные пункты (${gaps.reduce((n, r) => n + r.gaps.length, 0)})`} hint="Чего не хватает главе: интервью спросит об этом следующими вопросами.">
        {gaps.length === 0 ? <p className="text-sm text-muted">Пробелов нет.</p> : null}
        {gaps.map((r) => (
          <Card key={`gap-${r.id}`}>
            <p className="font-medium">
              {names.get(r.family_id) ?? r.family_id.slice(0, 8)} · {tellers.get(r.storyteller_id) ?? "рассказчик"} · «{blockRu(r.block)}»
            </p>
            <ul className="list-disc pl-5 text-sm">
              {r.gaps.map((g) => (
                <li key={g.item}>
                  <span className="font-mono">{g.item}</span> {g.title} <span className="text-muted">({g.questions.join(", ")})</span>
                </li>
              ))}
            </ul>
          </Card>
        ))}
      </Section>

      <Section id="chapters" title={`Главы (${rows.length})`} hint="Последние 200 строк book_chapters: русская сборка и переводы главы.">
        {rows.length === 0 ? <p className="text-sm text-muted">Глав пока нет.</p> : null}
        {rows.map((r) => {
          const s = r.scores as { voice?: { share?: number }; lengthRatio?: number; coherence?: { avg?: number; comment?: string }; names?: { flagged?: number }; models?: Record<string, string> };
          const fails = (r.checks ?? []).filter((c) => c.severity === "fail");
          const fixed = (r.checks ?? []).filter((c) => c.severity === "fixed");
          return (
            <Card key={r.id}>
              <p className="flex flex-wrap items-center gap-2">
                <span className="font-medium">
                  {names.get(r.family_id) ?? r.family_id.slice(0, 8)} · «{blockRu(r.block)}» · {r.lang}
                </span>
                <Badge tone={STATUS[r.status].tone}>{STATUS[r.status].label}</Badge>
              </p>
              <p className="text-sm text-muted">
                {tellers.get(r.storyteller_id) ?? "рассказчик"} · историй {r.story_order?.length ?? 0} · {fmtTime(r.updated_at)}
                {r.lang === "ru" ? ` · голос ${pct(s.voice?.share)} · длина ${num(s.lengthRatio)} · связность ${num(s.coherence?.avg)} · перечень имён ${s.names?.flagged ?? "—"}` : ""}
                {s.models ? ` · модели: ${Object.entries(s.models).map(([k, v]) => `${k} ${v}`).join(", ")}` : ""}
              </p>
              {r.title ? <p className="text-sm">Подзаголовок: «{r.title}»</p> : null}
              {s.coherence?.comment ? <p className="text-sm">Оценщик: {s.coherence.comment}</p> : null}
              {fails.length ? (
                <ul className="list-disc pl-5 text-sm text-seal">
                  {fails.map((c, i) => (
                    <li key={i}>
                      {c.check}: {c.detail}
                    </li>
                  ))}
                </ul>
              ) : null}
              {fixed.length ? <p className="text-sm text-muted">Исправлено без ИИ: {fixed.map((c) => c.detail).join("; ")}</p> : null}
            </Card>
          );
        })}
      </Section>
    </main>
  );
}
