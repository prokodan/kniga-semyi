// /admin/chapters/relayout (#2012) — пересборка готовых книг по списку. Книги, собранные до правила «кусок рассказа
// переезжает, только если понятен без соседей», сами не меняются: выбираем семьи, смотрим «было — стало» и только потом
// нажимаем «Пересобрать». Открытие страницы ничего не пишет и ИИ не зовёт. Только команда: вход — наш ADMIN_PIN.
// Приватность, как на /admin/chapters: тексты — только у демо и раскрытых семей, у остальных — числа и названия глав.
import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { Badge, btnCls, btnGhostCls, Card, Notice, Section } from "@/components/admin/ui";
import { ActionForm, SubmitButton } from "@/components/ui/form";
import type { RelayoutChapter, RelayoutTo } from "@/lib/book/assemble/relayout";
import { adminChapters } from "@/lib/db/admin";
import { bookRepoOrNull } from "@/lib/db/book";
import { canSeeFamily, familyTitle, HIDDEN_TEXT, tellerTitle } from "@/lib/privacy/label";
import { adminPrivacyFor, LOG_FAILED_NOTE } from "../../_lib/reads";
import { isAdminConfigured, isLab } from "../../ai/_lib/session";
import { familyOptions, type FamilyOption } from "../_lib/assemble-now";
import { relayoutAction } from "./actions";
import { pickFamilies, PLAN_FAMILIES, plansOf, type FamilyPlan } from "./_lib/plans";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Пересборка книг по списку · админка · Книга семьи", robots: { index: false, follow: false } };

const PATH = "/admin/chapters/relayout";
type Query = { family?: string | string[]; to?: string; ok?: string; err?: string };

export default async function RelayoutPage({ searchParams }: { searchParams: Promise<Query> }) {
  if (!isAdminConfigured() || !(await isLab())) redirect("/admin");
  const sp = await searchParams;
  const to: RelayoutTo = sp.to === "old" ? "old" : "new";
  const picked = pickFamilies(sp.family);
  const db = adminChapters();
  const repo = bookRepoOrNull();
  const privacy = await adminPrivacyFor("chapters");
  let options: FamilyOption[] = [];
  let plans: FamilyPlan[] = [];
  let error = false;
  const seen = new Set<string>();
  const titles = new Map<string, string>();
  const tellers = new Map<string, string>();
  if (db && repo) {
    try {
      options = (await familyOptions(db, privacy)).filter((f) => f.ready > 0);
      if (picked.length) {
        for (const f of await db.familyRefs(picked)) {
          titles.set(f.id, familyTitle(f, privacy.revealed, privacy.salt));
          if (canSeeFamily(f, privacy.revealed)) seen.add(f.id);
        }
        plans = await plansOf(repo, picked.filter((id) => titles.has(id)), to);
        for (const t of await db.tellerNames(plans.flatMap((p) => p.tellers.map((x) => x.storytellerId)))) tellers.set(t.id, t.name);
      }
    } catch (e) {
      console.error("[admin/chapters/relayout]", e instanceof Error ? e.message : e);
      error = true;
    }
  }

  return (
    <main className="mx-auto flex w-full max-w-3xl flex-col gap-4 p-4 text-ink">
      <h1 className="text-xl font-semibold">Пересборка книг по списку</h1>
      <p className="text-sm text-muted">
        Кусок рассказа теперь переезжает в другую главу, только если без соседей понятно, кто, когда и о чём. Готовые книги сами не меняются. Выберите семьи,
        посмотрите, что изменится, и нажмите «Пересобрать» у нужной книги.
      </p>
      <Link href="/admin/chapters" className="flex min-h-12 items-center rounded-button border border-line bg-paper px-4 text-sm">
        ← Проверка глав и сказок
      </Link>
      {!db || !repo ? <Notice tone="info">База не настроена, книг нет.</Notice> : null}
      {privacy.logFailed ? <Notice tone="err">{LOG_FAILED_NOTE}</Notice> : null}
      {error ? <Notice tone="err">Не удалось прочитать книги. Обновите страницу через минуту.</Notice> : null}
      {sp.ok ? <Notice tone="ok">{sp.ok}</Notice> : null}
      {sp.err ? <Notice tone="err">{sp.err}</Notice> : null}

      <Section id="list" title="Какие книги проверить" hint={`До ${PLAN_FAMILIES} семей за раз. Просмотр ничего не меняет и не стоит денег.`}>
        {options.length === 0 ? (
          <p className="text-sm text-muted">Семей с готовыми главами нет.</p>
        ) : (
          <form action={PATH} method="get" className="flex flex-col gap-3">
            {options.map((f) => (
              <label key={f.id} className="flex min-h-12 items-center gap-3 text-sm">
                <input type="checkbox" name="family" value={f.id} defaultChecked={picked.includes(f.id)} className="size-5 accent-seal" />
                <span>
                  {f.name} · готовых глав {f.ready}, историй {f.stories}
                </span>
              </label>
            ))}
            <button type="submit" className={btnCls}>
              Показать «было и стало»
            </button>
            <button type="submit" name="to" value="old" className={btnGhostCls}>
              Показать возврат к прежней раскладке
            </button>
          </form>
        )}
      </Section>

      {plans.map((p) => (
        <Section key={p.familyId} id={p.familyId} title={titles.get(p.familyId) ?? ""} hint={to === "old" ? "Возврат к прежней раскладке: куски встанут туда, где стояли до правила." : undefined}>
          {p.tellers.length === 0 ? <p className="text-sm text-muted">Собранных глав нет.</p> : null}
          {p.tellers.map((t) => (
            <Card key={t.storytellerId}>
              <p className="flex flex-wrap items-center gap-2">
                <span className="font-medium">{tellerTitle(tellers.get(t.storytellerId), seen.has(p.familyId))}</span>
                <Badge tone={t.changed.length ? "near" : "ok"}>{t.changed.length ? `изменится глав: ${t.changed.length} из ${t.chapters}` : "ничего не изменится"}</Badge>
              </p>
              {t.changed.map((c) => (
                <Chapter key={c.key.block} c={c} open={seen.has(p.familyId)} />
              ))}
              {t.busy ? <p className="text-sm text-muted">Глава этой книги сейчас собирается. Обновите страницу через несколько минут.</p> : null}
              {t.changed.length && !t.busy ? (
                <ActionForm action={relayoutAction} className="mt-2 flex flex-col gap-3 border-t border-line pt-3">
                  <input type="hidden" name="family" value={p.familyId} />
                  <input type="hidden" name="teller" value={t.storytellerId} />
                  <input type="hidden" name="to" value={to} />
                  <label className="flex min-h-12 items-center gap-3 text-sm">
                    <input type="checkbox" name="sure" required className="size-5 accent-seal" />
                    <span>«Было и стало» посмотрел. Пока главы собираются, семья видит в них рассказы; сборка тратит деньги на ИИ.</span>
                  </label>
                  <SubmitButton className={btnCls}>
                    {to === "old" ? "Вернуть прежнюю раскладку" : "Пересобрать"}
                  </SubmitButton>
                </ActionForm>
              ) : null}
            </Card>
          ))}
        </Section>
      ))}
    </main>
  );
}

function Chapter({ c, open }: { c: RelayoutChapter; open: boolean }) {
  return (
    <div className="mt-2 flex flex-col gap-1 border-t border-line pt-3 text-sm">
      <p className="font-medium">«{c.title}»</p>
      <p className="text-muted">
        Уйдёт кусков: {c.gone.length} · придёт: {c.came.length}
        {c.edits ? ` · правок семьи: ${c.edits}, они сохранятся, семья увидит пометку «проверьте»` : ""}
        {c.now ? "" : " · своих рассказов в главе не останется, она исчезнет из книги"}
      </p>
      {!open ? <p className="text-muted">Тексты: {HIDDEN_TEXT}</p> : null}
      {open ? (
        <>
          <ul className="list-disc pl-5">
            {c.gone.map((m, i) => (
              <li key={`gone-${i}`}>
                Уйдёт в «{m.chapter}»: {m.text}
              </li>
            ))}
            {c.came.map((m, i) => (
              <li key={`came-${i}`}>
                Придёт из «{m.chapter}»: {m.text}
              </li>
            ))}
          </ul>
          <Text title="Было: текст главы сейчас" text={c.shown ?? c.was} />
          <Text title="Стало: рассказы, из которых соберётся глава" text={c.now} />
        </>
      ) : null}
    </div>
  );
}

function Text({ title, text }: { title: string; text: string }) {
  return (
    <details>
      <summary className="flex min-h-12 cursor-pointer items-center underline-offset-4 hover:underline">{title}</summary>
      <p className="whitespace-pre-line">{text || "Пусто"}</p>
    </details>
  );
}
