// /admin/voice — #572: озвучка вопросов интервью одним тёплым голосом. Только команда (ADMIN_PIN).
//  1. Голос ([А4]): основная база — женский голос, диктор аудиокниги — мужской или женский. Выбора моделей нет; сохранённые
//     настройки (voice_settings) звучат как прежде.
//  2. Студийная библиотека: все неизменные фразы интервью (вопросы банка v2, мостики, переспросы) × 3 дубля;
//     прослушать, выбрать дубль, «синтезировать заново». Продукт играет выбранный дубль, не выбран — лучший ([А4]). Генерация — на сервере
//     (#578: «Запустить на сервере» или workflow voice-library), вкладка не нужна.
//  3. Произношение слов семьи: форма для голоса у людей и мест словаря, «▶ послушать», правка.
//  4. Цена: ai_usage (шаги tts / pronounce).
// Л3c: библиотека — на пяти языках (ru, kk, ko, en, uk). Раздел 2 — страница прослушивания: фильтр по языку и слою
// (?lang=ko&layer=question), «▶ подряд» по показанным фразам и «👎 плохо» → карточка в «Решениях» (/admin/languages/decisions).
// Окружение — то, где открыта страница: прод — база прода, превью / staging — база staging (у каждой своя библиотека).
import { Suspense, type ReactNode } from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { audiobookSetting } from "@/lib/audiobook/synth";
import { FEMALE_VOICE, NARRATORS, type AudiobookVoiceSetting } from "@/lib/audiobook/narrator";
import { Badge, btnCls, btnGhostCls, Card, fmtUsd, inputCls, Notice, Section } from "@/components/admin/ui";
import { ActionForm, SubmitButton } from "@/components/ui/form";
import { getAiMode } from "@/lib/ai";
import { adminVoice } from "@/lib/db/admin";
import { usageEnv } from "@/lib/env";
import { clipProvider, comparePairs, providerLabel, routeLabel } from "@/lib/voice/compare";
import { getLibraryJob, jobView, ttsFirstProvider, ttsOnVertex, type JobView } from "@/lib/voice/library-job";
import { voiceUnity } from "@/lib/voice/unity";
import { isSyncFiller, splitSyncFillers } from "@/lib/voice/library-texts";
import { PHRASE_LANGS } from "@/lib/interview/phrases";
import { summarizeEvents, summarizeStages, summarizeSync, SYNTH_TARGET, type EventSummary, type SyncSummary } from "@/lib/voice/metrics";
import { isPruned, isTidied } from "@/lib/voice/prune";
import { realModel } from "@/lib/voice/synth";
import { getVoiceStore } from "@/lib/voice/store";
import { fileOf, libraryView } from "@/lib/voice/synth";
import { isLab, isAdminConfigured } from "../ai/_lib/session";
import { familiesWithWords, familyWordsView, hasOldFiles, voiceCost, type FamilyWithWords, type VoiceCost, type WordView } from "./_lib/data";
import { playingIndex } from "@/lib/voice/best-take";
import { canVouch, checkHeard, checkReason, isListen } from "@/lib/voice/check";
import { issueLabels, JUDGE_LOW } from "@/lib/voice/judge";
import { BAD_MARKS, filterItems, filterQuery, hasByEar, hasFailedCheck, hasLowJudge, LISTEN_LANG_NAMES, LISTEN_LAYERS, listenCounts, listenFilter } from "./_lib/listen";
import { fillWordsAction, markBadAction, regenerateAction, saveNarratorAction, saveStyleAction, soundsRightAction, upgradeAudioAction } from "./actions";
import { LibraryRunner } from "./_ui/LibraryRunner";
import { PlayQueue } from "./_ui/PlayQueue";
import { ResynthRunner } from "./_ui/ResynthRunner";
import { ServerRunner } from "./_ui/ServerRunner";
import { TakePicker } from "./_ui/TakePicker";
import { WordEditor } from "./_ui/WordEditor";
import { HIDDEN_TEXT } from "@/lib/privacy/label";
import { adminPrivacyFor, LOG_FAILED_NOTE } from "../_lib/reads";

export const dynamic = "force-dynamic";
export const maxDuration = 60;
export const metadata: Metadata = { title: "Голос вопросов · админка · Книга семьи", robots: { index: false, follow: false } };

const KIND: Record<string, string> = {
  question: "вопрос",
  bridge: "мостик",
  reask: "переспрос",
  gentle: "бережно",
  filler: "фраза-ожидание",
  ack: "отклик после ответа",
  neutral: "нейтральный мостик",
};
const KIND_EVENT: Record<string, string> = { library: "из библиотеки", live: "живой синтез", mixed: "библиотека + живое" };
const REASON: Record<string, string> = { timeout: "синтез не готов за 8 с", failed: "синтез упал", network: "файл не скачался", error: "ошибка" };

/**
 * #1728: фраз библиотеки больше 1300 (шесть языков), у каждой две формы, список и три дубля. Данные страницы для React шли одним
 * куском после всей разметки: пока браузер не нарисует последнюю карточку, не работала ни одна кнопка («Сохранить» у слова семьи).
 * Карточки отдаём кусками и после остальной страницы: она приходит и оживает, не дожидаясь библиотеки.
 */
const CARDS_AT_ONCE = 20;

/** Пауза перед куском, мс: первый ждёт, пока уйдёт остальная страница, дальше куски идут по очереди (вся библиотека — ≈ 0,8 с) */
const CARDS_WAIT = { first: 100, step: 10 };

async function LaterCards<T>({ list, turn, card }: { list: readonly T[]; turn: number; card: (item: T) => ReactNode }) {
  await new Promise((next) => setTimeout(next, CARDS_WAIT.first + turn * CARDS_WAIT.step));
  return <>{list.map(card)}</>;
}

/** Перцентиль отсортированного массива */
const pct = (sorted: readonly number[], q: number) => sorted[Math.min(sorted.length - 1, Math.floor(q * sorted.length))]!;

export default async function VoicePage({ searchParams }: { searchParams: Promise<{ ok?: string; err?: string; family?: string; lang?: string; layer?: string; check?: string; ear?: string; judge?: string; sort?: string }> }) {
  if (!isAdminConfigured() || !(await isLab())) redirect("/admin");
  const sp = await searchParams;
  const store = getVoiceStore();
  const db = adminVoice();
  const env = usageEnv();

  let error: string | null = null;
  let lib: Awaited<ReturnType<typeof libraryView>> | null = null;
  let narrator: AudiobookVoiceSetting | null = null;
  let families: FamilyWithWords[] = [];
  let words: WordView[] = [];
  let cost: VoiceCost | null = null;
  let takeUrls = new Map<string, string>();
  const share = new Map<number, EventSummary>();
  const stages = new Map<number, ReturnType<typeof summarizeStages>>();
  const syncs = new Map<number, SyncSummary>(); // U2 (флаг voice_sync)
  let synthMs: number[] = [];
  let job: JobView | null = null;
  const family = sp.family && /^[0-9a-f-]{36}$/i.test(sp.family) ? sp.family : null;
  // А1е: слова словаря (имена людей, места) — только демо и раскрытым в /admin/families семьям
  const privacy = await adminPrivacyFor("voice", { only: family ? [family] : [] });
  let familyOpen = false;
  try {
    lib = await libraryView(store);
    narrator = await audiobookSetting(store);
    const files = lib.items.flatMap((i) => i.takes.flatMap((c) => (c?.status === "ready" ? [fileOf(c)].filter((f) => f !== null) : [])));
    takeUrls = await store.urls(files);
    if (db) {
      families = await familiesWithWords(db, privacy);
      cost = await voiceCost(db, lib.spec.model);
    }
    familyOpen = Boolean(family && (families.find((f) => f.id === family)?.open || privacy.revealed.has(family.toLowerCase())));
    if (family && familyOpen) words = await familyWordsView(store, family);
    for (const d of [7, 30]) {
      const rows = await store.eventRows(d);
      share.set(d, summarizeEvents(rows));
      stages.set(d, summarizeStages(rows));
      syncs.set(d, summarizeSync(rows));
    }
    synthMs = await store.liveSynthMs(7);
    job = await jobView(await getLibraryJob(store), store);
  } catch (e) {
    error = e instanceof Error ? e.message : String(e);
  }

  const oldFiles = await hasOldFiles(store); // #2065
  const items = lib?.items ?? [];
  const chosenModel = lib ? realModel(lib.spec.model) : "—";
  const done = items.filter((i) => i.takes.length === 3 && (i.takes.every((c) => c?.status === "ready") || isTidied(i.lang, i.takes))).length;
  const chosen = items.filter((i) => i.row?.chosen !== null && i.row?.chosen !== undefined).length;
  // #632: фразы, где рядом лежат дубли прежнего ключа и Vertex, — послушать и сравнить
  const pairs = comparePairs(items);
  // Каким путём идёт синтез сейчас (маршрут tts роутера ИИ): через Vertex или через ключ Gemini API
  const mock = getAiMode() === "mock";
  const route = routeLabel({ mock, vertex: mock || !lib ? false : await ttsOnVertex(chosenModel) });
  // #762 «Единый голос»: играющие дубли библиотеки сделаны тем же голосом и путём, каким сейчас идёт живой синтез
  const unity = lib ? voiceUnity(items, lib.spec, await ttsFirstProvider(lib.spec.model)) : null;

  // Л3c: фильтр «язык × слой» — только что показано в разделе 2 (счётчики, «единый голос», сравнение — по всей библиотеке)
  const filter = listenFilter(sp);
  const filtered = Boolean(filter.lang || filter.layer || filter.failedCheck || filter.byEar || filter.lowJudge || filter.worstFirst);
  const shown = filterItems(items, filter);
  const counts = listenCounts(items);
  const failedChecks = items.filter(hasFailedCheck).length;
  const byEar = items.filter(hasByEar).length;
  const lowJudges = items.filter(hasLowJudge).length; // Г4
  const query = filterQuery(filter);
  /** Файл дубля, который играет продукт: выбранный, не выбран — лучший */
  const playingUrl = (it: (typeof items)[number]) => {
    const c = it.takes[playingIndex(it.row?.chosen, it.takes)];
    return c?.status === "ready" && c.path ? (takeUrls.get(c.path) ?? null) : null;
  };
  // #776: новые фразы-ожидания очереди звука (ref wait:N) — отдельной группой
  const groups = splitSyncFillers(shown);
  const itemCard = (it: (typeof items)[number]) => (
    <Card key={it.key} id={`t-${it.key}`}>
      <p className="text-sm text-muted">
        {isSyncFiller(it) ? "новая фраза-ожидание (voice_sync)" : (KIND[it.kind] ?? it.kind)} · {it.ref}
        {it.lang ? ` · ${LISTEN_LANG_NAMES[it.lang]}` : ""}
      </p>
      <p lang={it.lang ?? "ru"}>{it.text}</p>
      {it.takes.length ? (
        <TakePicker
          onVouch={soundsRightAction}
          textKey={it.key}
          chosen={it.row?.chosen ?? null}
          best={playingIndex(null, it.takes)}
          takes={it.takes.map((c) => ({
            status: isPruned(c) ? "pruned" : c?.status === "ready" || c?.status === "failed" || c?.status === "pending" ? c.status : "none",
            url: c?.status === "ready" && c.path ? (takeUrls.get(c.path) ?? null) : null,
            via: c?.status === "ready" ? providerLabel(c) : null,
            viaKey: clipProvider(c),
            check: c?.check_status ? { status: isListen(c) ? ("listen" as const) : c.check_status, reason: checkReason(c.check_note), heard: checkHeard(c.check_note), vouch: canVouch(c) } : null,
            // Г4: оценка «звучит как носитель» и значки проблем (пояснения судьи — во всплывающей подсказке)
            judge:
              typeof c?.judge_native === "number"
                ? { native: c.judge_native, low: c.judge_native <= JUDGE_LOW, issues: issueLabels(c.judge_issues), notes: (c.judge_issues ?? []).map((i) => i.note).filter(Boolean).join("; ") }
                : null,
          }))}
        />
      ) : (
        <p className="text-sm text-muted">Вариантов ещё нет — «Запустить на сервере».</p>
      )}
      <ActionForm action={regenerateAction} className="mt-2">
        <input type="hidden" name="key" value={it.key} />
        <SubmitButton className={btnGhostCls}>
          Озвучить заново
        </SubmitButton>
      </ActionForm>
      {/* Л3c: «плохо» → находка «голос» → карточка в «Решениях»; фильтр страницы сохраняется */}
      <ActionForm action={markBadAction} className="mt-2 flex flex-wrap items-center gap-2" data-bad-form={it.key}>
        <input type="hidden" name="key" value={it.key} />
        {Object.entries(query).map(([k, v]) => (
          <input key={k} type="hidden" name={k} value={v} />
        ))}
        <select name="mark" defaultValue="bad" aria-label="Что не так с голосом" className={`${inputCls} max-w-56`}>
          {Object.entries(BAD_MARKS).map(([k, label]) => (
            <option key={k} value={k}>
              {label}
            </option>
          ))}
        </select>
        <SubmitButton busy="save" className={btnGhostCls}>
          👎 Плохо — в «Решения»
        </SubmitButton>
      </ActionForm>
    </Card>
  );

  const cards = (list: typeof items) =>
    Array.from({ length: Math.ceil(list.length / CARDS_AT_ONCE) }, (_, i) => {
      const part = list.slice(i * CARDS_AT_ONCE, (i + 1) * CARDS_AT_ONCE);
      return (
        <Suspense key={part[0]!.key} fallback={null}>
          <LaterCards list={part} turn={i} card={itemCard} />
        </Suspense>
      );
    });

  return (
    <main className="mx-auto flex min-h-dvh max-w-3xl flex-col gap-4 px-4 py-6">
      <header className="flex flex-col gap-1">
        <h1 className="font-serif text-3xl">Голос вопросов</h1>
        <p className="text-muted">
          Окружение: <b>{env}</b> · модель синтеза: <b>{lib?.spec.model ?? "—"}</b>
          {getAiMode() === "mock" ? " (заглушка: тихие файлы)" : ""}
        </p>
        {unity ? (
          <div id="unity" data-unity={unity.ok ? "ok" : "mismatch"} className="flex flex-col gap-2">
            <p>
              Единый голос: <b className={unity.ok ? "" : "text-danger"}>{unity.ok ? "✓" : "✗"}</b>{" "}
              {unity.ok ? (
                <>
                  все фразы библиотеки ({unity.checked}) звучат так же, как выбрано ниже: <b>{lib?.spec.voice}</b> · {chosenModel}
                  {unity.providerName ? ` · путь синтеза: ${unity.providerName}` : ""}
                </>
              ) : (
                <>
                  фраз библиотеки, которые звучат не так, как выбрано ниже (<b>{lib?.spec.voice}</b> · {chosenModel}
                  {unity.providerName ? ` · путь синтеза: ${unity.providerName}` : ""}): <b>{unity.mismatched.length}</b> из {unity.checked}
                </>
              )}
              {unity.missing ? ` · без готового варианта: ${unity.missing} (звучат живым синтезом — тем же голосом)` : ""}
            </p>
            {!unity.ok ? (
              <>
                <details>
                  <summary className="min-h-12 cursor-pointer py-3">Какие фразы надо озвучить заново ({unity.mismatched.length})</summary>
                  <ul className="flex flex-col gap-1 text-sm">
                    {unity.mismatched.map((m) => (
                      <li key={m.key} data-unity-item={m.key}>
                        <a href={`#t-${m.key}`} className="underline underline-offset-4">
                          {m.text}
                        </a>{" "}
                        <span className="text-muted">
                          — играет вариант {m.take}: {m.reasons.join(", ")}
                        </span>
                      </li>
                    ))}
                  </ul>
                </details>
              </>
            ) : null}
            <ResynthRunner
              mismatched={unity.mismatched.length}
              initial={job}
              costUsd={cost?.libraryEstimateUsd && items.length ? (cost.libraryEstimateUsd / items.length) * unity.mismatched.length : null}
            />
          </div>
        ) : null}
      </header>
      {privacy.logFailed ? <Notice tone="err">{LOG_FAILED_NOTE}</Notice> : null}
      {sp.ok ? <Notice tone="ok">{sp.ok}</Notice> : null}
      {sp.err ? <Notice tone="err">{sp.err}</Notice> : null}
      {error ? <Notice tone="err">Не удалось прочитать данные озвучки: {error}</Notice> : null}

      <Section
        id="voice"
        title="1. Голос"
        hint="Вопросы интервью звучат одним женским голосом. Диктор аудиокниги — мужской или женский."
      >
        <Card>
          <h3 className="font-medium">Основная база — женский голос</h3>
          <p>
            Сейчас: <b>{lib?.spec.voice ?? "—"}</b> · {chosenModel}
            {lib ? (
              <>
                {" "}
                · синтез: <b data-route-now={route.key}>{route.text}</b>
              </>
            ) : null}
          </p>
          <p data-voice-scope>Этим голосом звучат и фразы библиотеки, и вопросы, которые ИИ пишет на ходу.</p>
          <ActionForm action={saveStyleAction} className="mt-2 flex flex-col gap-2">
            <label className="text-sm text-muted" htmlFor="style">
              Инструкция стиля. Смена стиля — новая библиотека: все фразы синтезируются заново.
            </label>
            <textarea id="style" name="style" className={`${inputCls} min-h-24 py-2`} defaultValue={lib?.spec.style ?? ""} maxLength={600} />
            <label className="flex min-h-12 items-center gap-3">
              <input type="checkbox" name="confirm" value="yes" required className="size-6 shrink-0" />
              <span data-voice-style-cost>
                Да, озвучить заново все фразы: {items.length} × 3 варианта{cost?.libraryEstimateUsd ? `, примерно ${fmtUsd(cost.libraryEstimateUsd)}` : ""}
              </span>
            </label>
            <SubmitButton busy="save" className={btnGhostCls}>
              Сохранить стиль
            </SubmitButton>
          </ActionForm>
        </Card>
        {narrator ? (
          <Card>
            <h3 className="font-medium">Диктор аудиокниги — мужской или женский</h3>
            <ActionForm action={saveNarratorAction} className="mt-2 flex flex-col gap-1" data-narrator={narrator.narrator ?? "auto"}>
              {NARRATORS.map((n) => (
                <label key={n} className="flex min-h-12 items-center gap-2">
                  <input type="radio" name="narrator" value={n} defaultChecked={(narrator.narrator ?? "auto") === n} className="size-5 shrink-0" />
                  {n === "auto"
                    ? "По рассказчику: рассказчица — женский, рассказчик — мужской"
                    : n === "f"
                      ? `Женский — ${FEMALE_VOICE}`
                      : `Мужской — ${narrator.maleVoice}`}
                </label>
              ))}
              <p className="text-sm text-muted">Голос закрепляется за книгой при первой сборке: начатые и готовые аудиокниги не меняются.</p>
              <label className="flex min-h-12 items-center gap-3">
                <input type="checkbox" name="confirm" value="yes" required className="size-6 shrink-0" />
                Да, этим голосом зазвучат все новые аудиокниги у всех семей
              </label>
              <SubmitButton busy="save" className={btnGhostCls}>
                Сохранить диктора
              </SubmitButton>
            </ActionForm>
          </Card>
        ) : null}
        <p className="text-sm text-muted">
          Каждый файл проходит студийную обработку: тишина по краям срезается, громкость выравнивается,
          края — плавные 15 мс, итог — MP3 64 кбит/с моно 24 кГц (≈ 8 КБ в секунду).
        </p>
        {oldFiles && (
          <ActionForm action={upgradeAudioAction}>
            <SubmitButton className={btnGhostCls}>Обработать старые файлы (до студийной обработки)</SubmitButton>
          </ActionForm>
        )}
      </Section>

      <Section
        id="library"
        title="2. Студийная библиотека"
        hint="Все фразы, которые интервью говорит одинаково для всех: вопросы интервью, мостики, переходы, бережные приписки, переспросы. Каждая в 3 вариантах; продукт играет выбранный, а если не выбран — лучший: прошёл проверку, выше оценка, меньше пометок. Нажмите на вариант — он сохранится сам, страница не перезагружается. Фраз с именами здесь нет — их синтез живой."
      >
        <p>
          Фраз: <b>{items.length}</b> · готовы все 3 варианта: <b>{done}</b> · вариант выбран: <b>{chosen}</b>
        </p>
        <ServerRunner env={env} initial={job} />
        <details className="text-sm text-muted">
          <summary className="min-h-12 cursor-pointer py-3">Запасной способ: генерировать из этой вкладки (её нельзя закрывать)</summary>
          <LibraryRunner env={env} remaining={items.length - done} />
        </details>
        {pairs.length ? (
          <Card id="compare">
            <div data-compare className="flex flex-col gap-3">
              <p>
                <b>Сравнить на слух: прежний ключ ↔ Vertex.</b> Одна и та же фраза, тот же голос и стиль — разный путь синтеза (#632). Звучат одинаково — библиотеку
                не перегенерируем.
              </p>
              {pairs.map(({ item, before, vertex }) => (
                <div key={item.key} className="flex flex-col gap-2 border-t border-line pt-3">
                  <p>
                    {item.text}{" "}
                    <a href={`#t-${item.key}`} className="text-sm text-ink-soft underline underline-offset-4">
                      к фразе
                    </a>
                  </p>
                  {[...before, ...vertex].map((i) => {
                    const c = item.takes[i]!;
                    const url = c.path ? takeUrls.get(c.path) : undefined;
                    return (
                      <div key={i} className="flex min-h-12 flex-wrap items-center gap-2">
                        <span className="w-44 text-sm">
                          Вариант {i + 1} · <b>{providerLabel(c)}</b>
                        </span>
                        {url ? <audio controls preload="none" src={url} className="min-w-0 flex-1" /> : <span className="text-sm text-muted">нет файла</span>}
                      </div>
                    );
                  })}
                </div>
              ))}
            </div>
          </Card>
        ) : null}
        <Card id="listen">
          <form method="get" action="/admin/voice#listen" className="flex flex-wrap items-end gap-2" data-listen-filter>
            <label className="flex flex-col gap-1 text-sm">
              Язык
              <select name="lang" defaultValue={filter.lang ?? ""} className={inputCls}>
                <option value="">все языки · {items.length}</option>
                {PHRASE_LANGS.map((l) => (
                  <option key={l} value={l}>
                    {LISTEN_LANG_NAMES[l]} · {counts.langs[l]}
                  </option>
                ))}
              </select>
            </label>
            <label className="flex flex-col gap-1 text-sm">
              Слой
              <select name="layer" defaultValue={filter.layer ?? ""} className={inputCls}>
                <option value="">все слои</option>
                {LISTEN_LAYERS.map((l) => (
                  <option key={l} value={l}>
                    {KIND[l] ?? l} · {counts.layers[l]}
                  </option>
                ))}
              </select>
            </label>
            {/* Г2: только фразы с дублем, не прошедшим автопроверку (распознавание: язык, слова, лишнее) */}
            <label className="flex min-h-12 items-center gap-2 text-sm">
              <input type="checkbox" name="check" value="fail" defaultChecked={Boolean(filter.failedCheck)} className="size-5 shrink-0" />
              не прошли проверку · {failedChecks}
            </label>
            {/* [П3]: брака нет, не совпало только культурное слово (Nauryz, toi, asyandi…) — решает ухо */}
            <label className="flex min-h-12 items-center gap-2 text-sm">
              <input type="checkbox" name="ear" value="1" defaultChecked={Boolean(filter.byEar)} className="size-5 shrink-0" />
              проверить на слух · {byEar}
            </label>
            {/* Г4: оценка модели «звучит как носитель» — только подсказка, решение за вашим ухом */}
            <label className="flex min-h-12 items-center gap-2 text-sm">
              <input type="checkbox" name="judge" value="low" defaultChecked={Boolean(filter.lowJudge)} className="size-5 shrink-0" />
              оценка ≤ {JUDGE_LOW} · {lowJudges}
            </label>
            <label className="flex min-h-12 items-center gap-2 text-sm">
              <input type="checkbox" name="sort" value="worst" defaultChecked={Boolean(filter.worstFirst)} className="size-5 shrink-0" />
              худшие сверху
            </label>
            <button type="submit" className={btnGhostCls}>
              Показать
            </button>
            {filtered ? (
              <Link href="/admin/voice#listen" className="min-h-12 py-3 text-ink-soft underline underline-offset-4">
                Сбросить
              </Link>
            ) : null}
          </form>
          <p className="mt-2 text-sm text-muted" data-listen-shown={shown.length}>
            Показано фраз: <b>{shown.length}</b> из {items.length}
            {filtered ? ` · ${filter.lang ? LISTEN_LANG_NAMES[filter.lang] : "все языки"} · ${filter.layer ? (KIND[filter.layer] ?? filter.layer) : "все слои"}${filter.failedCheck ? " · не прошли проверку" : ""}${filter.byEar ? " · проверить на слух" : ""}${filter.lowJudge ? ` · оценка ≤ ${JUDGE_LOW}` : ""}${filter.worstFirst ? " · худшие сверху" : ""}` : ""}. «👎 Плохо» у фразы
            заводит карточку в{" "}
            <Link href="/admin/languages/decisions" className="underline underline-offset-4">
              «Решениях»
            </Link>
            .
          </p>
          <div className="mt-2">
            <PlayQueue items={shown.map((it) => ({ key: it.key, text: it.text, url: playingUrl(it) }))} />
          </div>
        </Card>
        <div className="flex flex-col gap-2" data-library-group="main">
          {cards(groups.main)}
        </div>
        {groups.sync.length ? (
          <div className="flex flex-col gap-2" data-library-group="sync">
            <h3 className="mt-2 font-serif text-xl">Фразы ожидания (новые)</h3>
            <p className="text-sm text-muted">
              Короткие фразы очереди звука (флаг voice_sync, #776): звучат, пока готовится ответ, — не больше двух за ожидание. Отдельно от прежних
              фраз-ожиданий выше, чтобы выбирать осознанно. Цель — не длиннее ≈ 1,5 с: проверьте на слух.
            </p>
            {cards(groups.sync)}
          </div>
        ) : null}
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
            <ActionForm action={fillWordsAction}>
              <input type="hidden" name="family" value={family} />
              <SubmitButton className={btnCls}>
                Заполнить произношение (правило + ударение ИИ)
              </SubmitButton>
            </ActionForm>
            <Card>
              {!familyOpen ? (
                <p className="text-muted" data-words-hidden>
                  Слова словаря этой семьи (имена людей и места) — {HIDDEN_TEXT}. Заполнить произношение можно и не открывая.
                </p>
              ) : words.length ? (
                words.map((w) => <WordEditor key={w.word} family={family} word={w.word} say={w.say} source={w.source} />)
              ) : (
                <p className="text-muted">В словаре семьи пока нет людей и мест.</p>
              )}
            </Card>
          </>
        ) : null}
      </Section>

      <Section
        id="share"
        title="4. Как прозвучали вопросы"
        hint="Каждый вопрос интервью с флагом: прозвучал хорошим голосом (синтез, в том числе после фразы-ожидания) или запасным голосом браузера — только при поломке: синтез не готов за 8 с, упал или файл не скачался. Цель — не меньше 90 % синтезом. Ниже — и этапы хода от нажатия «Отправить»: загрузка → текст → отклик → мостик → вопрос."
      >
        <Card>
          <p>
            Живой синтез за 7 дней (время провайдера):{" "}
            {synthMs.length ? (
              <b>
                медиана {(pct(synthMs, 0.5) / 1000).toFixed(1)} с · 90 % — до {(pct(synthMs, 0.9) / 1000).toFixed(1)} с · фраз {synthMs.length}
              </b>
            ) : (
              "фраз ещё не было"
            )}
          </p>
        </Card>
        {[7, 30].map((d) => {
          const m = share.get(d);
          if (!m) return null;
          const p100 = m.synthShare === null ? null : Math.round(m.synthShare * 1000) / 10;
          const s = (ms: number | null) => (ms === null ? "—" : `${(ms / 1000).toFixed(1)} с`);
          return (
            <Card key={d}>
              <p data-share={d}>
                За {d} дней: {m.total ? <b>{p100} % синтезом</b> : "вопросов ещё не было"}
                {m.total ? ` (${m.synth} из ${m.total})` : ""}{" "}
                {p100 !== null ? <Badge tone={p100 >= SYNTH_TARGET * 100 ? "ok" : "over"}>{p100 >= SYNTH_TARGET * 100 ? "цель есть" : "ниже 90 %"}</Badge> : null}
              </p>
              {m.total ? (
                <ul className="mt-1 text-sm text-muted">
                  <li>
                    До первого звука: медиана {s(m.firstSoundP50)} · 90 % — до {s(m.firstSoundP90)}
                  </li>
                  <li>
                    До самого вопроса: медиана {s(m.questionP50)} · 90 % — до {s(m.questionP90)} · фраза-ожидание звучала {m.fillers} раз · нейтральный мостик вместо живого — {m.neutralBridges} раз
                  </li>
                  {m.byKind.map((k) => (
                    <li key={k.kind}>
                      {KIND_EVENT[k.kind] ?? k.kind}: синтез {k.synth}, браузер {k.browser}
                    </li>
                  ))}
                  {m.browser ? (
                    <li>
                      Почему браузер:{" "}
                      {Object.entries(m.reasons)
                        .map(([r, n]) => `${REASON[r] ?? r} — ${n}`)
                        .join(", ")}
                    </li>
                  ) : null}
                </ul>
              ) : null}
              {/* поправка 02.12: где теряется время — этапы от нажатия «Отправить» до звука вопроса */}
              {stages.get(d)?.turns ? (
                <div className="mt-3" data-stages={d}>
                  <p className="text-sm">
                    По этапам от нажатия «Отправить» (ходов: {stages.get(d)!.turns}) — медиана · 90 %:
                  </p>
                  <ol className="mt-1 list-decimal pl-5 text-sm text-muted">
                    {stages.get(d)!.stages.map((st) => (
                      <li key={st.key} data-stage={st.key}>
                        {st.title}: {st.n ? `${s(st.p50)} · ${s(st.p90)}` : "—"}
                        {st.n && st.n !== stages.get(d)!.turns ? ` (в ${st.n} ходах)` : ""}
                      </li>
                    ))}
                  </ol>
                  <p className="mt-1 text-xs text-muted">
                    Цель — мостик ≈ через 7,5–8 с после нажатия и тишина не дольше ≈ 2,5 с подряд. Разница соседних строк — сколько занял шаг:
                    «загружена → текст» — расшифровка и выбор вопроса, «текст → мостик» — синтез.
                  </p>
                  {syncs.get(d)?.turns ? (
                    <p className="mt-1 text-sm" data-sync={d}>
                      Экран под голос (voice_sync, ходов: {syncs.get(d)!.turns}): «Отправить → первый звук» {s(syncs.get(d)!.voiceP50)} · p95{" "}
                      {s(syncs.get(d)!.voiceP95)}; «текст → звук мостика» {s(syncs.get(d)!.textBridgeP50)} · p95 {s(syncs.get(d)!.textBridgeP95)};
                      страховка — {Math.round((syncs.get(d)!.fallbackShare ?? 0) * 100)} % ходов; две фразы-ожидания — в {syncs.get(d)!.fillersTwo} ходах.
                    </p>
                  ) : null}
                </div>
              ) : m.total ? (
                <p className="mt-2 text-xs text-muted">Этапы от нажатия «Отправить» появятся после первого ответа голосом (и миграции voice_event_stages).</p>
              ) : null}
            </Card>
          );
        })}
      </Section>

      <Section id="cost" title="5. Цена" hint="За 60 дней, только удачные вызовы. Библиотека и пробы — вызовы без семьи, живой синтез — с семьёй.">
        {cost ? (
          <Card>
            <ul className="flex flex-col gap-1">
              <li>
                Библиотека и пробы: <b>{fmtUsd(cost.libraryUsd)}</b> за {cost.libraryCalls} вызовов
                {cost.libraryEstimateUsd !== null ? ` · оценка по длительности записей (${Math.round(cost.librarySeconds)} с): ${fmtUsd(cost.libraryEstimateUsd)}` : ""}
              </li>
              <li>
                Живой синтез и ударения: <b>{fmtUsd(cost.liveUsd)}</b> за {cost.liveCalls} вызовов у {cost.families} семей
              </li>
              <li>
                Живая фраза в среднем: <b>{cost.perLivePhraseUsd === null ? "—" : fmtUsd(cost.perLivePhraseUsd)}</b> · интервью из 40 вопросов, если
                все живые: <b>{cost.perInterviewMaxUsd === null ? "—" : fmtUsd(cost.perInterviewMaxUsd)}</b>
              </li>
            </ul>
            <p className="mt-2 text-sm text-muted">Бесплатная часть Gemini считается по цене 0.</p>
          </Card>
        ) : (
          <p className="text-muted">База не настроена — расхода нет.</p>
        )}
      </Section>
    </main>
  );
}
