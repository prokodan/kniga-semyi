"use server";
// #232: действия /admin/reviews. Каждое проверяет cookie админа (ADMIN_PIN) на сервере.
// Токен новой ссылки возвращается только в ответе действия (показываем один раз) — не в адресе, не в логах.
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { requestOrigin } from "@/lib/book/chapter";
import { env } from "@/lib/env";
import { isLab } from "../ai/_lib/session";
import { MODES, isReviewPair, reviewerLabel } from "./_lib/core";
import { ReviewLinkError, createReviewLink, reviewStore } from "./_lib/store";
import { flag } from "@/lib/flags";
import { repeatFormToken } from "@/lib/repeat-key";
import { isTaskLang, isTaskSize, isTaskType } from "@/app/review/_lib/v2/core";
import { TaskError, createTask } from "@/app/review/_lib/v2/store";
import { ASK_FIRST, confirmed } from "../_lib/confirm";
import { NO_RIGHT } from "../_lib/texts";

export type CreateState =
  | { kind: "idle" }
  | { kind: "ok"; url: string; items: number; label: string; pair: string }
  | { kind: "err"; message: string };

const str = (fd: FormData, k: string) => {
  const v = fd.get(k);
  return typeof v === "string" ? v.trim() : "";
};

export async function createLinkAction(_prev: CreateState, fd: FormData): Promise<CreateState> {
  if (!(await isLab())) return { kind: "err", message: NO_RIGHT };
  const pair = str(fd, "pair");
  const mode = str(fd, "mode");
  if (!isReviewPair(pair)) return { kind: "err", message: "Выберите языковую пару." };
  if (!(MODES as readonly string[]).includes(mode)) return { kind: "err", message: "Выберите режим." };
  try {
    const r = await createReviewLink({
      pair,
      mode: mode as (typeof MODES)[number],
      setId: str(fd, "set"),
      reviewer: str(fd, "reviewer"),
      days: Number(str(fd, "days") || 14),
      token: repeatFormToken(fd),
    });
    const origin = (env.prodUrl() ?? (await requestOrigin())).replace(/\/+$/, "");
    revalidatePath("/admin/reviews");
    return { kind: "ok", url: `${origin}/review/${r.token}`, items: r.items, label: r.link.reviewer_label, pair };
  } catch (e) {
    if (e instanceof ReviewLinkError) return { kind: "err", message: e.message };
    console.error("[admin/reviews] создание ссылки:", e instanceof Error ? e.message : e);
    return { kind: "err", message: "Не удалось создать ссылку. Попробуйте ещё раз." };
  }
}

export async function revokeLinkAction(fd: FormData): Promise<void> {
  if (!(await isLab())) redirect("/admin");
  if (!confirmed(fd)) redirect(`/admin/reviews?tone=err&msg=${encodeURIComponent(ASK_FIRST)}`);
  const id = str(fd, "id");
  if (!/^[0-9a-f-]{36}$/i.test(id)) return;
  await reviewStore().store.revokeLink(id);
  revalidatePath("/admin/reviews");
}

// ---------------- Л1e (#1273, флаг review_v2): «Создать задание» — язык, что проверить, размер → ссылка ----------------

export type TaskState =
  | { kind: "idle" }
  | { kind: "ok"; url: string; cards: number; controls: number; lang: string; type: string }
  | { kind: "err"; message: string };

export async function createTaskAction(_prev: TaskState, fd: FormData): Promise<TaskState> {
  if (!flag("review_v2")) return { kind: "err", message: "Задания носителям на этом сайте выключены." };
  if (!(await isLab())) return { kind: "err", message: NO_RIGHT };
  const lang = str(fd, "lang");
  const type = str(fd, "type");
  const size = str(fd, "size");
  if (!isTaskLang(lang)) return { kind: "err", message: "Выберите язык." };
  if (!isTaskType(type)) return { kind: "err", message: "Выберите, что проверить." };
  if (!isTaskSize(size)) return { kind: "err", message: "Выберите размер." };
  // дополнение Данила: «Кому» обязательно (хранятся только инициалы), срок — как у ссылок v1 (по умолчанию 14 дней, 1–90)
  const reviewer = str(fd, "reviewer");
  if (!reviewerLabel(reviewer)) return { kind: "err", message: "Укажите, кому ссылка — имя носителя (сохраним только инициалы)." };
  const days = Number(str(fd, "days") || 14);
  if (!Number.isFinite(days) || days < 1) return { kind: "err", message: "Срок — число дней от 1 до 90." };
  try {
    const r = await createTask({ lang, type, size, reviewer, days, token: repeatFormToken(fd) });
    const origin = (env.prodUrl() ?? (await requestOrigin())).replace(/\/+$/, "");
    revalidatePath("/admin/reviews");
    return { kind: "ok", url: `${origin}/review/${r.token}`, cards: r.cards, controls: r.controls, lang, type };
  } catch (e) {
    if (e instanceof TaskError) return { kind: "err", message: e.message };
    console.error("[admin/reviews] задание v2:", e instanceof Error ? e.message : e);
    return { kind: "err", message: "Не удалось создать задание. Попробуйте ещё раз." };
  }
}
