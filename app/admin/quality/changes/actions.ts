"use server";
// #355: «Одобрить» (= слить PR squash через GitHub API) и «Отклонить» (причина, PR закрывается) во вкладке «Изменения».
// Каждое действие проверяет cookie админа (ADMIN_PIN) и флаг quality_loop; «Одобрить» заново проверяет все условия на
// сервере (ci + e2e + flag-line зелёные, eval по паре без 🔴 и для последнего коммита) — кнопку в HTML не доверяем.
// Авто-слияния нет (решение Данила): только человек нажимает кнопку. Бот и статус в базе после закрытия PR — job closed
// workflow eval (сходится и при слиянии / закрытии руками в GitHub).
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { flag } from "@/lib/flags";
import { approvalGate, asPairEval } from "@/lib/quality/proposal-eval";
import { PAIR_RU, isQualityPair } from "@/lib/quality/types";
import { isAdmin } from "../../ai/_lib/session";
import { closePr, getProposal, mergePr, mergeToken, prInfo, updateProposal } from "./_lib/store";

const str = (fd: FormData, k: string) => {
  const v = fd.get(k);
  return typeof v === "string" ? v.trim() : "";
};

function back(msg: string, tone: "ok" | "err" = "ok", id?: string): never {
  revalidatePath("/admin/quality/changes");
  revalidatePath("/admin/quality/history");
  const q = new URLSearchParams({ tone, msg: msg.slice(0, 300), ...(id ? { id } : {}) });
  redirect(`/admin/quality/changes?${q}`);
}

async function guard(fd: FormData): Promise<string> {
  if (!(await isAdmin())) redirect("/admin");
  if (!flag("quality_loop")) back("Контур качества выключен (флаг quality_loop).", "err");
  const id = str(fd, "id");
  if (!/^[0-9a-f-]{36}$/i.test(id)) back("Нет такого предложения.", "err");
  return id;
}

export async function approveAction(fd: FormData): Promise<void> {
  const id = await guard(fd);
  const p = await getProposal(id);
  if (!p) back("Нет такого предложения.", "err");
  const { pr, checks } = await prInfo(p.pr_number);
  const gate = approvalGate({
    status: p.status,
    prNumber: p.pr_number,
    hasToken: Boolean(mergeToken()),
    pr,
    checks,
    before: asPairEval(p.eval_before),
    after: asPairEval(p.eval_after),
  });
  if (!gate.ok) back(`Одобрить нельзя: ${gate.reason}`, "err", id);
  try {
    const pair = isQualityPair(p.pair) ? PAIR_RU[p.pair] : p.pair;
    await mergePr(p.pr_number!, pr!.head_sha, `[v2 Q] ${pair}: правка по отзывам носителей`);
  } catch (e) {
    console.error("[admin/quality/changes] merge:", e instanceof Error ? e.message : e);
    back(`GitHub не слил PR #${p.pr_number}: ${e instanceof Error ? e.message : "ошибка"}. Проверьте права токена (Pull requests + Contents).`, "err", id);
  }
  await updateProposal(id, { status: "approved", error: null });
  back(`PR #${p.pr_number} слит — правка в main. Уведомление в бот пришлёт workflow eval через минуту.`, "ok", id);
}

export async function rejectAction(fd: FormData): Promise<void> {
  const id = await guard(fd);
  const reason = str(fd, "reason").replace(/\s+/g, " ").slice(0, 500);
  if (reason.length < 3) back("Напишите причину — хотя бы пару слов: она уйдёт в PR и в историю.", "err", id);
  const p = await getProposal(id);
  if (!p) back("Нет такого предложения.", "err");
  if (p.status === "approved") back("Предложение уже слито — отклонить нельзя.", "err", id);
  // сначала причина в базе — job closed workflow eval возьмёт её для бота
  await updateProposal(id, { status: "rejected", reject_reason: reason });
  if (!p.pr_number) back("Отклонено. PR не было — закрывать нечего.", "ok", id);
  const { pr } = await prInfo(p.pr_number);
  if (pr && pr.state !== "open") back(`Отклонено. PR #${p.pr_number} уже закрыт.`, "ok", id);
  if (!mergeToken()) back(`Отклонено в базе, но PR #${p.pr_number} не закрыт: нет QUALITY_MERGE_TOKEN — закройте PR руками.`, "err", id);
  try {
    await closePr(p.pr_number, reason);
  } catch (e) {
    console.error("[admin/quality/changes] close:", e instanceof Error ? e.message : e);
    back(`Отклонено в базе, но GitHub не закрыл PR #${p.pr_number} — закройте руками.`, "err", id);
  }
  back(`Отклонено, PR #${p.pr_number} закрыт с причиной. Уведомление в бот — через минуту.`, "ok", id);
}
