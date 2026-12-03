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

export const KIOSK_SETTING_KEY = "kiosk_v2";

const g = globalThis as { __kioskV2Setting?: KioskSwitchSetting };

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

/** Действует ли сейчас «Киоск на v2» и откуда это решение. */
export async function kioskV2State(): Promise<KioskV2State> {
  return resolveKioskV2(await readSetting(), flag("kiosk_v2"));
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
