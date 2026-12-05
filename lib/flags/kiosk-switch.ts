import "server-only";
// «Киоск на v2» (#587, чат N4): где хранится переключатель и как он решается.
//
// Решение (минимальное): флаг окружения `kiosk_v2` в реестре (scope "global") — по умолчанию как все флаги: Production
// выключен, staging / превью / CI включён (FLAGS_ON=*), «как в проде» (FLAGS_ON=none) выключен. Поверх — переключатель
// в /admin/families: одна строка `app_settings` (key = 'kiosk_v2', value = {"on": true|false}), миграция
// 20261203190000. Строки нет — решает окружение; кнопка «Как в окружении» её удаляет. Так прод включается и выключается
// без выкладки и без смены переменных Vercel, а staging и прод — разные базы, у каждой своя строка.
// Таблицы ещё нет (выкладка раньше миграции) или база не ответила — «не задан», решает окружение.
import { getDbOrNull } from "@/lib/db";
import { flag } from "./index";
import { parseKioskSetting, resolveKioskV2, type KioskSwitchSetting, type KioskV2State } from "./kiosk";
import { kioskModeLabs, parseKioskMode, type KioskModeSetting } from "./presets";
import type { FlagName } from "./registry";

export const KIOSK_SETTING_KEY = "kiosk_v2";
/**
 * Чат P4: режим новой семьи киоска — «v2» (KIOSK_LABS + "!multi_topic", "!long_record") или «новая v2» (KIOSK_LABS +
 * multi_topic + long_record). Вторая строка той же таблицы: key = 'kiosk_v2_mode', value = {"mode": "v2" | "v2new" | "v2plus"}.
 * Строки нет — «не выбран»: labs = KIOSK_LABS, как раньше (флаги #677 решает окружение). Действует, только когда
 * «Киоск на v2» включён.
 */
export const KIOSK_MODE_KEY = "kiosk_v2_mode";

/** «Киоск на v2» + режим новой семьи киоска. */
export type KioskV2ModeState = KioskV2State & { mode: KioskModeSetting };

const g = globalThis as { __kioskV2Setting?: KioskSwitchSetting; __kioskV2Mode?: KioskModeSetting };

async function readMode(): Promise<KioskModeSetting> {
  const db = getDbOrNull();
  if (!db) return g.__kioskV2Mode ?? null;
  try {
    const { data, error } = await db.from("app_settings").select("value").eq("key", KIOSK_MODE_KEY).maybeSingle();
    if (error) throw new Error(error.message);
    return parseKioskMode((data as { value?: unknown } | null)?.value);
  } catch (e) {
    console.warn("[kiosk_v2] режим не прочитан — как «не выбран»:", e instanceof Error ? e.message : e);
    return null;
  }
}

async function readSetting(): Promise<KioskSwitchSetting> {
  const db = getDbOrNull();
  if (!db) return g.__kioskV2Setting ?? null;
  try {
    const { data, error } = await db.from("app_settings").select("value").eq("key", KIOSK_SETTING_KEY).maybeSingle();
    if (error) throw new Error(error.message);
    return parseKioskSetting((data as { value?: unknown } | null)?.value);
  } catch (e) {
    console.warn("[kiosk_v2] переключатель не прочитан — решает окружение:", e instanceof Error ? e.message : e);
    return null;
  }
}

/** Действует ли сейчас «Киоск на v2», откуда это решение и какой режим у новых семей киоска. */
export async function kioskV2State(): Promise<KioskV2ModeState> {
  const [setting, mode] = await Promise.all([readSetting(), readMode()]);
  return { ...resolveKioskV2(setting, flag("kiosk_v2")), mode };
}

/** labs, которые получит новая семья киоска: пусто (v1), KIOSK_LABS или набор выбранного режима. */
export function kioskNewFamilyLabs(state: KioskV2State & { mode?: KioskModeSetting }): string[] {
  return kioskModeLabs(state.on, state.mode ?? null);
}

/**
 * #728: новая семья киоска будет с флагом? — решаем по тем labs, которые она получит (KIOSK_LABS при «Киоск на v2»)
 * или по окружению. Карточка старейшины показывает поле, ручка пишет — по одному правилу.
 */
export function kioskNewFamilyFlag(name: FlagName, state: KioskV2State & { mode?: KioskModeSetting }): boolean {
  return flag(name, { labs: kioskNewFamilyLabs(state) });
}

/** Переключатель из админки: true / false — вручную, null — «как в окружении» (строку удаляем). */
export async function setKioskV2(setting: KioskSwitchSetting): Promise<void> {
  const db = getDbOrNull();
  if (!db) {
    g.__kioskV2Setting = setting;
    return;
  }
  const r =
    setting === null
      ? await db.from("app_settings").delete().eq("key", KIOSK_SETTING_KEY)
      : await db.from("app_settings").upsert({ key: KIOSK_SETTING_KEY, value: { on: setting }, updated_at: new Date().toISOString() });
  if (r.error) throw new Error(`app_settings: ${r.error.message}`);
}

/** Режим новых семей киоска из админки: "v2" / "v2new" / "v2plus" — выбран, null — «не выбран» (строку удаляем). */
export async function setKioskMode(mode: KioskModeSetting): Promise<void> {
  const db = getDbOrNull();
  if (!db) {
    g.__kioskV2Mode = mode;
    return;
  }
  const r =
    mode === null
      ? await db.from("app_settings").delete().eq("key", KIOSK_MODE_KEY)
      : await db.from("app_settings").upsert({ key: KIOSK_MODE_KEY, value: { mode }, updated_at: new Date().toISOString() });
  if (r.error) throw new Error(`app_settings: ${r.error.message}`);
}
