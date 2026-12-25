"use server";
// А5-1 (флаг staff_v1): «Провайдеры» — выбор провайдеров ИИ (ai_routes: шаг включён, закреплён за провайдером), оплаты (только
// зарегистрированный адаптер lib/payments/registry) и почты (console / smtp / HTTP API). Право platform_manage (суперадмин).
// Секреты провайдеров — только в окружении: здесь выбирается «кем», а не «с каким ключом».
import { revalidatePath } from "next/cache";
import { AI_STEPS, type AiStep } from "@/lib/ai/types";
import { platformStore } from "@/lib/db/staff";
import { mailDriverChoice, mailDriverChoices, MAIL_DRIVER_SETTING } from "@/lib/mail";
import { envLabel, sendAccessAlert } from "@/lib/privacy/server";
import { adapterStatus, paymentAdapter, PAY_PROVIDER_SETTING } from "@/lib/payments/registry";
import { env } from "@/lib/env";
import { getAdminSource } from "../ai/_lib/data";
import { AdminEditError, checkPinned } from "../ai/_lib/routes";
import { ASK_FIRST, confirmed } from "../_lib/confirm";
import { backWith, superAction } from "../_lib/super";

const PATH = "/admin/providers";
const str = (fd: FormData, k: string) => {
  const v = fd.get(k);
  return typeof v === "string" ? v.trim() : "";
};

async function guard() {
  return superAction(PATH, { action: "platform_manage" });
}

/**
 * 3А: оплата и почта касаются всех семей сразу — нужен ответ на вопрос и свежий код (≤ 10 мин). Вошедшему по запасному PIN код не нужен:
 * это аварийный вход, и если почта сломана, код не придёт — иначе её было бы не починить.
 */
async function guardAsked(fd: FormData, anchor: string) {
  const r = await guard();
  if (r.staff && !r.staff.fresh) backWith(PATH, "err", `Подтвердите вход: войдите кодом ещё раз (/login?next=${PATH}) — код действует 10 минут.`, anchor);
  if (!confirmed(fd)) backWith(PATH, "err", ASK_FIRST, anchor);
}

function stepOf(fd: FormData): AiStep {
  const step = str(fd, "step");
  if (!(AI_STEPS as readonly string[]).includes(step)) backWith(PATH, "err", "Неизвестный шаг ИИ.");
  return step as AiStep;
}

async function ping(text: string) {
  await sendAccessAlert(`⚙️ Суперадминка (${envLabel()}): ${text}`).catch(() => undefined);
}

export async function aiRouteAction(fd: FormData) {
  await guard();
  const step = stepOf(fd);
  const source = getAdminSource();
  try {
    if (str(fd, "op") === "toggle") {
      const enabled = str(fd, "enabled") === "true";
      if (!enabled && !confirmed(fd)) backWith(PATH, "err", ASK_FIRST, `ai-${step}`);
      await source.saveRoute(step, { enabled });
      await ping(`шаг ИИ ${step} ${enabled ? "включён" : "выключен"}`);
      revalidatePath(PATH);
      backWith(PATH, "ok", enabled ? `Шаг ${step} включён.` : `Шаг ${step} выключен — вызовы получат «ИИ недоступен».`, `ai-${step}`);
    }
    const route = await source.getRoute(step);
    const raw = str(fd, "pinned");
    const pinned = checkPinned(route, raw === "" ? null : raw);
    await source.saveRoute(step, { pinned_provider: pinned });
  } catch (e) {
    if (e instanceof AdminEditError) backWith(PATH, "err", e.message, `ai-${step}`);
    throw e;
  }
  revalidatePath(PATH);
  backWith(PATH, "ok", `Шаг ${step}: ${str(fd, "pinned") ? `закреплён за ${str(fd, "pinned")}` : "по порядку маршрута"}.`, `ai-${step}`);
}

export async function payProviderAction(fd: FormData) {
  await guardAsked(fd, "pay");
  const id = str(fd, "provider");
  const a = paymentAdapter(id);
  if (!a) backWith(PATH, "err", "Неизвестный провайдер оплаты.", "pay");
  if (!a.registered) backWith(PATH, "err", `«${a.title}» ещё не подключён: выбрать можно только зарегистрированный адаптер.`, "pay");
  // S2c-0: адаптер с незаданными ключами или тестовый стенд в Production не выбирается (проверка и на сервере, не только кнопкой)
  const st = adapterStatus(a, process.env, env.vercelEnv() === "production");
  if (!st.selectable) backWith(PATH, "err", `«${a.title}» сейчас нельзя выбрать: ${st.label}.`, "pay");
  const store = platformStore();
  if (!store) backWith(PATH, "err", "Хранилище суперадминки не настроено (нужен DATABASE_URL).", "pay");
  await store.setSetting(PAY_PROVIDER_SETTING, a.id, new Date().toISOString());
  await ping(`оплата новых заказов — ${a.id}`);
  revalidatePath(PATH);
  backWith(PATH, "ok", `Новые заказы оплачиваются через «${a.title}».`, "pay");
}

export async function mailDriverAction(fd: FormData) {
  await guardAsked(fd, "mail");
  const id = str(fd, "driver").toLowerCase();
  if (!mailDriverChoices().includes(id)) backWith(PATH, "err", "Неизвестный драйвер почты.", "mail");
  const store = platformStore();
  if (!store) backWith(PATH, "err", "Хранилище суперадминки не настроено (нужен DATABASE_URL).", "mail");
  await store.setSetting(MAIL_DRIVER_SETTING, id, new Date().toISOString());
  await mailDriverChoice({ fresh: true }); // этот экземпляр — сразу; остальные — в течение минуты
  await ping(`почта — ${id}`);
  revalidatePath(PATH);
  backWith(PATH, "ok", `Почта: ${id}. Другие экземпляры сервера подхватят в течение минуты; не хватает секретов — письма идут через console.`, "mail");
}
