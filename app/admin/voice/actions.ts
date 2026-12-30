"use server";
// #572 /admin/voice: выбор голоса, студийная библиотека (дубли), произношение слов семьи. Только команда (cookie админа).
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { acceptSay, plusToStress, ruRule, wordKey } from "@/lib/voice/pronounce";
import { parseChoice } from "@/lib/voice/settings";
import { getVoiceStore } from "@/lib/voice/store";
import {
  fillPronunciations,
  generateLibraryBatch,
  getVoiceChoice,
  libraryView,
  nextRoundFor,
  regenerateLibraryText,
  resetVoiceCaches,
  upgradeStaleBatch,
  vouchTake,
  wordClip,
} from "@/lib/voice/synth";
import { AUDIOBOOK_SETTING, NARRATORS, withNarrator } from "@/lib/audiobook/narrator";
import { requestOrigin } from "@/lib/book/chapter";
import { env } from "@/lib/env";
import { fireLibraryBatch, getLibraryJob, jobView, startLibraryJob, stopLibraryJob, ttsFirstProvider, type JobView } from "@/lib/voice/library-job";
import { voiceUnity } from "@/lib/voice/unity";
import { libraryTexts } from "@/lib/voice/library-texts";
import { requireActor } from "@/lib/authz/server";
import { digestRepo } from "../quality/findings/_lib/store";
import { actorTag } from "../languages/_lib/stages";
import { ASK_FIRST, confirmed } from "../_lib/confirm";
import { isLab } from "../ai/_lib/session";
import { BAD_MARKS, badVoiceDraft, filterQuery, isBadMark, listenFilter } from "./_lib/listen";

const PATH = "/admin/voice";

function back(message: string, kind: "ok" | "err" = "ok", anchor = "voice", extra: Record<string, string> = {}): never {
  revalidatePath(PATH);
  redirect(`${PATH}?${new URLSearchParams({ [kind]: message.slice(0, 600), ...extra }).toString()}#${anchor}`);
}

async function guard(): Promise<void> {
  if (!(await isLab())) redirect("/admin");
}

/** Инструкция стиля. Смена стиля = новая библиотека (хэш «голос + стиль + модель»). */
export async function saveStyleAction(fd: FormData): Promise<void> {
  await guard();
  const style = String(fd.get("style") ?? "").trim();
  if (style.length < 10) back("Опишите стиль хотя бы одной фразой.", "err");
  if (!confirmed(fd)) back(ASK_FIRST, "err");
  const store = getVoiceStore();
  const cur = await getVoiceChoice(store);
  await store.setSetting("voice", parseChoice({ ...cur, style }));
  resetVoiceCaches();
  back("Стиль сохранён. Библиотека для него — заново (кнопка ниже).");
}

/** [А4] Диктор аудиокниги: по рассказчику, всегда женский или всегда мужской. Остальное в настройке (голос, бюджет) — как было. */
export async function saveNarratorAction(fd: FormData): Promise<void> {
  await guard();
  const pick = NARRATORS.find((n) => n === fd.get("narrator"));
  if (!pick) back("Выберите диктора.", "err");
  if (!confirmed(fd)) back(ASK_FIRST, "err");
  const store = getVoiceStore();
  await store.setSetting(AUDIOBOOK_SETTING, withNarrator(await store.getSetting(AUDIOBOOK_SETTING), pick));
  back("Диктор сохранён: им зазвучат новые аудиокниги, начатые и готовые не меняются.");
}

/** Одна пачка генерации библиотеки — её зовёт кнопка «Сгенерировать библиотеку», пока remaining > 0. */
export async function libraryBatchAction(): Promise<{ total: number; ready: number; remaining: number; failed: number } | { error: string }> {
  if (!(await isLab())) return { error: "Нужен вход в админку." };
  try {
    const r = await generateLibraryBatch({ maxTexts: 4 });
    revalidatePath(PATH);
    return r;
  } catch (e) {
    return { error: e instanceof Error ? e.message.slice(0, 300) : "ошибка" };
  }
}

/**
 * «Запустить на сервере» (#578): генерация идёт цепочкой серверных функций /api/voice/library — вкладку можно закрыть.
 * Тот же секрет, что у таймеров (CRON_SECRET). Запуск уже идёт — просто показываем его; прерван — продолжаем.
 */
export async function startLibraryServerAction(takes = 3): Promise<JobView | { error: string }> {
  if (!(await isLab())) return { error: "Нужен вход в админку." };
  const secret = env.cronSecret();
  if (!secret) return { error: "Озвучка на сервере не настроена (CRON_SECRET). Напишите суперадмину. Ниже — запасная кнопка «из этой вкладки»." };
  try {
    const job = await startLibraryJob("admin", undefined, undefined, takes);
    if (job.status === "running") await fireLibraryBatch(await requestOrigin(), secret, 0);
    revalidatePath(PATH);
    return await jobView(job);
  } catch (e) {
    return { error: e instanceof Error ? e.message.slice(0, 300) : "ошибка" };
  }
}

/** Состояние серверной генерации — страница опрашивает, пока запуск идёт. */
export async function libraryServerStatusAction(): Promise<JobView | { error: string }> {
  if (!(await isLab())) return { error: "Нужен вход в админку." };
  try {
    return await jobView(await getLibraryJob());
  } catch (e) {
    return { error: e instanceof Error ? e.message.slice(0, 300) : "ошибка" };
  }
}

export async function stopLibraryServerAction(): Promise<JobView | { error: string }> {
  if (!(await isLab())) return { error: "Нужен вход в админку." };
  try {
    const job = await stopLibraryJob();
    revalidatePath(PATH);
    return await jobView(job);
  } catch (e) {
    return { error: e instanceof Error ? e.message.slice(0, 300) : "ошибка" };
  }
}

/** #1822 «Звучит верно» у дубля «на слух» или с браком по словам. Кто — вид и 8 знаков id сотрудника, без имени. */
export async function soundsRightAction(key: string, take: number): Promise<{ ok: boolean; message: string }> {
  const actor = await requireActor("staff", { action: "lab" }).catch(() => null);
  if (!actor) return { ok: false, message: "Нужен вход в админку." };
  if (!/^[0-9a-f]{32}$/.test(key)) return { ok: false, message: "Не нашли фразу: обновите страницу." };
  try {
    const r = await vouchTake(key, take, actorTag(actor));
    if (r === "no") return { ok: false, message: "Этот вариант одобрить нельзя: дело в голосе, а не в словах, или его уже нет. Озвучьте заново." };
    revalidatePath(PATH);
    return { ok: true, message: r === "already" ? "Вариант уже одобрен." : "Записано: звучит верно." };
  } catch (e) {
    console.error("[admin/voice] звучит верно:", e instanceof Error ? e.message : e);
    return { ok: false, message: "Не удалось сохранить. Попробуйте ещё раз." };
  }
}

// Выбор дубля — без перезагрузки страницы: POST /api/voice/take (app/admin/voice/_ui/TakePicker.tsx).

export async function regenerateAction(fd: FormData): Promise<void> {
  await guard();
  const key = String(fd.get("key") ?? "");
  const r = await regenerateLibraryText(key);
  back(r.ok ? "Три новых варианта готовы." : `Не все варианты озвучились (${r.failed}) — повторите.`, r.ok ? "ok" : "err", `t-${key}`);
}

/**
 * #762 «Единый голос» → «Пересинтезировать только их»: фразы, чей играющий дубль сделан не тем голосом, моделью, стилем
 * или путём синтеза, что живые фразы сейчас, получают три новых дубля (выбор дубля у них сбрасывается). Список считаем
 * заново на сервере (а не берём из формы). Синтез — серверной генерацией: остальные фразы она не трогает.
 * Без перезагрузки страницы (баг 04.12: плашка «запущен» висела и после конца): запуск помнит эти фразы (focus), плашка
 * опрашивает libraryServerStatusAction и показывает ход «готово N из M, ошибок K».
 */
export async function resynthMismatchedAction(sure?: boolean): Promise<{ n: number; job: JobView | null } | { error: string }> {
  if (!(await isLab())) return { error: "Нужен вход в админку." };
  if (sure !== true) return { error: ASK_FIRST };
  const secret = env.cronSecret();
  if (!secret) return { error: "Озвучка на сервере не настроена (CRON_SECRET). Напишите суперадмину." };
  try {
    const view = await libraryView();
    const unity = voiceUnity(view.items, view.spec, await ttsFirstProvider(view.spec.model));
    const keys = unity.mismatched.map((m) => m.key);
    const n = await nextRoundFor(keys);
    if (!n) return { n: 0, job: null };
    const job = await startLibraryJob("admin", undefined, undefined, undefined, keys);
    if (job.status === "running") await fireLibraryBatch(await requestOrigin(), secret, 0);
    return { n, job: await jobView(job) };
  } catch (e) {
    return { error: `Не удалось запустить озвучку: ${e instanceof Error ? e.message.slice(0, 300) : "ошибка"}` };
  }
}

/**
 * «Повторить для ошибок»: новый запуск по тем же фразам пересинтеза — упавшим дублям снова даются попытки, готовые не
 * трогаются; прерванный запуск продолжается с места. Раунд не меняем: дубли и выбор — те же.
 */
export async function resynthRetryAction(): Promise<JobView | { error: string }> {
  if (!(await isLab())) return { error: "Нужен вход в админку." };
  const secret = env.cronSecret();
  if (!secret) return { error: "Озвучка на сервере не настроена (CRON_SECRET). Напишите суперадмину." };
  try {
    const old = await getLibraryJob();
    if (!old?.focus?.length) return { error: "Нечего повторять: заново не озвучивали." };
    const job = await startLibraryJob("admin", undefined, undefined, undefined, old.focus);
    if (job.status === "running") await fireLibraryBatch(await requestOrigin(), secret, 0);
    return await jobView(job);
  } catch (e) {
    return { error: e instanceof Error ? e.message.slice(0, 300) : "ошибка" };
  }
}

/** Заполнить произношение слов семьи пакетом (правило букв + ударение ИИ). */
export async function fillWordsAction(fd: FormData): Promise<void> {
  await guard();
  const family = String(fd.get("family") ?? "");
  if (!/^[0-9a-f-]{36}$/i.test(family)) back("Выберите семью.", "err", "words");
  const r = await fillPronunciations(family);
  back(
    r.failed ? `Добавлено по правилу: ${r.added}; ударение ИИ не ответило — повторите позже.` : `Добавлено: ${r.added}, ударение поставлено: ${r.stressed}.`,
    r.failed ? "err" : "ok",
    "words",
    { family },
  );
}

/** Правка «как произносить» руками (source manual — автоматика больше не трогает). */
export async function saveWordAction(input: { family: string; word: string; say: string }): Promise<{ ok: boolean; message: string }> {
  if (!(await isLab())) return { ok: false, message: "Нужен вход в админку." };
  const say = plusToStress(input.say.trim());
  if (!/^[0-9a-f-]{36}$/i.test(input.family) || !input.word.trim() || !say || say.length > 80) return { ok: false, message: "Пустая или слишком длинная форма." };
  const store = getVoiceStore();
  await store.upsertWords(
    [{ family_id: input.family, word: input.word.trim(), word_key: wordKey(input.word), lang: "ru", say, source: "manual" }],
    { keepManual: false },
  );
  revalidatePath(PATH);
  // подсказка, если форма ушла далеко от написания (не запрет: человек может знать лучше)
  const near = acceptSay(ruRule(input.word), say) !== null;
  return { ok: true, message: near ? "Сохранено." : "Сохранено (форма отличается от написания не только ударением — проверьте на слух)." };
}

/** «▶ послушать» слово семьи — ссылка на синтез формы произношения. */
export async function listenWordAction(input: { family: string; say: string }): Promise<{ url: string | null; message?: string }> {
  if (!(await isLab())) return { url: null, message: "Нужен вход в админку." };
  if (!/^[0-9a-f-]{36}$/i.test(input.family) || !input.say.trim()) return { url: null, message: "Нет формы." };
  try {
    const url = await wordClip(input.family, plusToStress(input.say.trim()).slice(0, 80));
    return url ? { url } : { url: null, message: "Синтез не ответил — повторите через минуту." };
  } catch (e) {
    return { url: null, message: e instanceof Error ? e.message.slice(0, 200) : "ошибка" };
  }
}

/** Старые файлы (сырой WAV до студийной обработки) → та же обработка из оригинала, без нового синтеза и без денег. */
export async function upgradeAudioAction(): Promise<void> {
  await guard();
  const r = await upgradeStaleBatch(40);
  back(r.left ? `Обработано ${r.done}, осталось ${r.left} — нажмите ещё раз.` : `Готово: обработано ${r.done}, старых файлов не осталось.`);
}

/**
 * Л3c: «👎 плохо» у фразы библиотеки → находка «голос» (quality_findings) — карточка в «Решениях»
 * (/admin/languages/decisions). Повторная отметка той же фразы с тем же замечанием карточку не множит.
 */
export async function markBadAction(fd: FormData): Promise<void> {
  await guard();
  const key = String(fd.get("key") ?? "");
  // Г2 / Г4: фильтр страницы сохраняется — язык, слой, «не прошли проверку», «оценка ≤ 3», «худшие сверху»
  const field = (n: string) => String(fd.get(n) ?? "");
  const query = filterQuery(listenFilter({ lang: field("lang"), layer: field("layer"), check: field("check"), judge: field("judge"), sort: field("sort") }));
  const t = libraryTexts().find((x) => x.key === key);
  if (!t) back("Нет такой фразы в библиотеке.", "err", "listen", query);
  const raw = String(fd.get("mark") ?? "bad");
  const mark = isBadMark(raw) ? raw : "bad";
  const draft = badVoiceDraft(t, mark, new Date().toISOString());
  let already = false;
  try {
    const { repo } = digestRepo();
    already = (await repo.findings({ fingerprints: [draft.fingerprint], statuses: ["new"] })).length > 0;
    if (!already) await repo.insertFindings([draft]);
  } catch (e) {
    back(`Не получилось завести карточку: ${e instanceof Error ? e.message : String(e)}`, "err", `t-${key}`, query);
  }
  back(
    already
      ? `Эта отметка уже ждёт в «Решениях»: ${BAD_MARKS[mark]} — «${t.text}».`
      : `Отмечено: ${BAD_MARKS[mark]} — «${t.text}». Карточка появилась в «Решениях» (/admin/languages/decisions).`,
    "ok",
    `t-${key}`,
    query,
  );
}
