// /admin/voice — #572 (флаг question_voice): озвучка вопросов интервью одним тёплым голосом. Только команда (ADMIN_PIN).
//  1. Голос: 4 кандидата × 3 одинаковых вопроса — Данил слушает и выбирает; выбор и стиль — в voice_settings, не в коде.
//  2. Студийная библиотека: все неизменные фразы интервью (вопросы банка v2, мостики, переспросы) × 3 дубля;
//     прослушать, выбрать дубль, «синтезировать заново». Продукт играет выбранный дубль.
//  3. Произношение слов семьи: форма для голоса у людей и мест словаря, «▶ послушать», правка.
//  4. Цена: ai_usage (шаги tts / pronounce).
// Окружение — то, где открыта страница: прод — база прода, превью / staging — база staging (у каждой своя библиотека).
import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { Badge, btnCls, btnGhostCls, Card, fmtUsd, inputCls, Notice, Section } from "@/components/admin/ui";
import { getAiMode } from "@/lib/ai";
import { getDbOrNull } from "@/lib/db";
import { usageEnv } from "@/lib/env";
import { flag } from "@/lib/flags";
import { CANDIDATE_VOICES, SAMPLE_QUESTIONS } from "@/lib/voice/settings";
import { getVoiceStore } from "@/lib/voice/store";
import { auditionView, libraryView } from "@/lib/voice/synth";
import { isAdmin, isAdminConfigured } from "../ai/_lib/session";
import { familiesWithWords, familyWordsView, voiceCost, type FamilyWithWords, type VoiceCost, type WordView } from "./_lib/data";
import { auditionsAction, chooseTakeAction, chooseVoiceAction, fillWordsAction, regenerateAction, saveStyleAction } from "./actions";
import { LibraryRunner } from "./_ui/LibraryRunner";
import { WordEditor } from "./_ui/WordEditor";

export const dynamic = "force-dynamic";
export const maxDuration = 60;
export const metadata: Metadata = { title: "Голос вопросов · админка · Книга семьи", robots: { index: false, follow: false } };

const KIND: Record<string, string> = { question: "вопрос", bridge: "мостик", reask: "переспрос", gentle: "бережно" };

export default async function VoicePage({ searchParams }: { searchParams: Promise<{ ok?: string; err?: string; family?: string }> }) {
  if (!isAdminConfigured() || !(await isAdmin())) redirect("/admin");
  const sp = await searchParams;
  const store = getVoiceStore();
  const db = getDbOrNull();
  const env = usageEnv();

  let error: string | null = null;
  let lib: Awaited<ReturnType<typeof libraryView>> | null = null;
  let auditions: Awaited<ReturnType<typeof auditionView>> = [];
  let families: FamilyWithWords[] = [];
  let words: WordView[] = [];
  let cost: VoiceCost | null = null;
  let takeUrls = new Map<string, string>();
  const family = sp.family && /^[0-9a-f-]{36}$/i.test(sp.family) ? sp.family : null;
  try {
    lib = await libraryView(store);
    auditions = await auditionView(store);
    const paths = lib.items.flatMap((i) => i.takes.filter((c) => c?.status === "ready" && c.path).map((c) => c!.path!));
    takeUrls = await store.signedUrls(paths);
    if (db) {
      families = await familiesWithWords(db);
      cost = await voiceCost(db, lib.spec.model);
    }
    if (family) words = await familyWordsView(store, family);
  } catch (e) {
    error = e instanceof Error ? e.message : String(e);
  }

  const items = lib?.items ?? [];
  const done = items.filter((i) => i.takes.length === 3 && i.takes.every((c) => c?.status === "ready")).length;
  const chosen = items.filter((i) => i.row?.chosen !== null && i.row?.chosen !== undefined).length;

  return (
    <main className="mx-auto flex min-h-dvh max-w-3xl flex-col gap-4 px-4 py-6">
      <header className="flex flex-col gap-1">
        <Link href="/admin" className="text-ink-soft underline-offset-4 hover:underline">
          ← Пульт
        </Link>
        <h1 className="font-serif text-3xl">Голос вопросов</h1>
        <p className="text-muted">
          Окружение: <b>{env}</b> · модель синтеза: <b>{lib?.spec.model ?? "—"}</b>
          {getAiMode() === "mock" ? " (заглушка: тихие файлы)" : ""} · флаг question_voice здесь{" "}
          {flag("question_voice") ? "включён всем" : "включён семьям из labs"}
        </p>
      </header>
      {sp.ok ? <Notice tone="ok">{sp.ok}</Notice> : null}
      {sp.err ? <Notice tone="err">{sp.err}</Notice> : null}
      {error ? <Notice tone="err">Не удалось прочитать данные озвучки: {error}</Notice> : null}

      <Section
        id="voice"
        title="1. Голос"
        hint="Каждый кандидат читает три одинаковых вопроса: обычный, с местом и бережный. Выбор хранится в настройке, не в коде; смена голоса или стиля — новая библиотека."
      >
        <Card>
          <p>
            Сейчас: <b>{lib?.spec.voice ?? "—"}</b>
          </p>
          <form action={saveStyleAction} className="mt-2 flex flex-col gap-2">
            <label className="text-sm text-muted" htmlFor="style">
              Инструкция стиля для голоса
            </label>
            <textarea id="style" name="style" className={`${inputCls} min-h-24 py-2`} defaultValue={lib?.spec.style ?? ""} maxLength={600} />
            <button type="submit" className={btnGhostCls}>
              Сохранить стиль
            </button>
          </form>
        </Card>
        <form action={auditionsAction}>
          <button type="submit" className={btnCls}>
            Синтезировать пробы ({CANDIDATE_VOICES.length} × {SAMPLE_QUESTIONS.length})
          </button>
        </form>
        {auditions.map((a) => (
          <Card key={a.voice}>
            <div className="flex flex-wrap items-center justify-between gap-2">
              <p className="font-medium">
                {a.voice} <span className="text-muted">— {a.note}</span> {lib?.spec.voice === a.voice ? <Badge tone="ok">выбран</Badge> : null}
              </p>
              {lib?.spec.voice !== a.voice ? (
                <form action={chooseVoiceAction}>
                  <input type="hidden" name="voice" value={a.voice} />
                  <button type="submit" className={btnGhostCls}>
                    Выбрать этот голос
                  </button>
                </form>
              ) : null}
            </div>
            <ol className="mt-2 flex flex-col gap-2">
              {a.items.map((it, i) => (
                <li key={i} className="flex flex-col gap-1">
                  <span className="text-sm">{it.text}</span>
                  {it.url ? (
                    <audio controls preload="none" src={it.url} className="w-full" />
                  ) : (
                    <span className="text-sm text-muted">{it.status === "failed" ? `не вышло: ${it.error ?? ""}` : it.status === "pending" ? "синтезируется…" : "ещё нет пробы"}</span>
                  )}
                </li>
              ))}
            </ol>
          </Card>
        ))}
      </Section>

      <Section
        id="library"
        title="2. Студийная библиотека"
        hint="Все фразы, которые интервью говорит одинаково для всех: вопросы банка v2 (и v1), мостики, переходы, бережные приписки, переспросы. Каждая — 3 дубля; продукт играет выбранный (не выбран — первый). Фраз с именами здесь нет — их синтез живой."
      >
        <p>
          Фраз: <b>{items.length}</b> · готовы все 3 дубля: <b>{done}</b> · дубль выбран: <b>{chosen}</b>
        </p>
        <LibraryRunner env={env} remaining={items.length - done} />
        <div className="flex flex-col gap-2">
          {items.map((it) => (
            <Card key={it.key} id={`t-${it.key}`}>
              <p className="text-sm text-muted">
                {KIND[it.kind] ?? it.kind} · {it.ref}
              </p>
              <p>{it.text}</p>
              {it.takes.length ? (
                <form action={chooseTakeAction} className="mt-2 flex flex-col gap-2">
                  <input type="hidden" name="key" value={it.key} />
                  {it.takes.map((c, i) => (
                    <label key={i} className="flex min-h-12 flex-wrap items-center gap-2">
                      <input type="radio" name="take" value={i} defaultChecked={(it.row?.chosen ?? 0) === i} className="size-5" />
                      <span className="w-16 text-sm">Дубль {i + 1}</span>
                      {c?.status === "ready" && c.path && takeUrls.get(c.path) ? (
                        <audio controls preload="none" src={takeUrls.get(c.path)} className="min-w-0 flex-1" />
                      ) : (
                        <span className="text-sm text-muted">{c?.status === "failed" ? "не вышло" : c?.status === "pending" ? "синтезируется…" : "нет"}</span>
                      )}
                    </label>
                  ))}
                  <div className="flex flex-wrap gap-2">
                    <button type="submit" className={btnGhostCls}>
                      Выбрать дубль
                    </button>
                  </div>
                </form>
              ) : (
                <p className="text-sm text-muted">Дублей ещё нет — «Сгенерировать библиотеку».</p>
              )}
              <form action={regenerateAction} className="mt-2">
                <input type="hidden" name="key" value={it.key} />
                <button type="submit" className={btnGhostCls}>
                  Синтезировать заново
                </button>
              </form>
            </Card>
          ))}
        </div>
      </Section>

      <Section
        id="words"
        title="3. Произношение имён и мест"
        hint="Форма для голоса у слов словаря семьи: сначала правило по буквам (ү→у, ө→о, қ→к…), потом ударение шагом ИИ. На экране — исходное написание. Ударение — плюсом после гласной: «Уштобе+» → «Уштобе́»."
      >
        <form className="flex flex-wrap gap-2" method="get" action="/admin/voice#words">
          <select name="family" className={`${inputCls} max-w-md flex-1`} defaultValue={family ?? ""}>
            <option value="">Выберите семью</option>
            {families.map((f) => (
              <option key={f.id} value={f.id}>
                {f.name} · слов: {f.words}
              </option>
            ))}
          </select>
          <button type="submit" className={btnGhostCls}>
            Показать
          </button>
        </form>
        {family ? (
          <>
            <form action={fillWordsAction}>
              <input type="hidden" name="family" value={family} />
              <button type="submit" className={btnCls}>
                Заполнить произношение (правило + ударение ИИ)
              </button>
            </form>
            <Card>
              {words.length ? (
                words.map((w) => <WordEditor key={w.word} family={family} word={w.word} say={w.say} source={w.source} />)
              ) : (
                <p className="text-muted">В словаре семьи пока нет людей и мест.</p>
              )}
            </Card>
          </>
        ) : null}
      </Section>

      <Section id="cost" title="4. Цена" hint="По ai_usage за 60 дней (шаги tts и pronounce, только удачные вызовы). Библиотека и пробы — вызовы без семьи, живой синтез — с семьёй.">
        {cost ? (
          <Card>
            <ul className="flex flex-col gap-1">
              <li>
                Библиотека и пробы: <b>{fmtUsd(cost.libraryUsd)}</b> за {cost.libraryCalls} вызовов
                {cost.libraryEstimateUsd !== null ? ` · оценка по длительности дублей (${Math.round(cost.librarySeconds)} с): ${fmtUsd(cost.libraryEstimateUsd)}` : ""}
              </li>
              <li>
                Живой синтез и ударения: <b>{fmtUsd(cost.liveUsd)}</b> за {cost.liveCalls} вызовов у {cost.families} семей
              </li>
              <li>
                Живая фраза в среднем: <b>{cost.perLivePhraseUsd === null ? "—" : fmtUsd(cost.perLivePhraseUsd)}</b> · интервью из 40 вопросов, если
                все живые: <b>{cost.perInterviewMaxUsd === null ? "—" : fmtUsd(cost.perInterviewMaxUsd)}</b>
              </li>
            </ul>
            <p className="mt-2 text-sm text-muted">Цены моделей — lib/ai/config.ts (PRICING). Gemini в /admin/ai отмечен бесплатным — цена 0.</p>
          </Card>
        ) : (
          <p className="text-muted">База не настроена — расхода нет.</p>
        )}
      </Section>
    </main>
  );
}
