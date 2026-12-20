import "server-only";
// Л2e (#1306, флаг review_v2; #1294): награда носителю за принятую сессию — rewardReviewer() Л1f (−50 % за сессию, 100 % на
// цифровую «Стандарт» за 3 сессии, не чаще 1 кода в месяц, печать не входит) → письмо reviewer_reward через Mailer.
//
// Учёт — свои таблицы через порт lib/db/langs (Л4d, #1310; раньше — app_settings l2e.reward.*, перенесены миграцией):
//   review_rewards (на ссылку): «Принять сессию» нажата (accepted_*), статус, носитель, подпись; почта носителя до награды —
//     ЗАШИФРОВАННАЯ (ACCOUNT_KEY, AAD «review-email:<hmac>», как review_contacts), стирается сразу после письма с кодом;
//   review_reward_holders (на носителя, holder = HMAC почты на AUTH_PEPPER): принятые сессии и «с последней полной».
// Код в логи и в базу не пишем: он уходит только письмом. Почта в логах — первые 12 знаков HMAC.
import { parseAuthEnv } from "@/lib/auth/config";
import { emailHmac, isEmail, normalizeEmail } from "@/lib/auth/core";
import { decryptField, encryptField } from "@/lib/auth/crypto";
import { siteUrl } from "@/lib/hosting";
import { getMailer } from "@/lib/mail";
import { recipientMailLang, withMailLang } from "@/lib/mail/lang";
import { rewardReviewer } from "@/lib/payments/promo/server";
import { langsStore, type LangsStore, type RewardRec, type RewardStatus } from "@/lib/db/langs";
import { isFullReward, rewardLabel, rewardSessions } from "./model";

export type { RewardStatus } from "@/lib/db/langs";

export interface RewardRow {
  accepted_at: string;
  by: string;
  status: RewardStatus;
  holder?: string;
  label?: string;
  /** Сессия уже засчитана носителю (счётчик holder) — повторное нажатие не считает её второй раз */
  counted?: boolean;
}

function keys() {
  const env = parseAuthEnv({ AUTH_PEPPER: process.env.AUTH_PEPPER, ACCOUNT_KEY: process.env.ACCOUNT_KEY });
  return env.ok ? env.keys : null;
}

const aad = (h: string) => `review-email:${h}`;

/** Носитель оставил почту на итоговом экране: запомнить зашифрованной до награды. Нет ключей / хранилища — молча. */
/** Учёт наград настроен на этом окружении (есть хранилище lib/db/langs). */
export const rewardsReady = (store: LangsStore | null = langsStore()) => store !== null;

export async function rememberRewardContact(linkId: string, email: string, store: LangsStore | null = langsStore()): Promise<void> {
  const k = keys();
  const addr = normalizeEmail(email);
  if (!k || !store || !isEmail(addr)) return;
  const h = emailHmac(k.pepper, addr);
  await store.saveReward(linkId, { mail_h: h, mail_enc: encryptField(k.key, addr, aad(h)) });
}

/** Строка учёта → строка экрана; null — «Принять сессию» ещё не нажата. */
export function rowOf(r: RewardRec | null): RewardRow | null {
  if (!r?.accepted_at || !r.status) return null;
  return {
    accepted_at: r.accepted_at,
    by: r.accepted_by ?? "",
    status: r.status,
    ...(r.holder ? { holder: r.holder } : {}),
    ...(r.label ? { label: r.label } : {}),
    ...(r.counted ? { counted: true } : {}),
  };
}

export async function rewardOf(linkId: string, store: LangsStore | null = langsStore()): Promise<RewardRow | null> {
  return store ? rowOf(await store.reward(linkId)) : null;
}

export async function rewardsOf(linkIds: readonly string[], store: LangsStore | null = langsStore()): Promise<Map<string, RewardRow>> {
  const out = new Map<string, RewardRow>();
  if (!store || !linkIds.length) return out;
  for (const r of await store.rewards(linkIds)) {
    const row = rowOf(r);
    if (row) out.set(r.link_id, row);
  }
  return out;
}

export async function hasContact(linkId: string, store: LangsStore | null = langsStore()): Promise<boolean> {
  return Boolean(store && (await store.reward(linkId).catch(() => null))?.mail_enc);
}

/**
 * «Принять сессию» (Данил): отметить принятой → rewardReviewer() → письмо с кодом. Повтор — ничего не делает.
 * Нет почты — сессия принята, награда «ждёт почты» (носитель оставит её на итоговом экране; повторное нажатие выдаст код).
 */
export async function acceptSession(linkId: string, by: string, store: LangsStore | null = langsStore(), lang?: string | null): Promise<RewardRow> {
  if (!store) throw new Error("Учёт наград не настроен на этом окружении: задайте DATABASE_URL в Vercel Env (Preview / Production) и перезапустите деплой.");
  const rec = await store.reward(linkId);
  const was = rowOf(rec);
  if (was?.status === "sent") return was;
  const row: RewardRow = { accepted_at: was?.accepted_at ?? new Date().toISOString(), by, status: "no_contact", ...(was?.counted ? { counted: true } : {}) };
  const k = keys();
  const mail = rec?.mail_h && rec.mail_enc ? { h: rec.mail_h, enc: rec.mail_enc } : null;
  let clearMail = false;
  if (!k) row.status = "not_configured";
  else if (mail) {
    const addr = decryptField(k.key, mail.enc, aad(mail.h));
    if (addr) {
      row.holder = mail.h;
      const rh = await store.holder(mail.h);
      const h = { accepted: rh?.accepted ?? 0, sinceFull: rh?.since_full ?? 0 };
      // уже засчитанная (код не выдали: раз в месяц) — та же сессия, не следующая
      const sessions = rewardSessions(row.counted ? h.sinceFull - 1 : h.sinceFull);
      try {
        // email не передаём: письмо promo_code Л1f — для покупателей; носителю — своё письмо с благодарностью
        const r = await rewardReviewer({ holder: mail.h, sessions, email: null });
        if (!r) row.status = "not_configured";
        else {
          row.label = rewardLabel(sessions);
          // Х-финал (#1650): письмо — на языке сессии носителя (i18n_v1); what — русская строка для ru, на других языках письмо
          // называет награду само по sessions
          await withMailLang(recipientMailLang(lang), () =>
            getMailer().send("reviewer_reward", addr, {
              code: r.code,
              label: isFullReward(sessions) ? "100 %" : "−50 %",
              what: isFullReward(sessions) ? "цифровая книга «Стандарт»" : "тарифы, язык книги и сказка (печать не входит)",
              sessions,
              url: `${(siteUrl() ?? "").replace(/\/+$/, "")}/`,
            }),
          );
          row.status = "sent";
          await store.saveHolder({
            holder: mail.h,
            accepted: h.accepted + (row.counted ? 0 : 1),
            since_full: isFullReward(sessions) ? 0 : row.counted ? h.sinceFull : h.sinceFull + 1,
          });
          row.counted = true;
          clearMail = true; // почта больше не нужна
        }
      } catch (e) {
        const code = (e as { code?: string })?.code;
        row.status = code === "cooldown" ? "cooldown" : "error";
        // сессия всё равно засчитана носителю — следующая награда учтёт её
        if (code === "cooldown" && !row.counted) {
          await store.saveHolder({ holder: mail.h, accepted: h.accepted + 1, since_full: h.sinceFull + 1 });
          row.counted = true;
        }
        console.warn(`[languages] награда ссылки ${linkId.slice(0, 8)}: ${code ?? (e instanceof Error ? e.message.slice(0, 80) : "ошибка")}`);
      }
    }
  }
  await store.saveReward(linkId, {
    accepted_at: row.accepted_at,
    accepted_by: row.by,
    status: row.status,
    holder: row.holder ?? null,
    label: row.label ?? null,
    counted: row.counted === true,
    ...(clearMail ? { mail_h: null, mail_enc: null } : {}),
  });
  console.log(`[languages] сессия ${linkId.slice(0, 8)} принята: ${row.status}${row.holder ? ` (носитель ${row.holder.slice(0, 12)})` : ""}`);
  return row;
}
