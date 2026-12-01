"use server";
// #464 / #497: действие /admin/chapters «Собрать главы семьи сейчас» (внутренний инструмент). Проверяет cookie админа.
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { requestOrigin } from "@/lib/book/chapter";
import { getDbOrNull } from "@/lib/db";
import { env } from "@/lib/env";
import { isAdmin } from "../ai/_lib/session";
import { assembleFamilyNow } from "./_lib/assemble-now";

const PATH = "/admin/chapters";

function back(message: string, kind: "ok" | "err" = "ok"): never {
  revalidatePath(PATH);
  redirect(`${PATH}?${new URLSearchParams({ [kind]: message.slice(0, 600) }).toString()}#now`);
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
