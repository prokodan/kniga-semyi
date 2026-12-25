"use server";
// #353: действия «Проверки перевода» на странице «Задания носителям». Каждое проверяет cookie админа (ADMIN_PIN) и флаг quality_loop на сервере.
// Токен новой ссылки возвращается только в ответе действия (показываем один раз вместе с QR) — не в логах.
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { requestOrigin } from "@/lib/book/chapter";
import { qrSvg } from "@/lib/book/qr";
import { env } from "@/lib/env";
import { flag } from "@/lib/flags";
import { repeatFormToken } from "@/lib/repeat-key";
import { isLab } from "@/app/admin/ai/_lib/session";
import { isReviewPair } from "@/app/admin/reviews/_lib/core";
import { isCheckKind, isUiLang } from "./_lib/core";
import { CheckLinkError, checkStore, createCheckLink } from "./_lib/store";
import { ASK_FIRST, confirmed } from "../../_lib/confirm";
import { NO_RIGHT, QUALITY_OFF as OFF } from "../../_lib/texts";

export type CreateCheckState =
  | { kind: "idle" }
  | { kind: "ok"; url: string; qr: string; items: number; label: string; pair: string; mode: string }
  | { kind: "err"; message: string };

const str = (fd: FormData, k: string) => {
  const v = fd.get(k);
  return typeof v === "string" ? v.trim() : "";
};

const PATH = "/admin/reviews";

export async function createCheckAction(_prev: CreateCheckState, fd: FormData): Promise<CreateCheckState> {
  if (!(await isLab())) return { kind: "err", message: NO_RIGHT };
  if (!flag("quality_loop")) return { kind: "err", message: OFF };
  const pair = str(fd, "pair");
  const kind = str(fd, "kind");
  const ui = str(fd, "ui_lang");
  if (!isReviewPair(pair)) return { kind: "err", message: "Выберите языковую пару." };
  if (!isCheckKind(kind)) return { kind: "err", message: "Выберите, что проверять." };
  if (!isUiLang(ui)) return { kind: "err", message: "Выберите язык интерфейса проверяющего." };
  const ids = fd.getAll("item").filter((v): v is string => typeof v === "string" && v.length < 120);
  // #366: свои фокус-слова для «слов» — поле terms:<id> (только у отмеченных; сверяются с переводом на сервере)
  const terms = new Map<string, string>();
  if (kind === "terms") for (const id of ids) if (fd.has(`terms:${id}`)) terms.set(id, str(fd, `terms:${id}`).slice(0, 600));
  try {
    const r = await createCheckLink({ pair, kind, uiLang: ui, reviewer: str(fd, "reviewer"), days: Number(str(fd, "days") || 14), ids, terms, token: repeatFormToken(fd) });
    const origin = (env.prodUrl() ?? (await requestOrigin())).replace(/\/+$/, "");
    const url = `${origin}/review/${r.token}`;
    revalidatePath(PATH);
    return { kind: "ok", url, qr: (await qrSvg(url)).replace("QR-код: голос рассказчика", "QR-код: ссылка проверяющему"), items: r.items, label: r.link.reviewer_label, pair, mode: kind };
  } catch (e) {
    if (e instanceof CheckLinkError) return { kind: "err", message: e.message };
    console.error("[admin/quality/checks] создание ссылки:", e instanceof Error ? e.message : e);
    return { kind: "err", message: "Не удалось создать ссылку. Попробуйте ещё раз." };
  }
}

export async function revokeCheckAction(fd: FormData): Promise<void> {
  if (!(await isLab())) redirect("/admin");
  if (!confirmed(fd)) redirect(`${PATH}?tone=err&msg=${encodeURIComponent(ASK_FIRST)}`);
  const id = str(fd, "id");
  if (!/^[0-9a-f-]{36}$/i.test(id)) return;
  await checkStore().store.revoke(id);
  revalidatePath(PATH);
}
