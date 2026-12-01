"use server";
// #464 / #497: действие /admin/chapters «Собрать главы семьи сейчас» (внутренний инструмент). Проверяет cookie админа.
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { fireChapter } from "@/lib/book/assemble/fire";
import { requestOrigin } from "@/lib/book/chapter";
import { planReview } from "@/lib/book/level/review";
import type { BookChapter } from "@/lib/types";
import { getDbOrNull } from "@/lib/db";
import { env } from "@/lib/env";
import { isAdmin } from "../ai/_lib/session";
import { assembleFamilyNow } from "./_lib/assemble-now";

const PATH = "/admin/chapters";

function back(message: string, kind: "ok" | "err" = "ok", anchor = "now"): never {
  revalidatePath(PATH);
  redirect(`${PATH}?${new URLSearchParams({ [kind]: message.slice(0, 600) }).toString()}#${anchor}`);
}

export async function assembleNowAction(fd: FormData): Promise<void> {
  if (!(await isAdmin())) redirect("/admin");
  const family = String(fd.get("family") ?? "").trim();
  if (!/^[0-9a-f-]{36}$/i.test(family)) back("Выберите семью.", "err");
  const db = getDbOrNull();
  if (!db) back("База не настроена — собирать нечего.", "err");
  const secret = env.cronSecret();
  if (!secret) back("На этом окружении не задан CRON_SECRET — шаги сборки (/api/cron/assemble) запустить нечем.", "err");
  let res: Awaited<ReturnType<typeof assembleFamilyNow>>;
  try {
    res = await assembleFamilyNow(db, family, { origin: await requestOrigin(), secret, force: fd.get("force") === "on" });
  } catch (e) {
    console.error("[admin/chapters] собрать сейчас:", e instanceof Error ? e.message : e);
    back("Не удалось запустить сборку. Попробуйте ещё раз через минуту.", "err");
  }
  back(res.message, res.ok ? "ok" : "err");
}

/**
 * Волна 3a: проверка главы человеком. «Показывать рассказами» — у готовой главы; «Всё равно показать главой» — у
 * отклонённой, только если отказ по связности или голосу (правило — lib/book/level/review.ts, кнопки без него нет и
 * действие его перепроверяет); «Вернуть как было» — снять решение. Пишем кто / когда / что в book_chapters.review.
 * По умолчанию ничего не меняется. После решения запускаем шаг главы: выпущенной главе нужен перевод, соседней — связка.
 */
export async function reviewChapterAction(fd: FormData): Promise<void> {
  if (!(await isAdmin())) redirect("/admin");
  const id = String(fd.get("id") ?? "").trim();
  const action = String(fd.get("action") ?? "").trim();
  const by = String(fd.get("by") ?? "");
  if (!/^[0-9a-f-]{36}$/i.test(id)) back("Не нашли главу — обновите страницу.", "err", "chapters");
  const db = getDbOrNull();
  if (!db) back("База не настроена.", "err", "chapters");
  const found = await db.from("book_chapters").select("*").eq("id", id).maybeSingle();
  if (found.error || !found.data) back("Не нашли главу — обновите страницу.", "err", "chapters");
  const row = found.data as BookChapter;
  const plan = planReview(row, action, by);
  if (!plan.ok) back(plan.message, "err", "chapters");
  const upd = await db.from("book_chapters").update({ review: plan.review }).eq("id", id);
  if (upd.error) {
    console.error("[admin/chapters] решение по главе:", upd.error.message);
    back("Не удалось сохранить решение. Если миграция ещё не применена — запустите migrate и попробуйте ещё раз.", "err", "chapters");
  }
  console.log(`[admin/chapters] ${row.family_id.slice(0, 8)}/${row.block}: ${action}${plan.review ? ` — ${plan.review.by}` : ""}`);
  const secret = env.cronSecret();
  if (secret) await fireChapter(await requestOrigin(), secret, { familyId: row.family_id, storytellerId: row.storyteller_id, block: row.block });
  back(plan.message, "ok", "chapters");
}
