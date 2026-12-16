"use server";
// Л2e (#1306, флаг review_v2): действия экрана «Языки». Смотреть и создавать задания носителям — право lab («Лаборатория»);
// решения по языку (ступени, «Решения», «Принять озвучку», «Принять сессию») — только суперадмин (Данил):
// requireActor("staff", platform_manage). Токен новой ссылки — только в ответе действия (показываем один раз), не в адресе.
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { requestOrigin } from "@/lib/book/chapter";
import { env } from "@/lib/env";
import { requireActor } from "@/lib/authz/server";
import { flag } from "@/lib/flags";
import { isLab } from "../ai/_lib/session";
import { isN2Kind } from "@/app/review/_lib/n2/core";
import { isFictionPersona } from "@/app/review/_lib/n2/fixtures";
import { N2Error, createN2Task } from "@/app/review/_lib/n2/store";
import { isTaskType } from "@/app/review/_lib/v2/core";
import { TaskError, createTask } from "@/app/review/_lib/v2/store";
import { DecisionError, acceptSafe, decideCard, promoteVoice } from "./_lib/decisions";
import { STAGE_RU, isLang, isLayer, isStage } from "./_lib/model";
import { acceptSession } from "./_lib/rewards";
import { loadLangReport } from "./_lib/sources";
import { StageError, actorTag, setLangStage } from "./_lib/stages";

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
  if (!flag("review_v2")) back(to, "Языки выключены (флаг review_v2).", "err");
}

/** Решения Данила: суперадмин. Возвращает метку для журнала. */
async function danil(to: string): Promise<string> {
  await lab(to);
  const a = await requireActor("staff", { action: "platform_manage" }).catch(() => null);
  if (!a) back(to, "Это решение принимает только суперадмин (Данил).", "err");
  return actorTag(a);
}

// ---------------- лестница языка ----------------

export async function stageAction(fd: FormData): Promise<void> {
  const to = str(fd, "back") || BASE;
  await danil(to);
  const layer = str(fd, "layer");
  const lang = str(fd, "lang");
  const stage = str(fd, "to");
  if (!isLayer(layer) || !isLang(lang) || !isStage(stage)) back(to, "Не понял, какую ступень поставить.", "err");
  let msg: string;
  try {
    const e = await setLangStage({ layer, lang, to: stage, reason: str(fd, "reason") });
    msg = `Ступень ${lang}: ${STAGE_RU[e.from]} → ${STAGE_RU[e.to]}. Записано в журнал.`;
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

export async function acceptSafeAction(fd: FormData): Promise<void> {
  const to = str(fd, "back") || `${BASE}/decisions`;
  await danil(to);
  const n = await acceptSafe(await loadLangReport());
  back(to, n ? `Принято безопасных правок: ${n}.` : "Безопасных правок нет.");
}

export async function promoteVoiceAction(fd: FormData): Promise<void> {
  const to = str(fd, "back") || `${BASE}/decisions`;
  await danil(to);
  if (str(fd, "confirm") !== "в прод") back(to, "Напишите «в прод», чтобы перенести озвучку staging → прод.", "err");
  let err: string | null = null;
  try {
    await promoteVoice();
  } catch (e) {
    if (e instanceof DecisionError) err = e.message;
    else {
      console.error("[languages] voice-promote:", e instanceof Error ? e.message : e);
      err = "GitHub не принял запуск — Actions → voice-promote вручную (apply).";
    }
  }
  if (err) back(to, err, "err");
  back(to, "Озвучка переносится в прод (workflow voice-promote, apply). Отчёт — комментарием в #1306.");
}

// ---------------- награда носителю ----------------

const REWARD_DONE: Record<string, string> = {
  sent: "Сессия принята — код отправлен носителю письмом.",
  no_contact: "Сессия принята. Носитель не оставил почту — награда выдастся, когда оставит (нажмите ещё раз).",
  cooldown: "Сессия принята и засчитана. Код не выдан: не чаще одного в месяц — следующая награда её учтёт.",
  not_configured: "Сессия принята. Промокоды или ключи почты на этом окружении не настроены — код не выдан.",
  error: "Сессия принята, но код выдать не удалось — попробуйте ещё раз.",
};

export async function acceptSessionAction(fd: FormData): Promise<void> {
  const to = str(fd, "back") || BASE;
  const by = await danil(to);
  const id = str(fd, "link");
  if (!UUID.test(id)) back(to, "Нет такой сессии.", "err");
  let r: Awaited<ReturnType<typeof acceptSession>>;
  try {
    r = await acceptSession(id, by);
  } catch (e) {
    back(to, e instanceof Error ? e.message.slice(0, 200) : "Не удалось принять сессию.", "err");
  }
  back(to, REWARD_DONE[r.status] ?? "Сессия принята.", r.status === "error" ? "err" : "ok");
}

// ---------------- новое задание носителю ----------------

export type NewTaskState = { kind: "idle" } | { kind: "ok"; url: string; cards: number; what: string } | { kind: "err"; message: string };

export async function newTaskAction(_prev: NewTaskState, fd: FormData): Promise<NewTaskState> {
  if (!flag("review_v2")) return { kind: "err", message: "Языки выключены (флаг review_v2)." };
  if (!(await isLab())) return { kind: "err", message: "Сессия истекла — войдите в /admin." };
  const lang = str(fd, "lang");
  const type = str(fd, "type");
  const persona = str(fd, "persona");
  if (!isLang(lang)) return { kind: "err", message: "Выберите язык." };
  try {
    let token: string;
    let cards: number;
    if (isN2Kind(type)) {
      if (type === "book_compare" && persona && !isFictionPersona(persona)) return { kind: "err", message: "Только вымышленные персонажи." };
      const r = await createN2Task({ lang, kind: type, persona: persona || undefined, reviewer: str(fd, "reviewer") });
      token = r.token;
      cards = r.cards;
    } else if (isTaskType(type)) {
      const r = await createTask({ lang, type, size: "S", reviewer: str(fd, "reviewer") });
      token = r.token;
      cards = r.cards;
    } else return { kind: "err", message: "Выберите тип задания." };
    const origin = (env.prodUrl() ?? (await requestOrigin())).replace(/\/+$/, "");
    revalidatePath(BASE, "layout");
    return { kind: "ok", url: `${origin}/review/${token}`, cards, what: `${type} · ${lang}` };
  } catch (e) {
    if (e instanceof N2Error || e instanceof TaskError) return { kind: "err", message: e.message };
    console.error("[languages] задание:", e instanceof Error ? e.message : e);
    return { kind: "err", message: "Не удалось создать задание. Проверьте, прошла ли миграция (workflow migrate)." };
  }
}
