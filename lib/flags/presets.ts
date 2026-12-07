// Чат P4 «Переключатель режима семьи»: готовые наборы families.labs — «v1», «v2», «новая v2».
// Чат 2A (07.12): «новая v2+» — единственная версия, выбора режима нет (конец файла). Остальные режимы — только для старых
// снимков labs и тестов; удаление — PR 2C+.
//
// Зачем: на staging окружение включает все флаги (FLAGS_ON=* / не Production), а labs умели только добавлять — семью
// нельзя было держать на v1 или на «старой v2». Запись "!имя" (./core.ts) выключает флаг семье поверх окружения; режим —
// это полный набор labs, который /admin/families пишет семье одной операцией.
//
//   v1        — все флаги семьи из реестра с «!»: семья как в Production без labs, на любом окружении.
//   v2        — основа v2 по источнику семьи + book_nav, voice_sync и welcome_intro (MODE_V2_FLAGS) + «!» для всех остальных флагов
//               семьи из реестра, кроме только-админских (ADMIN_ONLY_FLAGS, #747). Среди выключенных — "!multi_topic",
//               "!long_record".
//   новая v2  — точно как «v2», но NEW_V2_FLAGS (multi_topic и long_record — эпик #677, chapter_fast — чат T, name_spelling — чат U) включены.
//   новая v2+ — ровно «новая v2» + PLUS_FLAGS (правки 05.12, чат M): в «v2» и «новой v2» эти флаги выключены записью «!».
//   свой набор — labs не совпали ни с одним режимом (флаги включали кнопками по одному, или в реестр добавили флаг).
//
// book_nav и voice_sync (U1 / U2, решения Данила 04.12) — где они лежат (#801):
//   киоск       — уже в основе: KIOSK_LABS их содержит с #792, MODE_V2_FLAGS для киоска — повтор (modeLabs его убирает);
//   приглашение — в основе TEAM_INVITE_LABS их нет: семье по приглашению их даёт только режим. Режим не выбран
//                 («Режим семьи по приглашению» в /admin/families, ./invite-switch.ts) — в Production она их не видит.
//
// Основа v2 зависит от источника семьи: сама (/start) — TEAM_INVITE_LABS (./invite.ts), киоск АКНЦ — KIOSK_LABS (./kiosk.ts).
// Чистые функции без server-only: их зовут админка, ручка киоска и тесты.
import { offLab } from "./core";
import { inviteLabs, TEAM_INVITE_LABS } from "./invite";
import { KIOSK_LABS } from "./kiosk";
import { FLAG_NAMES, FLAGS, type FlagName } from "./registry";

/** Режимы, которые можно выбрать. */
export const FAMILY_MODES = ["v1", "v2", "v2new", "v2plus"] as const;
export type FamilyMode = (typeof FAMILY_MODES)[number];
/** Режим семьи по её labs: один из готовых или «свой набор». */
export type FamilyModeView = FamilyMode | "custom";

export const MODE_LABELS: Record<FamilyModeView, string> = { v1: "v1", v2: "v2", v2new: "новая v2", v2plus: "новая v2+", custom: "свой набор" };

/** Подписи режимов в /admin/families — что режим добавляет (показываем под кнопками выбора). */
export const MODE_HINTS: Partial<Record<FamilyMode, string>> = {
  v2plus: "новая v2 + правки 05.12 (распознавание, литературная запись, имена)",
};

/**
 * Флаги «новой v2»: в «v2» (и «v1») выключены записью «!», в «новой v2» и «новой v2+» включены. Эпик #677 — multi_topic,
 * long_record; чат T (05.12) — chapter_fast (глава раздела за 1–2 минуты); чат U (#875) — name_spelling (написание имён при показе).
 */
export const NEW_V2_FLAGS = ["multi_topic", "long_record", "chapter_fast", "name_spelling"] as const satisfies readonly FlagName[];

/**
 * Чат M (#848): флаги правок 05.12 — их включает только режим «новая v2+»; «v1», «v2» и «новая v2» пишут их с «!».
 * touch_name_guard — чат H1, kr_structure_retry — H2, asr_v2 — A и B, asr_review — C, chapter_polish — D; record_loop — волна 1
 * после финала (#894, закрытие петли записи).
 */
export const PLUS_FLAGS = ["touch_name_guard", "kr_structure_retry", "asr_v2", "asr_review", "chapter_polish", "record_loop"] as const satisfies readonly FlagName[];

/**
 * U1 (#770): флаги, которые режимы «v2» и «новая v2» включают поверх основы. U2 (решение Данила 04.12): ещё voice_sync —
 * экран следующего вопроса под голос. В основе приглашения (TEAM_INVITE_LABS) их нет; в основе киоска (KIOSK_LABS) они
 * есть с #792 — для киоска этот список ничего не добавляет (#801). Чат G3 (#840): ещё welcome_intro — приветствие
 * рассказчика перед первым рассказом; его нет ни в одной основе, режимы «v2» и «новая v2» дают его всем источникам (семье
 * киоска экран не показывается — киоск идёт своим экраном, приветствие стойки — отдельная issue).
 */
export const MODE_V2_FLAGS = ["book_nav", "voice_sync", "welcome_intro"] as const satisfies readonly FlagName[];

/**
 * Только-админские флаги: семьи их не видят (экраны /admin), режим «v2» записью «!» их не выключает (#747).
 * Новый только-админский флаг — добавить сюда, иначе «v2» будет писать его семье с «!» (безвредно, но лишняя запись).
 */
export const ADMIN_ONLY_FLAGS = ["quality_loop"] as const satisfies readonly FlagName[];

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

/**
 * Флаги, которые режим «v2» выключает семье (#747): все флаги семьи из реестра вне основы v2, кроме только-админских.
 * Так семья на staging (окружение включает всё) получает ровно то же, что приглашённая семья / семья киоска в Production.
 */
export function v2OffFlags(source: ModeSource = "family"): FlagName[] {
  const base = new Set<FlagName>([...v2Base(source), ...MODE_V2_FLAGS]);
  const admin = new Set<FlagName>(ADMIN_ONLY_FLAGS);
  return v1OffFlags().filter((n) => !base.has(n) && !admin.has(n));
}

/** labs режима — по алфавиту, как их пишет админка (записи с «!» идут первыми). */
export function modeLabs(mode: FamilyMode, source: ModeSource = "family"): string[] {
  if (mode === "v1") return v1OffFlags().map(offLab).sort();
  const base: readonly FlagName[] = [...v2Base(source), ...MODE_V2_FLAGS];
  // «новая v2» включает флаги #677, «новая v2+» — их же и PLUS_FLAGS; остальное вне основы — с «!».
  const on = new Set<FlagName>(mode === "v2new" ? NEW_V2_FLAGS : mode === "v2plus" ? [...NEW_V2_FLAGS, ...PLUS_FLAGS] : []);
  const extra = v2OffFlags(source).map((n) => (on.has(n) ? n : offLab(n)));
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
export const KIOSK_MODES = ["v2", "v2new", "v2plus"] as const;
export type KioskMode = (typeof KIOSK_MODES)[number];
export function isKioskMode(v: unknown): v is KioskMode {
  return typeof v === "string" && (KIOSK_MODES as readonly string[]).includes(v);
}
/** Значение из app_settings: режим или null — «не выбран» (labs = KIOSK_LABS, как до чата P4). */
export type KioskModeSetting = KioskMode | null;

/** jsonb из app_settings → режим. Мусор — «не выбран». */
export function parseKioskMode(value: unknown): KioskModeSetting {
  const m = value && typeof value === "object" && "mode" in value ? (value as { mode: unknown }).mode : null;
  return isKioskMode(m) ? m : null;
}

/**
 * labs новой семьи киоска («v2» — KIOSK_LABS + «!» остальным флагам, «новая v2» — то же, но флаги #677 включены,
 * «новая v2+» — «новая v2» + PLUS_FLAGS). «Киоск на v2» выключен — пусто (v1, колонку не пишем). Режим не выбран — KIOSK_LABS, как
 * раньше: multi_topic и long_record решает окружение (Production — выключены, staging — включены).
 */
export function kioskModeLabs(on: boolean, mode: KioskModeSetting): string[] {
  if (!on) return [];
  return mode ? modeLabs(mode, "kiosk") : [...KIOSK_LABS].sort();
}

// ── Приглашение команды: режим семьи по /start?invite=… (чат D3) ──

/** Значение из app_settings (key = 'invite_mode'): режим или null — «не выбран» (labs = TEAM_INVITE_LABS, как раньше). */
export type InviteModeSetting = KioskMode | null;

/** jsonb из app_settings → режим. Мусор — «не выбран». Формат тот же, что у режима киоска. */
export const parseInviteMode: (value: unknown) => InviteModeSetting = parseKioskMode;

/**
 * labs семьи по приглашению команды: «v2» — TEAM_INVITE_LABS + book_nav + voice_sync + «!» остальным флагам,
 * «новая v2» — то же, но multi_topic и long_record включены, «новая v2+» — «новая v2» + PLUS_FLAGS. Режим не выбран — TEAM_INVITE_LABS, как раньше.
 * Не по приглашению — пусто (колонку не пишем), режим на такую семью не действует.
 */
export function inviteModeLabs(invited: boolean, mode: InviteModeSetting): string[] {
  if (!invited) return [];
  return mode ? modeLabs(mode, "family") : inviteLabs(true);
}

// ── Чат 2A (07.12): «новая v2+» — единственная версия ──
//
// Флаги режима «новая v2+» помечены в реестре `v2plus: true` — включены всем по умолчанию (./core.ts), «!имя» в labs
// выключает. Выбора режима больше нет: новая семья по приглашению и в киоске получает снимок «новой v2+» своего
// источника (у киоска — без казахского, смены языков и «Сказки 2.0», как раньше), app_settings (invite_mode, kiosk_v2,
// kiosk_v2_mode) не читаются. Режимы «v1» / «v2» / «новая v2» выше остались для старых снимков и удаления в 2C+.

/** Режим всех новых семей. */
export const NEW_FAMILY_MODE = "v2plus" as const satisfies FamilyMode;

/** Флаги версии v2+ (`v2plus` в реестре) — включены всем по умолчанию. */
export function v2plusFlags(): FlagName[] {
  return FLAG_NAMES.filter((n) => FLAGS[n].v2plus);
}

/** labs новой семьи: снимок «новой v2+» по источнику (приглашение команды — "family", киоск АКНЦ — "kiosk"). */
export function newFamilyLabs(source: ModeSource): string[] {
  return modeLabs(NEW_FAMILY_MODE, source);
}

/** Версия семьи для карточки /admin/families (только чтение): «v2+» или «исключение: …». */
export type FamilyVersion = { kind: "v2plus" } | { kind: "exception"; off: FlagName[] };

/**
 * Исключение — флаги v2+, выключенные семье записью «!имя» сверх снимка «новой v2+» её источника (у киоска «!lang_kk» и
 * т. п. — это и есть v2+ киоска, не исключение). «!» у флагов вне v2+ (demo_flag, start_v2, third_lang) — тоже не исключение.
 */
export function familyVersion(labs: readonly string[] | null | undefined, source: ModeSource = "family"): FamilyVersion {
  const own = new Set(newFamilyLabs(source));
  const off = v2plusFlags()
    .filter((n) => labs?.includes(offLab(n)) && !own.has(offLab(n)))
    .sort();
  return off.length ? { kind: "exception", off } : { kind: "v2plus" };
}

/** Подпись версии семьи: «v2+» или «исключение: asr_v2, record_loop». */
export function familyVersionLabel(v: FamilyVersion): string {
  return v.kind === "v2plus" ? "v2+" : `исключение: ${v.off.join(", ")}`;
}
