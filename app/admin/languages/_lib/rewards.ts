import "server-only";
// Л2e (#1306, флаг review_v2; #1294): награда носителю за принятую сессию — rewardReviewer() Л1f (−50 % за сессию, 100 % на
// цифровую «Стандарт» за 3 сессии, не чаще 1 кода в месяц, печать не входит) → письмо reviewer_reward через Mailer.
//
// Учёт (до своей таблицы, #1310) — app_settings через kv.ts:
//   l2e.reward.link.<id ссылки>  = { accepted_at, by, holder?, status, label? } — «Принять сессию» нажата;
//   l2e.reward.mail.<id ссылки>  = почта носителя, ЗАШИФРОВАННАЯ (ACCOUNT_KEY, AAD «review-email:<hmac>», как review_contacts);
//                                  стирается сразу после письма с кодом;
//   l2e.reward.holder.<hmac>      = { accepted, sinceFull } — принятые сессии носителя (holder = HMAC почты на AUTH_PEPPER).
// Код в логи и в базу не пишем: он уходит только письмом. Почта в логах — первые 12 знаков HMAC.
import { parseAuthEnv } from "@/lib/auth/config";
import { emailHmac, isEmail, normalizeEmail } from "@/lib/auth/core";
import { decryptField, encryptField } from "@/lib/auth/crypto";
import { siteUrl } from "@/lib/hosting";
import { getMailer } from "@/lib/mail";
import { rewardReviewer } from "@/lib/payments/promo/server";
import { kvGet, kvReady, kvSet } from "./kv";
import { isFullReward, rewardLabel, rewardSessions } from "./model";

export type RewardStatus = "sent" | "no_contact" | "cooldown" | "not_configured" | "error";
export interface RewardRow {
  accepted_at: string;
  by: string;
  status: RewardStatus;
  holder?: string;
  label?: string;
  /** Сессия уже засчитана носителю (счётчик holder) — повторное нажатие не считает её второй раз */
  counted?: boolean;
}
interface Holder {
  accepted: number;
  sinceFull: number;
}

function keys() {
  const env = parseAuthEnv({ AUTH_PEPPER: process.env.AUTH_PEPPER, ACCOUNT_KEY: process.env.ACCOUNT_KEY });
  return env.ok ? env.keys : null;
}

const aad = (h: string) => `review-email:${h}`;

/** Носитель оставил почту на итоговом экране: запомнить зашифрованной до награды. Нет ключей / хранилища — молча. */
export async function rememberRewardContact(linkId: string, email: string): Promise<void> {
  const k = keys();
  const addr = normalizeEmail(email);
  if (!k || !kvReady() || !isEmail(addr)) return;
  const h = emailHmac(k.pepper, addr);
  await kvSet(`reward.mail.${linkId}`, { h, enc: encryptField(k.key, addr, aad(h)) });
}

export async function rewardOf(linkId: string): Promise<RewardRow | null> {
  return kvGet<RewardRow>(`reward.link.${linkId}`);
}

export async function rewardsOf(linkIds: readonly string[]): Promise<Map<string, RewardRow>> {
  const out = new Map<string, RewardRow>();
  for (const id of linkIds) {
    const r = await rewardOf(id).catch(() => null);
    if (r) out.set(id, r);
  }
  return out;
}

export async function hasContact(linkId: string): Promise<boolean> {
  return Boolean(await kvGet(`reward.mail.${linkId}`).catch(() => null));
}

/**
 * «Принять сессию» (Данил): отметить принятой → rewardReviewer() → письмо с кодом. Повтор — ничего не делает.
 * Нет почты — сессия принята, награда «ждёт почты» (носитель оставит её на итоговом экране; повторное нажатие выдаст код).
 */
export async function acceptSession(linkId: string, by: string): Promise<RewardRow> {
  if (!kvReady()) throw new Error("Хранилище настроек не настроено на этом окружении (DATABASE_URL).");
  const was = await rewardOf(linkId);
  if (was?.status === "sent") return was;
  const row: RewardRow = { accepted_at: was?.accepted_at ?? new Date().toISOString(), by, status: "no_contact", ...(was?.counted ? { counted: true } : {}) };
  const k = keys();
  const mail = await kvGet<{ h: string; enc: string }>(`reward.mail.${linkId}`);
  if (!k) row.status = "not_configured";
  else if (mail) {
    const addr = decryptField(k.key, mail.enc, aad(mail.h));
    if (addr) {
      row.holder = mail.h;
      const holderKey = `reward.holder.${mail.h}`;
      const h = (await kvGet<Holder>(holderKey)) ?? { accepted: 0, sinceFull: 0 };
      // уже засчитанная (код не выдали: раз в месяц) — та же сессия, не следующая
      const sessions = rewardSessions(row.counted ? h.sinceFull - 1 : h.sinceFull);
      try {
        // email не передаём: письмо promo_code Л1f — для покупателей; носителю — своё письмо с благодарностью
        const r = await rewardReviewer({ holder: mail.h, sessions, email: null });
        if (!r) row.status = "not_configured";
        else {
          row.label = rewardLabel(sessions);
          await getMailer().send("reviewer_reward", addr, {
            code: r.code,
            label: isFullReward(sessions) ? "100 %" : "−50 %",
            what: isFullReward(sessions) ? "цифровая книга «Стандарт»" : "тарифы, язык книги и сказка (печать не входит)",
            sessions,
            url: `${(siteUrl() ?? "").replace(/\/+$/, "")}/`,
          });
          row.status = "sent";
          await kvSet(holderKey, {
            accepted: h.accepted + (row.counted ? 0 : 1),
            sinceFull: isFullReward(sessions) ? 0 : row.counted ? h.sinceFull : h.sinceFull + 1,
          });
          row.counted = true;
          await kvSet(`reward.mail.${linkId}`, null); // почта больше не нужна
        }
      } catch (e) {
        const code = (e as { code?: string })?.code;
        row.status = code === "cooldown" ? "cooldown" : "error";
        // сессия всё равно засчитана носителю — следующая награда учтёт её
        if (code === "cooldown" && !row.counted) {
          await kvSet(holderKey, { accepted: h.accepted + 1, sinceFull: h.sinceFull + 1 });
          row.counted = true;
        }
        console.warn(`[languages] награда ссылки ${linkId.slice(0, 8)}: ${code ?? (e instanceof Error ? e.message.slice(0, 80) : "ошибка")}`);
      }
    }
  }
  await kvSet(`reward.link.${linkId}`, row);
  console.log(`[languages] сессия ${linkId.slice(0, 8)} принята: ${row.status}${row.holder ? ` (носитель ${row.holder.slice(0, 12)})` : ""}`);
  return row;
}
