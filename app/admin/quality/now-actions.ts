"use server";
// #465: действия экрана «Что сделать сейчас» (/admin/quality). Каждое проверяет cookie админа (ADMIN_PIN) и флаг quality_loop.
// Решения по находкам — только человек: «Принять» / «Отклонить» / «Спросить второго носителя»; предложение (PR) — из принятых.
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { requestOrigin } from "@/lib/book/chapter";
import { qrSvg } from "@/lib/book/qr";
import { getDbOrNull } from "@/lib/db";
import { env } from "@/lib/env";
import { flag } from "@/lib/flags";
import { decideBank } from "@/lib/quality/bank-findings";
import { BANK_COMPONENT, OPEN_STATUSES, decide, isAccepted, undecide, type DecisionVerdict } from "@/lib/quality/findings";
import { pickPreset, presetById, presetItems, whatsappInvite } from "@/lib/quality/now";
import { isQualityPair } from "@/lib/quality/types";
import { isAdmin } from "../ai/_lib/session";
import { CheckLinkError, checkStore, createCheckLink, loadMaterials } from "./checks/_lib/store";
import { fitsKind } from "./checks/_lib/materials";
import { canDispatch, digestRepo, dispatchPropose } from "./findings/_lib/store";
import { qualityRepo } from "./_lib/store";

const PATH = "/admin/quality";
const UUID = /^[0-9a-f-]{36}$/i;

const str = (fd: FormData, k: string) => {
  const v = fd.get(k);
  return typeof v === "string" ? v.trim() : "";
};

function back(msg: string, tone: "ok" | "err" = "ok", anchor = ""): never {
  revalidatePath(PATH);
  redirect(`${PATH}?tone=${tone}&msg=${encodeURIComponent(msg.slice(0, 300))}${anchor ? `#${anchor}` : ""}`);
}

async function guard(): Promise<void> {
  if (!(await isAdmin())) redirect("/admin");
  if (!flag("quality_loop")) back("Контур качества выключен (флаг quality_loop).", "err");
}

// ---------------- пресет ссылки ----------------

export type PresetState =
  | { kind: "idle" }
  | { kind: "ok"; url: string; qr: string; items: number; label: string; pair: string; whatsapp: string }
  | { kind: "err"; message: string };

export async function presetLinkAction(_prev: PresetState, fd: FormData): Promise<PresetState> {
  if (!(await isAdmin())) return { kind: "err", message: "Сессия истекла — войдите по PIN в /admin." };
  if (!flag("quality_loop")) return { kind: "err", message: "Контур качества включается флагом quality_loop (превью / staging)." };
  const preset = presetById(str(fd, "preset"));
  if (!preset) return { kind: "err", message: "Нет такого пресета." };
  try {
    const { materials } = await loadMaterials(preset.pair);
    // реже выдававшиеся — первыми: сколько раз материал уже был в ссылках (по item_ref)
    const shown = new Map<string, number>();
    const { store } = checkStore();
    for (const l of (await store.links()).slice(0, 30)) for (const i of (await store.bundle(l)).items) if (i.item_ref) shown.set(i.item_ref, (shown.get(i.item_ref) ?? 0) + 1);
    const pool = materials.filter((m) => fitsKind(m, "text")).map((m) => ({ ...m, shown: m.seed.item_ref ? (shown.get(m.seed.item_ref) ?? 0) : 0 }));
    const picked = pickPreset(pool, presetItems(preset));
    if (!picked.length) return { kind: "err", message: "Нет годных текстов банка для этой пары — «Банк» → «Прогнать»." };
    const r = await createCheckLink({ pair: preset.pair, kind: "text", uiLang: preset.ui, reviewer: str(fd, "reviewer"), days: 14, ids: picked.map((m) => m.id) });
    const origin = (env.prodUrl() ?? (await requestOrigin())).replace(/\/+$/, "");
    const url = `${origin}/review/${r.token}`;
    revalidatePath(PATH);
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
    return { kind: "err", message: "Не удалось создать ссылку — попробуйте ещё раз." };
  }
}

// ---------------- решения по находкам ----------------

const VERDICTS: Record<string, DecisionVerdict> = { accept: "accepted", reject: "rejected", second: "second", undo: "rejected" };
const DONE: Record<DecisionVerdict, string> = {
  accepted: "Принято — войдёт в следующее предложение (PR) и в золотой набор eval.",
  rejected: "Отклонено — в предложения не попадёт.",
  second: "Спросим второго носителя — слово войдёт в режим «слова» следующей ссылки.",
};

export async function decideAction(fd: FormData): Promise<void> {
  await guard();
  const id = str(fd, "id");
  const v = str(fd, "verdict");
  if (!UUID.test(id)) back("Нет такой находки.", "err");
  const { repo } = digestRepo();
  const [f] = await repo.findings({ ids: [id] });
  if (!f) back("Нет такой находки.", "err");
  if (v === "reopen") {
    // «Вернуть к решению»: снять решение (и скрытие), находка снова в «Решить»
    await repo.updateFinding(id, undecide(f));
    back("Находка снова ждёт решения.", "ok", "decide");
  }
  const verdict = VERDICTS[v];
  if (!verdict) back("Неизвестное решение.", "err");
  if (f.proposal_id) back("Находка уже в предложении — решайте во вкладке «Изменения».", "err");
  const patch = decide(f, verdict, new Date().toISOString(), str(fd, "note"));
  await repo.updateFinding(id, patch);
  back(DONE[verdict], "ok", "decide");
}

export async function proposeAcceptedAction(fd: FormData): Promise<void> {
  await guard();
  const pair = str(fd, "pair");
  const { repo } = digestRepo();
  const accepted = (await repo.findings({ pair, statuses: OPEN_STATUSES })).filter((f) => !f.proposal_id && f.component !== BANK_COMPONENT && isAccepted(f));
  if (!accepted.length) back("Принятых находок нет — сначала «Принять».", "err");
  const ids = accepted.map((f) => f.id);
  if (!canDispatch()) back(`Нет GITHUB_TOKEN — Actions → quality-propose вручную: pair ${pair}, ids ${ids.join(",")}`, "err");
  try {
    await dispatchPropose(pair, "", "button", ids);
  } catch (e) {
    console.error("[admin/quality] quality-propose:", e instanceof Error ? e.message : e);
    back(`GitHub не принял запуск — Actions → quality-propose вручную: pair ${pair}, ids ${ids.join(",")}`, "err");
  }
  back(`Предложение ${pair} из ${ids.length} принятых строится — PR quality/${pair}-… появится через 2–4 минуты во вкладке «Изменения».`);
}

// ---------------- банк ----------------

/** id текста банка (quality_texts) по строке quality_items — через прогон (quality_runs.kind = text). */
async function textIdOfItem(itemRef: string): Promise<string | null> {
  const db = getDbOrNull();
  if (!db) return null;
  const { data: qi } = await db.from("quality_items").select("run_id").eq("id", itemRef).maybeSingle();
  const runId = (qi as { run_id?: string } | null)?.run_id;
  if (!runId) return null;
  const { data: run } = await db.from("quality_runs").select("kind, ref_id").eq("id", runId).maybeSingle();
  const r = run as { kind?: string; ref_id?: string } | null;
  return r?.kind === "text" && r.ref_id ? r.ref_id : null;
}

export async function bankDecisionAction(fd: FormData): Promise<void> {
  await guard();
  const itemId = str(fd, "item");
  const itemRef = str(fd, "ref");
  const textId = str(fd, "text");
  const choice = str(fd, "choice");
  if (itemId && !UUID.test(itemId)) back("Нет такого текста.", "err");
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
    const how = await decideBank(digestRepo().repo, card, choice === "archive" ? "accepted" : "rejected", new Date().toISOString(), choice === "archive" ? (archived ? "текст в архив" : "не текст банка") : "текст оставлен");
    if (how === "legacy") await checkStore().store.keepOriginal(itemId);
  }
  if (choice === "archive")
    back(archived ? "Текст банка — в архив: носителям больше не выдаём." : "Это не текст банка (набор eval / демо) — отметили как решённое.", "ok", "bank");
  back("Оставили текст — отметка снята.", "ok", "bank");
}
