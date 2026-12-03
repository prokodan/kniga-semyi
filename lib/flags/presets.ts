// Чат P4 «Переключатель режима семьи»: готовые наборы families.labs — «v1», «v2», «новая v2».
//
// Зачем: на staging окружение включает все флаги (FLAGS_ON=* / не Production), а labs умели только добавлять — семью
// нельзя было держать на v1 или на «старой v2». Запись "!имя" (./core.ts) выключает флаг семье поверх окружения; режим —
// это полный набор labs, который /admin/families пишет семье одной операцией.
//
//   v1        — все флаги семьи из реестра с «!»: семья как в Production без labs, на любом окружении.
//   v2        — флаги v2 (как у приглашения команды / киоска) + "!multi_topic", "!long_record".
//   новая v2  — те же флаги v2 + multi_topic + long_record (эпик #677).
//   свой набор — labs не совпали ни с одним режимом (флаги включали кнопками по одному, или в реестр добавили флаг).
//
// Основа v2 зависит от источника семьи: сама (/start) — TEAM_INVITE_LABS (./invite.ts), киоск АКНЦ — KIOSK_LABS (./kiosk.ts).
// Чистые функции без server-only: их зовут админка, ручка киоска и тесты.
import { offLab } from "./core";
import { TEAM_INVITE_LABS } from "./invite";
import { KIOSK_LABS } from "./kiosk";
import { FLAG_NAMES, FLAGS, type FlagName } from "./registry";

/** Режимы, которые можно выбрать. */
export const FAMILY_MODES = ["v1", "v2", "v2new"] as const;
export type FamilyMode = (typeof FAMILY_MODES)[number];
/** Режим семьи по её labs: один из готовых или «свой набор». */
export type FamilyModeView = FamilyMode | "custom";

export const MODE_LABELS: Record<FamilyModeView, string> = { v1: "v1", v2: "v2", v2new: "новая v2", custom: "свой набор" };

/** Флаги «новой v2» (эпик #677): в «v2» выключены записью «!», в «новой v2» включены. */
export const NEW_V2_FLAGS = ["multi_topic", "long_record"] as const satisfies readonly FlagName[];

/** Источник семьи (families.source): от него зависит основа v2. */
export type ModeSource = "family" | "kiosk";

/** Основа v2 по источнику: приглашение команды или киоск. */
export function v2Base(source: ModeSource): readonly FlagName[] {
  return source === "kiosk" ? KIOSK_LABS : TEAM_INVITE_LABS;
}

/**
 * Флаги, которые режим «v1» выключает семье: все флаги семьи из реестра. Глобальные (kiosk_v2) семьёй не решаются,
 * `everyone` записью «!» не выключаются — их в набор не пишем.
 */
export function v1OffFlags(): FlagName[] {
  return FLAG_NAMES.filter((n) => FLAGS[n].scope !== "global" && !FLAGS[n].everyone);
}

/** labs режима — по алфавиту, как их пишет админка (записи с «!» идут первыми). */
export function modeLabs(mode: FamilyMode, source: ModeSource = "family"): string[] {
  if (mode === "v1") return v1OffFlags().map(offLab).sort();
  const base: string[] = [...v2Base(source)];
  const extra = mode === "v2" ? NEW_V2_FLAGS.map(offLab) : [...NEW_V2_FLAGS];
  return [...new Set([...base, ...extra])].sort();
}

/** Режим семьи по её labs: набор совпал с режимом целиком (порядок и повторы не важны) — он, иначе «свой набор». */
export function modeOf(labs: readonly string[] | null | undefined, source: ModeSource = "family"): FamilyModeView {
  const have = new Set(labs ?? []);
  for (const mode of FAMILY_MODES) {
    const want = modeLabs(mode, source);
    if (want.length === have.size && want.every((l) => have.has(l))) return mode;
  }
  return "custom";
}

export function isFamilyMode(v: unknown): v is FamilyMode {
  return typeof v === "string" && (FAMILY_MODES as readonly string[]).includes(v);
}

// ── Киоск: режим новых семей («Киоск на v2» включён) ──

/** Режимы новой семьи киоска. v1 здесь нет: v1 — это выключенный «Киоск на v2». */
export const KIOSK_MODES = ["v2", "v2new"] as const;
export type KioskMode = (typeof KIOSK_MODES)[number];
/** Значение из app_settings: режим или null — «не выбран» (labs = KIOSK_LABS, как до чата P4). */
export type KioskModeSetting = KioskMode | null;

/** jsonb из app_settings → режим. Мусор — «не выбран». */
export function parseKioskMode(value: unknown): KioskModeSetting {
  const m = value && typeof value === "object" && "mode" in value ? (value as { mode: unknown }).mode : null;
  return m === "v2" || m === "v2new" ? m : null;
}

/**
 * labs новой семьи киоска. «Киоск на v2» выключен — пусто (v1, колонку не пишем). Режим не выбран — KIOSK_LABS, как
 * раньше: multi_topic и long_record решает окружение (Production — выключены, staging — включены).
 */
export function kioskModeLabs(on: boolean, mode: KioskModeSetting): string[] {
  if (!on) return [];
  return mode ? modeLabs(mode, "kiosk") : [...KIOSK_LABS].sort();
}
