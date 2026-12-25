"use server";
// #465, 3А: действия проверки перевода: ссылка в одно нажатие («Задания носителям»), решения по замечаниям («Решить»), примеры, где непонятен
// оригинал («Примеры для проверки»). Каждое проверяет право и флаг quality_loop. Принимает, отклоняет и собирает правку только суперадмин (А-2).
// Решения по находкам — только человек: «Принять» / «Отклонить» / «Спросить второго носителя»; правка собирается из принятых.
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { requestOrigin } from "@/lib/book/chapter";
import { qrSvg } from "@/lib/book/qr";
import { adminQuality } from "@/lib/db/admin";
import { env } from "@/lib/env";
import { flag } from "@/lib/flags";
import { repeatFormToken } from "@/lib/repeat-key";
import { decideBank } from "@/lib/quality/bank-findings";
import { BANK_COMPONENT, OPEN_STATUSES, decide, isAccepted, undecide, type DecisionVerdict } from "@/lib/quality/findings";
import { pickPreset, presetById, presetItems, whatsappInvite } from "@/lib/quality/now";
import { isQualityPair } from "@/lib/quality/types";
import { isLab } from "../ai/_lib/session";
import { CheckLinkError, checkStore, createCheckLink, loadMaterials } from "./checks/_lib/store";
import { fitsKind } from "./checks/_lib/materials";
import { canDispatch, digestRepo, dispatchPropose } from "./findings/_lib/store";
import { NO_DISPATCH } from "./_lib/texts";
import { qualityRepo } from "./_lib/store";
import { NO_RIGHT, ONLY_SUPER, QUALITY_OFF as OFF } from "../_lib/texts";
import { allowed } from "@/lib/authz/server";

const LIST = { path: "/admin/languages/decisions", keep: "view=list&" };
const BANK = { path: "/admin/quality/bank", keep: "" };
type Page = typeof LIST;
const UUID = /^[0-9a-f-]{36}$/i;

const str = (fd: FormData, k: string) => {
  const v = fd.get(k);
  return typeof v === "string" ? v.trim() : "";
};

function back(to: Page, msg: string, tone: "ok" | "err" = "ok", anchor = ""): never {
  revalidatePath(to.path);
  redirect(`${to.path}?${to.keep}tone=${tone}&msg=${encodeURIComponent(msg.slice(0, 300))}${anchor ? `#${anchor}` : ""}`);
}

async function guard(to: Page): Promise<void> {
  if (!(await isLab())) redirect("/admin");
  if (!flag("quality_loop")) back(to, OFF, "err");
}

/** Решения по замечаниям — только суперадмин: из них собирается правка для живых семей. */
async function decider(): Promise<void> {
  await guard(LIST);
  if (!(await allowed("staff", { action: "platform_manage" }))) back(LIST, ONLY_SUPER, "err");
}

// ---------------- пресет ссылки ----------------

export type PresetState =
  | { kind: "idle" }
  | { kind: "ok"; url: string; qr: string; items: number; label: string; pair: string; whatsapp: string }
  | { kind: "err"; message: string };

export async function presetLinkAction(_prev: PresetState, fd: FormData): Promise<PresetState> {
  if (!(await isLab())) return { kind: "err", message: NO_RIGHT };
  if (!flag("quality_loop")) return { kind: "err", message: OFF };
  const preset = presetById(str(fd, "preset"));
  if (!preset) return { kind: "err", message: "Такой ссылки нет. Обновите страницу." };
  try {
    const { materials } = await loadMaterials(preset.pair);
    // реже выдававшиеся — первыми: сколько раз материал уже был в ссылках (по item_ref)
    const shown = new Map<string, number>();
    const { store } = checkStore();
    for (const l of (await store.links()).slice(0, 30)) for (const i of (await store.bundle(l)).items) if (i.item_ref) shown.set(i.item_ref, (shown.get(i.item_ref) ?? 0) + 1);
    const pool = materials.filter((m) => fitsKind(m, "text")).map((m) => ({ ...m, shown: m.seed.item_ref ? (shown.get(m.seed.item_ref) ?? 0) : 0 }));
    const picked = pickPreset(pool, presetItems(preset));
    if (!picked.length) return { kind: "err", message: "Для этого языка нет готовых текстов. Откройте «Примеры для проверки» и нажмите «Прогнать»." };
    const r = await createCheckLink({ pair: preset.pair, kind: "text", uiLang: preset.ui, reviewer: str(fd, "reviewer"), days: 14, ids: picked.map((m) => m.id), token: repeatFormToken(fd) });
    const origin = (env.prodUrl() ?? (await requestOrigin())).replace(/\/+$/, "");
    const url = `${origin}/review/${r.token}`;
    revalidatePath("/admin/reviews");
    return {
      kind: "ok",
      url,
      qr: (await qrSvg(url)).replace("QR-код: голос рассказчика", "QR-код: ссылка проверяющему"),
      items: r.items,
      label: r.link.reviewer_label,
      pair: preset.pair,
      whatsapp: whatsappInvite({ url, lang: preset.ui, minutes: preset.minutes, texts: r.items }),
    };
  } catch (e) {
    if (e instanceof CheckLinkError) return { kind: "err", message: e.message };
    console.error("[admin/quality] пресет ссылки:", e instanceof Error ? e.message : e);
    return { kind: "err", message: "Не удалось создать ссылку. Попробуйте ещё раз." };
  }
}

// ---------------- решения по находкам ----------------

const VERDICTS: Record<string, DecisionVerdict> = { accept: "accepted", reject: "rejected", second: "second", undo: "rejected" };
const DONE: Record<DecisionVerdict, string> = {
  accepted: "Принято — войдёт в следующую правку и в образцы для проверок.",
  rejected: "Отклонено — в правки не попадёт.",
  second: "Спросим второго носителя — слово войдёт в следующую ссылку «слова».",
};

export async function decideAction(fd: FormData): Promise<void> {
  await decider();
  const id = str(fd, "id");
  const v = str(fd, "verdict");
  if (!UUID.test(id)) back(LIST, "Нет такого замечания.", "err");
  const { repo } = digestRepo();
  const [f] = await repo.findings({ ids: [id] });
  if (!f) back(LIST, "Нет такого замечания.", "err");
  if (v === "reopen") {
    // «Вернуть к решению»: снять решение (и скрытие), замечание снова ждёт решения
    await repo.updateFinding(id, undecide(f));
    back(LIST, "Замечание снова ждёт решения.", "ok", "decide");
  }
  const verdict = VERDICTS[v];
  if (!verdict) back(LIST, "Неизвестное решение.", "err");
  if (f.proposal_id) back(LIST, "Замечание уже в правке. Решайте на странице «Правки перед выпуском».", "err");
  const patch = decide(f, verdict, new Date().toISOString(), str(fd, "note"));
  await repo.updateFinding(id, patch);
  back(LIST, DONE[verdict], "ok", "decide");
}

export async function proposeAcceptedAction(fd: FormData): Promise<void> {
  await decider();
  const pair = str(fd, "pair");
  const { repo } = digestRepo();
  const accepted = (await repo.findings({ pair, statuses: OPEN_STATUSES })).filter((f) => !f.proposal_id && f.component !== BANK_COMPONENT && isAccepted(f));
  if (!accepted.length) back(LIST, "Принятых замечаний нет. Сначала нажмите «Принять».", "err");
  const ids = accepted.map((f) => f.id);
  if (!canDispatch()) back(LIST, NO_DISPATCH, "err");
  try {
    await dispatchPropose(pair, "", "button", ids);
  } catch (e) {
    console.error("[admin/quality] quality-propose:", e instanceof Error ? e.message : e);
    back(LIST, NO_DISPATCH, "err");
  }
  back(LIST, `Правка собирается, принятых замечаний в ней: ${ids.length}. Появится через 2–4 минуты на странице «Правки перед выпуском».`);
}

// ---------------- банк ----------------

/** id текста банка (quality_texts) по строке quality_items — через прогон (quality_runs.kind = text). */
async function textIdOfItem(itemRef: string): Promise<string | null> {
  const db = adminQuality();
  if (!db) return null;
  return db.textIdOfItem(itemRef).catch(() => null);
}

export async function bankDecisionAction(fd: FormData): Promise<void> {
  await guard(BANK);
  const itemId = str(fd, "item");
  const itemRef = str(fd, "ref");
  const textId = str(fd, "text");
  const choice = str(fd, "choice");
  if (itemId && !UUID.test(itemId)) back(BANK, "Нет такого текста.", "err");
  let archived = false;
  if (choice === "archive") {
    const id = UUID.test(textId) ? textId : UUID.test(itemRef) ? await textIdOfItem(itemRef) : null;
    if (id) {
      await qualityRepo().repo.setStatus("text", [id], "archived");
      archived = true;
    }
  }
  // #477: решение — в находке про банк (quality_findings, component = bank), отзыв носителя не трогаем: его updated_at
  // не двигается, и quality-digest не разбирает текст заново. Записать не вышло (база до миграции) — прежняя отметка kept.
  if (itemId) {
    const linkId = str(fd, "link");
    const pair = str(fd, "pair");
    const card = {
      item_id: itemId,
      ...(UUID.test(linkId) && isQualityPair(pair) ? { link_id: linkId, pair } : {}),
      title: str(fd, "title").slice(0, 200),
    };
    const how = await decideBank(digestRepo().repo, card, choice === "archive" ? "accepted" : "rejected", new Date().toISOString(), choice === "archive" ? (archived ? "текст в архив" : "не текст примеров") : "текст оставлен");
    if (how === "legacy") await checkStore().store.keepOriginal(itemId);
  }
  if (choice === "archive")
    back(BANK, archived ? "Текст в архиве: носителям больше не выдаём." : "Это постоянный текст, в архив он не уходит. Отметили как решённое.", "ok", "bank");
  back(BANK, "Оставили текст — отметка снята.", "ok", "bank");
}
