import "server-only";
// «Режим семьи по приглашению» (чат D3): какой набор labs получает семья, созданная по /start?invite=….
//
// По образцу режима новых семей киоска (./kiosk-switch.ts, KIOSK_MODE_KEY): одна строка `app_settings`
// (key = 'invite_mode', value = {"mode": "v2" | "v2new" | "v2plus"}), таблица — та же (миграция 20261203190000). Переключается в
// /admin/families без выкладки; staging и прод — разные базы, у каждой своя строка.
// Строки нет, таблицы ещё нет или база не ответила — «не выбран»: labs = TEAM_INVITE_LABS, как до чата D3.
//
// @deprecated Чат 2A (07.12): нигде не вызывается — семья по приглашению всегда v2+ (newFamilyLabs("family"),
// lib/flags/presets.ts), строка invite_mode не читается. Удалить в 2C+.
import { getDbOrNull } from "@/lib/db";
import { parseInviteMode, type InviteModeSetting } from "./presets";

export const INVITE_MODE_KEY = "invite_mode";

const g = globalThis as { __inviteMode?: InviteModeSetting };

/** Режим семьи по приглашению: "v2" / "v2new" / "v2plus" или null — «не выбран». Ошибку чтения не бросает. */
export async function inviteMode(): Promise<InviteModeSetting> {
  const db = getDbOrNull();
  if (!db) return g.__inviteMode ?? null;
  try {
    const { data, error } = await db.from("app_settings").select("value").eq("key", INVITE_MODE_KEY).maybeSingle();
    if (error) throw new Error(error.message);
    return parseInviteMode((data as { value?: unknown } | null)?.value);
  } catch (e) {
    console.warn("[invite_mode] режим не прочитан — как «не выбран»:", e instanceof Error ? e.message : e);
    return null;
  }
}

/** Режим из админки: "v2" / "v2new" / "v2plus" — выбран, null — «не выбран» (строку удаляем). */
export async function setInviteMode(mode: InviteModeSetting): Promise<void> {
  const db = getDbOrNull();
  if (!db) {
    g.__inviteMode = mode;
    return;
  }
  const r =
    mode === null
      ? await db.from("app_settings").delete().eq("key", INVITE_MODE_KEY)
      : await db.from("app_settings").upsert({ key: INVITE_MODE_KEY, value: { mode }, updated_at: new Date().toISOString() });
  if (r.error) throw new Error(`app_settings: ${r.error.message}`);
}
