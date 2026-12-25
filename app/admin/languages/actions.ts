"use server";
// Л2e (#1306, флаг review_v2): действия экрана «Языки». Смотреть и создавать задания носителям — право lab («Лаборатория»);
// решения по языку (ступени, «Решения», «Принять озвучку», «Перенести озвучку языка», «Принять сессию») — только суперадмин (Данил):
// requireActor("staff", platform_manage). Токен новой ссылки — только в ответе действия (показываем один раз), не в адресе.
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { requestOrigin } from "@/lib/book/chapter";
import { env } from "@/lib/env";
import { requireActor } from "@/lib/authz/server";
import { flag } from "@/lib/flags";
import { repeatFormToken } from "@/lib/repeat-key";
import { isLab } from "../ai/_lib/session";
import { isN2Kind } from "@/app/review/_lib/n2/core";
import { N2Error, createN2Task } from "@/app/review/_lib/n2/store";
import { isTaskType } from "@/app/review/_lib/v2/core";
import { ai } from "@/lib/ai";
import { langsStore } from "@/lib/db/langs";
import { usdLabel } from "@/lib/review/n2/meter";
import { saveTwoWays } from "@/lib/review/n2/seeds";
import { TWO_WAY_LANGS, TwoWaysError, parseSubject, runTwoWays } from "@/lib/review/n2/two-ways";
import { LIFE_BLOCKS, type LifeBlock } from "@/lib/types";
import { TaskError, createTask } from "@/app/review/_lib/v2/store";
import { DecisionError, acceptSafe, decideCard, libraryCount, promoteVoice, returnPrompt } from "./_lib/decisions";
import { STAGES, STAGE_RU, isLang, isLayer, isStage } from "./_lib/model";
import { overview } from "./_lib/data";
import { acceptSession } from "./_lib/rewards";
import { loadLangReport } from "./_lib/sources";
import { StageError, actorTag, setLangStage } from "./_lib/stages";
import { COMPARE } from "../_lib/nav";
import { ASK_FIRST, confirmed } from "../_lib/confirm";
import { NO_RIGHT, ONLY_SUPER } from "../_lib/texts";

const BASE = "/admin/languages";
const UUID = /^[0-9a-f-]{36}$/i;
const str = (fd: FormData, k: string) => {
  const v = fd.get(k);
  return typeof v === "string" ? v.trim() : "";
};

/** Вернуться на страницу с сообщением. back — только наши адреса /admin/languages… */
function back(to: string, msg: string, tone: "ok" | "err" = "ok"): never {
  const path = to.startsWith(BASE) ? to.split("?")[0]! : BASE;
  revalidatePath(BASE, "layout");
  const keep = to.includes("?") ? new URLSearchParams(to.split("?")[1]) : new URLSearchParams();
  keep.set("tone", tone);
  keep.set("msg", msg.slice(0, 300));
  redirect(`${path}?${keep}`);
}

async function lab(to: string): Promise<void> {
  if (!(await isLab())) redirect("/admin");
  if (!flag("review_v2")) back(to, "Проверка носителями на этом сайте выключена.", "err");
}

/** Перед тем, что нельзя вернуть одной кнопкой, страница спрашивает (3А); старая вкладка без вопроса не сработает. */
function asked(fd: FormData, to: string): void {
  if (!confirmed(fd)) back(to, ASK_FIRST, "err");
}

/** Решения Данила: суперадмин. Возвращает метку для журнала. */
async function danil(to: string): Promise<string> {
  await lab(to);
  const a = await requireActor("staff", { action: "platform_manage" }).catch(() => null);
  if (!a) back(to, ONLY_SUPER, "err");
  return actorTag(a);
}

// ---------------- лестница языка ----------------

export async function stageAction(fd: FormData): Promise<void> {
  const to = str(fd, "back") || BASE;
  await danil(to);
  const layer = str(fd, "layer");
  const lang = str(fd, "lang");
  const stage = str(fd, "to");
  if (!isLayer(layer) || !isLang(lang) || !isStage(stage)) back(to, "Не понял, какой этап поставить.", "err");
  asked(fd, to);
  const reason = str(fd, "reason");
  // вперёд при красных проверках — только с причиной; назад — всегда можно
  if (!reason && STAGES.indexOf(stage) > 0) {
    const gate = (await overview()).gates.find((g) => g.lang === lang);
    if (gate && STAGES.indexOf(stage) > STAGES.indexOf(gate.stage) && !gate.ready) back(to, "Проверки языка не зелёные: напишите, почему всё равно включаете дальше.", "err");
  }
  let msg: string;
  try {
    const e = await setLangStage({ layer, lang, to: stage, reason });
    msg = `Этап языка: ${STAGE_RU[e.from]} → ${STAGE_RU[e.to]}. Записано в журнал.`;
  } catch (e) {
    if (e instanceof StageError) back(to, e.message, "err");
    throw e;
  }
  back(to, msg);
}

// ---------------- «Решения» ----------------

const VERDICT = { accept: "accepted", reject: "rejected", second: "second" } as const;

export async function decideAction(fd: FormData): Promise<void> {
  const to = str(fd, "back") || `${BASE}/decisions`;
  await danil(to);
  const id = str(fd, "id");
  const v = str(fd, "verdict");
  if (!UUID.test(id)) back(to, "Нет такой карточки.", "err");
  if (v === "later") {
    // «Позже»: ничего не пишем — карточка уходит в конец очереди этого экрана
    const q = new URLSearchParams(to.split("?")[1] ?? "");
    const skip = new Set((q.get("skip") ?? "").split(",").filter(Boolean));
    skip.add(id.slice(0, 8));
    q.set("skip", [...skip].join(","));
    back(`${to.split("?")[0]}?${q}`, "Отложено — вернётся в конце.");
  }
  if (!(v in VERDICT)) back(to, "Неизвестное решение.", "err");
  let msg: string;
  try {
    msg = await decideCard(id, VERDICT[v as keyof typeof VERDICT]);
  } catch (e) {
    if (e instanceof DecisionError) back(to, e.message, "err");
    throw e;
  }
  back(to, msg);
}

/** «Вернуть карточку»: проверки правки текста ИИ красные — закрыть правку, карточка снова ждёт решения. */
export async function returnPromptAction(fd: FormData): Promise<void> {
  const to = str(fd, "back") || `${BASE}/decisions`;
  await danil(to);
  const id = str(fd, "id");
  if (!UUID.test(id)) back(to, "Нет такой правки.", "err");
  let msg: string;
  try {
    msg = await returnPrompt(id);
  } catch (e) {
    if (e instanceof DecisionError) back(to, e.message, "err");
    throw e;
  }
  back(to, msg);
}

export async function acceptSafeAction(fd: FormData): Promise<void> {
  const to = str(fd, "back") || `${BASE}/decisions`;
  await danil(to);
  asked(fd, to);
  const n = await acceptSafe(await loadLangReport());
  back(to, n ? `Принято безопасных правок: ${n}.` : "Безопасных правок нет.");
}

/** Л3b (#1341): «Принять озвучку» на карточке «Решений» — одна фраза карточки (её ключ библиотеки). */
export async function promoteVoiceAction(fd: FormData): Promise<void> {
  const to = str(fd, "back") || `${BASE}/decisions`;
  const by = await danil(to);
  asked(fd, to);
  const key = str(fd, "key");
  if (!/^[0-9a-f]{32}$/.test(key)) back(to, "У этой карточки нет готовой записи.", "err");
  const { libraryTexts } = await import("@/lib/voice/library-texts");
  const { libraryLang } = await import("@/lib/voice/promote-select");
  const t = libraryTexts().find((x) => x.key === key);
  if (!t) back(to, "Готовой записи этой фразы нет: её озвучивает живой голос.", "err");
  const err = await dispatchPromote({ ids: [key] }, { by, phrases: 1, lang: libraryLang(t) });
  if (err) back(to, err, "err");
  back(to, `Озвучка фразы «${t.ref}» переносится на сайт у семей. Отчёт придёт комментарием в задачу №1341.`);
}

/** Л3b (#1341): «Перенести озвучку языка в прод» на слое «Голос · <язык>» — подтверждение числом фраз. */
export async function promoteLangVoiceAction(fd: FormData): Promise<void> {
  const to = str(fd, "back") || BASE;
  const by = await danil(to);
  const lang = str(fd, "lang");
  if (!isLang(lang)) back(to, "Не понял язык.", "err");
  const n = await libraryCount(lang);
  if (!n) back(to, "Готовых записей этого языка нет: переносить нечего.", "err");
  if (str(fd, "confirm") !== String(n)) back(to, `Напишите число фраз (${n}), чтобы перенести озвучку языка на сайт у семей.`, "err");
  const err = await dispatchPromote({ langs: [lang] }, { by, phrases: n, lang });
  if (err) back(to, err, "err");
  back(to, `Озвучка языка переносится на сайт у семей, фраз: ${n}. Отчёт придёт комментарием в задачу №1341.`);
}

async function dispatchPromote(sel: { langs?: string[]; ids?: string[] }, log: { by: string; phrases: number; lang: string | null }): Promise<string | null> {
  try {
    await promoteVoice(sel, log);
    return null;
  } catch (e) {
    if (e instanceof DecisionError) return e.message;
    console.error("[languages] voice-promote:", e instanceof Error ? e.message : e);
    return "Перенос не запустился. Попробуйте ещё раз; не выйдет — запустите вручную: GitHub → Actions → voice-promote.";
  }
}

// ---------------- награда носителю ----------------

const REWARD_DONE: Record<string, string> = {
  sent: "Работа принята, код отправлен носителю письмом.",
  no_contact: "Работа принята. Носитель не оставил почту — награда выдастся, когда оставит (нажмите ещё раз).",
  cooldown: "Работа принята и засчитана. Код не выдан: не чаще одного в месяц — следующая награда её учтёт.",
  not_configured: "Работа принята. Промокоды или ключи почты не настроены — код не выдан.",
  error: "Работа принята, но код выдать не удалось — попробуйте ещё раз.",
};

export async function acceptSessionAction(fd: FormData): Promise<void> {
  const to = str(fd, "back") || BASE;
  const by = await danil(to);
  asked(fd, to);
  const id = str(fd, "link");
  if (!UUID.test(id)) back(to, "Нет такого задания.", "err");
  let r: Awaited<ReturnType<typeof acceptSession>>;
  try {
    r = await acceptSession(id, by, undefined, str(fd, "lang") || null);
  } catch (e) {
    back(to, e instanceof Error ? e.message.slice(0, 200) : "Не удалось принять работу.", "err");
  }
  back(to, REWARD_DONE[r.status] ?? "Работа принята.", r.status === "error" ? "err" : "ok");
}

// ---------------- песочница: сборка двумя путями моделью ----------------

const isBlock = (b: string): b is LifeBlock => (LIFE_BLOCKS as readonly string[]).includes(b);

/** Л4d (#1342): «Собрать моделью · ≈ $…» — настоящий роутер ИИ (режим окружения), результат — в kv «two.*». Право lab. */
export async function buildTwoWaysAction(fd: FormData): Promise<void> {
  const to = str(fd, "back") || COMPARE;
  await lab(to);
  const lang = str(fd, "lang");
  const subject = str(fd, "subject");
  const block = str(fd, "block");
  if (!isLang(lang) || !TWO_WAY_LANGS.includes(lang) || !isBlock(block)) back(to, "Не понял язык или раздел.", "err");
  if (!parseSubject(subject)) back(to, "Только вымышленные персонажи eval и демо-семьи песочницы.", "err");
  let msg: string;
  try {
    const run = await runTwoWays({ subject, lang, block }, { store: langsStore(), real: true, ai, deadline: Date.now() + 55_000 });
    const saved = await saveTwoWays(run);
    console.log(`[languages] песочница: ${lang} · ${block} · ${run.mode} · вызовов ${run.calls} · ${usdLabel(run.usd)}`);
    msg = saved
      ? `Собрано моделью: вызовов ${run.calls}, ${usdLabel(run.usd)}. Сохранено — можно отправлять носителям.`
      : "Собрано моделью, но сохранить негде (нет DATABASE_URL) — носителям уйдёт заглушка.";
  } catch (e) {
    if (e instanceof TwoWaysError) back(to, e.message, "err");
    console.error("[languages] песочница моделью:", e instanceof Error ? e.message.slice(0, 160) : e);
    back(to, "Модель не ответила вовремя или недоступна — попробуйте ещё раз (повтор берёт готовые шаги из кэша ИИ).", "err");
  }
  back(to, msg);
}

// ---------------- новое задание носителю ----------------

export type NewTaskState = { kind: "idle" } | { kind: "ok"; url: string; cards: number; what: string; note?: string } | { kind: "err"; message: string };

export async function newTaskAction(_prev: NewTaskState, fd: FormData): Promise<NewTaskState> {
  if (!flag("review_v2")) return { kind: "err", message: "Проверка носителями на этом сайте выключена." };
  if (!(await isLab())) return { kind: "err", message: NO_RIGHT };
  const lang = str(fd, "lang");
  const type = str(fd, "type");
  const persona = str(fd, "persona");
  const block = str(fd, "block");
  const real = str(fd, "real") === "1";
  if (!isLang(lang)) return { kind: "err", message: "Выберите язык." };
  try {
    let token: string;
    let cards: number;
    let note = "";
    if (isN2Kind(type)) {
      if (persona && !parseSubject(persona)) return { kind: "err", message: "Только вымышленные персонажи eval и демо-семьи песочницы." };
      const r = await createN2Task({
        lang,
        kind: type,
        persona: persona || undefined,
        block: isBlock(block) ? block : undefined,
        real: type === "dialog" && real,
        reviewer: str(fd, "reviewer"),
        token: repeatFormToken(fd),
      });
      token = r.token;
      cards = r.cards;
      note = r.note;
      if (note) console.log(`[languages] задание ${type} · ${lang}: ${note}`);
    } else if (isTaskType(type)) {
      const r = await createTask({ lang, type, size: "S", reviewer: str(fd, "reviewer"), token: repeatFormToken(fd) });
      token = r.token;
      cards = r.cards;
    } else return { kind: "err", message: "Выберите тип задания." };
    const origin = (env.prodUrl() ?? (await requestOrigin())).replace(/\/+$/, "");
    revalidatePath(BASE, "layout");
    return { kind: "ok", url: `${origin}/review/${token}`, cards, what: `${type} · ${lang}`, ...(note ? { note } : {}) };
  } catch (e) {
    if (e instanceof N2Error || e instanceof TaskError) return { kind: "err", message: e.message };
    console.error("[languages] задание:", e instanceof Error ? e.message : e);
    return { kind: "err", message: "Не удалось создать задание. Проверьте, прошла ли миграция (workflow migrate)." };
  }
}
