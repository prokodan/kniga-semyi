"use server";
// Л1f (16.12): действия /admin/promo — создать кампанию (с кодом кампании или личными кодами / подарками), выключить кампанию
// или код. Только сотрудник с правом service_manage (lib/authz). Личные коды и подарки возвращаются ОДИН раз — в состоянии
// формы (не в адресе страницы и не в логе); в базе только хэш. Письмо с кодом — сразу через порт почты, не в очередь jobs.
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { requireActor } from "@/lib/authz/server";
import { findSku } from "@/lib/payments/catalog";
import { prettyCode, PROMO_GROUPS, type PromoKind } from "@/lib/payments/promo/core";
import { mailPromoCode, promoEmailHash, promoLink, promoService } from "@/lib/payments/promo/server";
import { PromoError } from "@/lib/payments/promo/service";
import { promoStore } from "@/lib/db/promo";
import { repeatFormId } from "@/lib/repeat-key";
import { confirmed } from "../_lib/confirm";
import { adminActorId } from "../_lib/privacy";

export interface CreatePromoState {
  ok: boolean;
  message: string;
  /** Личные коды / подарки — показываются один раз */
  codes?: string[];
  /** Код кампании и ссылка, которая подставит его на оплате */
  campaignCode?: string;
  link?: string;
  mailed?: boolean;
  /** Эта кампания создана — ключ формы пора сменить (RepeatKey used), следующая будет новой */
  id?: string;
}

const num = (v: FormDataEntryValue | null): number | null => {
  const s = typeof v === "string" ? v.trim().replace(/\s+/g, "") : "";
  if (!s) return null;
  return /^\d{1,9}$/.test(s) ? Number(s) : Number.NaN;
};
const str = (v: FormDataEntryValue | null) => (typeof v === "string" ? v.trim() : "");
const isEmail = (s: string) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(s) && s.length <= 200;

async function canManage(): Promise<boolean> {
  return requireActor("staff", { action: "service_manage" }).then(
    () => true,
    () => false,
  );
}

export async function createPromoAction(_prev: CreatePromoState | null, fd: FormData): Promise<CreatePromoState> {
  if (!(await canManage())) return { ok: false, message: "Нет прав или сессия истекла — войдите в /admin ещё раз." };
  const promo = promoService();
  if (!promo) return { ok: false, message: "Промокоды не настроены: нет базы (DATABASE_URL) или AUTH_PEPPER." };
  const kind = str(fd.get("kind")) as PromoKind;
  if (!["campaign", "personal", "gift"].includes(kind)) return { ok: false, message: "Выберите тип кода." };
  const dk = str(fd.get("discountKind"));
  const discountKind = kind === "gift" ? "free" : dk === "kzt" ? "kzt" : dk === "free" ? "free" : "pct";
  if (discountKind === "free" && !confirmed(fd)) return { ok: false, message: "Код на 100 % отдаёт покупку бесплатно — отметьте «Да, отдаём бесплатно»." };
  const value = num(fd.get("value"));
  const days = num(fd.get("days"));
  const maxUses = num(fd.get("maxUses"));
  const budget = num(fd.get("budget"));
  const count = num(fd.get("count")) ?? 1;
  for (const [n, v] of [["Скидка", value], ["Срок", days], ["Лимит", maxUses], ["Бюджет", budget], ["Сколько кодов", count]] as const) {
    if (v !== null && Number.isNaN(v)) return { ok: false, message: `${n} — целое число.` };
  }
  if (kind !== "campaign" && (count < 1 || count > 100)) return { ok: false, message: "Личных кодов за раз — от 1 до 100." };
  const skus = fd.getAll("skus").map(String).filter((s) => PROMO_GROUPS.some((g) => g.id === s));
  const giftSku = str(fd.get("giftSku")) || null;
  if (giftSku && !findSku(giftSku)) return { ok: false, message: "Такого товара нет." };
  const email = str(fd.get("email")).toLowerCase();
  if (email && !isEmail(email)) return { ok: false, message: "Почта указана с ошибкой." };
  if (email && kind === "campaign") return { ok: false, message: "Привязка к почте — у личных кодов и подарков." };
  // #2051: id кампании и коды выводятся из ключа формы и её содержимого — повтор после потерянного ответа покажет тот же набор
  const id = repeatFormId(fd);
  try {
    const text = kind === "campaign" ? str(fd.get("code")) || `KNIGA-${promo.codeFor(id).slice(0, 4)}` : "";
    if (text) await promo.assertCodeFree(text, id);
    const campaign = await promo.createCampaign({
      id,
      kind,
      title: str(fd.get("title")),
      discountKind,
      discountValue: value ?? 0,
      skus,
      giftSku,
      ...(days !== null ? { days: days > 0 ? days : null } : {}),
      ...(maxUses !== null ? { maxUses: maxUses > 0 ? maxUses : null } : {}),
      budgetKzt: budget,
      firstPurchaseOnly: fd.get("firstPurchase") === "on",
      allowFreePrint: fd.get("allowFreePrint") === "on",
      createdBy: await adminActorId(),
    });
    revalidatePath("/admin/promo");
    if (kind === "campaign") {
      const code = await promo.addCampaignCode(campaign, text);
      return { ok: true, message: `Кампания «${campaign.title}» создана.`, campaignCode: code.code_text!, link: promoLink(code.code_text!), id: campaign.id };
    }
    const emailHash = email ? await promoEmailHash(email) : null;
    const codes: string[] = [];
    for (let i = 0; i < count; i++) codes.push((await promo.issueCode({ campaign, emailHash, repeat: id ? `${id}:${i}` : null })).code);
    const mailed = email && fd.get("sendMail") === "on" ? await mailPromoCode(email, codes[0]!, campaign, str(fd.get("mailLang"))) : false;
    return {
      ok: true,
      message: `Кампания «${campaign.title}» создана, кодов: ${codes.length}. Скопируйте их сейчас — больше они не покажутся.`,
      codes: codes.map(prettyCode),
      mailed,
      id: campaign.id,
    };
  } catch (e) {
    if (e instanceof PromoError) return { ok: false, message: e.message };
    console.error("[promo] создание кампании:", e instanceof Error ? e.message.slice(0, 160) : "ошибка");
    return { ok: false, message: "Не получилось создать — попробуйте ещё раз." };
  }
}

function back(kind: "ok" | "err", message: string, campaign?: string): never {
  const q = new URLSearchParams({ [kind]: message, ...(campaign ? { c: campaign } : {}) });
  redirect(`/admin/promo?${q.toString()}`);
}

/** «Выключить» / «Включить» кампанию целиком (все её коды). */
export async function toggleCampaignAction(fd: FormData) {
  if (!(await canManage())) back("err", "Нет прав или сессия истекла.");
  const id = str(fd.get("id"));
  const on = fd.get("on") === "1";
  const store = promoStore();
  if (!store || !/^[0-9a-f-]{36}$/.test(id)) back("err", "Кампания не найдена.");
  await store.setCampaignActive(id, on);
  console.info(`[promo] кампания ${id.replace(/-/g, "").slice(0, 8)}: ${on ? "включена" : "выключена"}`);
  revalidatePath("/admin/promo");
  back("ok", on ? "Кампания включена." : "Кампания выключена — её коды больше не подходят.", str(fd.get("return")) === "detail" ? id : undefined);
}

/** «Выключить» / «Включить» один код. */
export async function toggleCodeAction(fd: FormData) {
  if (!(await canManage())) back("err", "Нет прав или сессия истекла.");
  const id = str(fd.get("id"));
  const campaign = str(fd.get("campaign"));
  const on = fd.get("on") === "1";
  const store = promoStore();
  if (!store || !/^[0-9a-f-]{36}$/.test(id)) back("err", "Код не найден.");
  await store.setCodeActive(id, on);
  revalidatePath("/admin/promo");
  back("ok", on ? "Код включён." : "Код выключен.", /^[0-9a-f-]{36}$/.test(campaign) ? campaign : undefined);
}
