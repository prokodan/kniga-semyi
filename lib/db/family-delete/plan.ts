// Z6: чистая часть удаления семей по запросу — какие семьи можно удалять, какие файлы Storage их,
// проверка подтверждения и порядок шагов. Без сети и без базы — проверяется тестами (scripts/delete-families.test.ts).
// S2d: переехала из scripts/delete-families.plan.ts в lib — её зовут и скрипт, и задание кабинета (ядро — ./core.ts).
// Правило: удаляем любую семью, кроме демо (is_demo = true или id из защищённого списка). Любой отказ —
// не удаляется ничего (всё или ничего), чтобы опечатка в id не превратилась в частичную чистку.
// 2B: вход include_demo разрешает удалить is_demo = true (старые демо v1) — только с confirm ровно «УДАЛИТЬ ДЕМО <N>».
// Защищённые id (демо v2+ «Пак» и «Хан», lib/demo) не удаляются никогда — и с include_demo тоже.
import { PROD_DEMO_IDS } from "@/lib/demo";

export interface FamilyRow {
  id: string;
  source: "family" | "kiosk";
  is_demo: boolean;
  created_at: string;
}

/** Не короче 8 символов — как короткий id в diag и в issue. */
export const MIN_PREFIX = 8;

export interface Refusal {
  prefix: string;
  reason: string;
}

export interface Selection {
  families: FamilyRow[];
  refused: Refusal[];
}

/**
 * Защищённые id — демо, которое не удаляется никогда, даже если флажок is_demo слетел и даже с include_demo.
 * Ровно два: боевые демо v2+ «Пак» и «Хан» (список — lib/demo, PROD_DEMO). Фикстура больше не защищена:
 * её удаляют из прода с include_demo (2B), на staging её пересоздаёт seed-fixture.
 */
export const PROTECTED_IDS: ReadonlySet<string> = new Set(PROD_DEMO_IDS.map((s) => s.toLowerCase()));

export interface SelectOptions {
  /** 2B: разрешить удалять семьи с is_demo = true (кроме PROTECTED_IDS). По умолчанию false. */
  includeDemo?: boolean;
}

export function parsePrefixes(input: string): string[] {
  return [
    ...new Set(
      input
        .split(/[\s,]+/)
        .map((s) => s.trim().toLowerCase())
        .filter(Boolean),
    ),
  ];
}

export function selectFamilies(prefixes: string[], all: FamilyRow[], opts: SelectOptions = {}): Selection {
  const families: FamilyRow[] = [];
  const refused: Refusal[] = [];
  if (prefixes.length === 0) refused.push({ prefix: "—", reason: "не указано ни одной семьи" });
  for (const prefix of prefixes) {
    if (prefix === "all" || prefix.length < MIN_PREFIX || !/^[0-9a-f-]+$/.test(prefix)) {
      refused.push({ prefix, reason: `нужен id семьи (не короче ${MIN_PREFIX} символов, только 0-9 a-f), «all» не принимается` });
      continue;
    }
    // защита проверяется по всему списку id, а не только по найденным: демо не должно «просочиться» через короткий префикс
    const protectedHit = [...PROTECTED_IDS].some((p) => p.startsWith(prefix));
    const found = all.filter((f) => f.id.toLowerCase().startsWith(prefix));
    if (found.length === 0) {
      refused.push({ prefix, reason: protectedHit ? "демо-семья (защищённый id) — удалять нельзя" : "семья не найдена (уже удалена?)" });
      continue;
    }
    if (found.length > 1) {
      refused.push({ prefix, reason: `совпадает с ${found.length} семьями — укажите id длиннее` });
      continue;
    }
    const f = found[0]!;
    if (PROTECTED_IDS.has(f.id.toLowerCase())) refused.push({ prefix, reason: "демо-семья (защищённый id) — удалять нельзя никогда" });
    else if (f.is_demo && !opts.includeDemo) refused.push({ prefix, reason: "демо-семья (is_demo) — удалять можно только с include_demo = true" });
    else if (!families.some((x) => x.id === f.id)) families.push(f);
  }
  return { families, refused };
}

/** Текст, который надо ввести в confirm при apply = true; с include_demo — «УДАЛИТЬ ДЕМО <N>». */
export function confirmPhrase(n: number, includeDemo = false): string {
  return includeDemo ? `УДАЛИТЬ ДЕМО ${n}` : `УДАЛИТЬ ${n}`;
}

/** null — можно; иначе причина отказа. Без apply подтверждение не нужно. Сравнение строгое — «ровно». */
export function checkConfirm(apply: boolean, confirm: string, n: number, includeDemo = false): string | null {
  if (!apply) return null;
  const want = confirmPhrase(n, includeDemo);
  return confirm === want ? null : `подтверждение не совпало: при apply нужно ввести ровно «${want}» (семей в плане — ${n})`;
}

/**
 * Предохранитель в самом запросе DELETE строки семьи (PostgREST): защищённые id — всегда, is_demo = false — если не include_demo.
 */
export function familyDeleteFilter(id: string, includeDemo = false): string {
  return `id=eq.${id}${includeDemo ? "" : "&is_demo=eq.false"}&id=not.in.(${[...PROTECTED_IDS].join(",")})`;
}

/**
 * Файлы семьи в Storage: всё лежит под «<familyId>/» в каждом бакете (audio, photos, books, illustrations).
 * Пути из строк (audio_url, photo_url, pdf_url…) вне этой папки (например, общие голоса демо «_demo/…»)
 * НЕ удаляются — только показываются.
 */
export function ownPaths(familyId: string, paths: (string | null | undefined)[]): { own: string[]; foreign: string[] } {
  const own = new Set<string>();
  const foreign = new Set<string>();
  for (const p of paths) {
    if (!p) continue;
    const clean = p.replace(/^\/+/, "");
    if (clean.startsWith(`${familyId}/`) && !clean.includes("..")) own.add(clean);
    else foreign.add(clean);
  }
  return { own: [...own].sort(), foreign: [...foreign].sort() };
}

export interface VoiceClipRow {
  hash: string;
  path: string | null;
  orig_path: string | null;
  public: boolean | null;
}

/**
 * Файлы голосовых клипов семьи: итоговый файл (path) — в voice-public, если clip.public, иначе в voice;
 * оригинал провайдера (orig_path, WAV) всегда в приватном voice. Один путь — один раз.
 */
export function voiceFiles(clips: VoiceClipRow[]): { voice: string[]; voicePublic: string[] } {
  const priv = new Set<string>();
  const pub = new Set<string>();
  for (const c of clips) {
    if (c.path) (c.public ? pub : priv).add(c.path.replace(/^\/+/, ""));
    if (c.orig_path) priv.add(c.orig_path.replace(/^\/+/, ""));
  }
  return { voice: [...priv].sort(), voicePublic: [...pub].sort() };
}

/**
 * А1в: файлы кэша ИИ по ссылкам из строк ai_cache семьи (output._file → бакет и путь). Обычно они уже под «<familyId>/cache/»
 * и ушли вместе с папкой семьи; здесь — страховка для файла вне папки (запись той же строки без семьи пишет в «_shared/cache»).
 * Без «..», дублей и пустых путей.
 */
export function cacheFileRefs(rows: { bucket: string | null; path: string | null }[]): Record<string, string[]> {
  const out: Record<string, Set<string>> = {};
  for (const r of rows) {
    const path = r.path?.replace(/^\/+/, "");
    if (!r.bucket || !path || path.split("/").includes("..")) continue;
    (out[r.bucket] ??= new Set()).add(path);
  }
  return Object.fromEntries(Object.entries(out).map(([b, set]) => [b, [...set].sort()]));
}

/**
 * Шаги удаления одной семьи — строго в этом порядке. А4-2 (#1022): первым — «keys», уничтожение ключа семьи (ADR 0002 §5
 * шаг 2: crypto-shredding до физического удаления). S2d: «orders» — заказы остаются (Р16: сумма, позиции, № — без ПД),
 * но стирается связь с аккаунтом плательщика (account_id → null); заявка на возврат тоже.
 */
export const STEPS = ["keys", "storage", "voice_files", "voice_clips", "ai_cache", "ai_usage", "orders", "family"] as const;
export type Step = (typeof STEPS)[number];

/** Что делает каждый шаг — реализует скрипт (сеть) или тест (запись вызовов). */
export type StepOps = Record<Step, () => Promise<void>>;

export interface FamilyResult {
  status: "deleted" | "partial";
  /** Шаг, на котором остановились (только для partial). */
  failedStep?: Step;
  /** Короткое описание ошибки — без ключей и данных семьи. */
  error?: string;
  /** Шаги, выполненные до конца. */
  done: Step[];
}

/**
 * Удаление одной семьи: ключ семьи (keystore) → файлы Storage → файлы голосовых клипов → строки voice_clips → кэш ИИ (файлы и строки) → ai_usage (отвязка) →
 * заказы (отвязка от аккаунта) → строка families (каскад делает остальное). Ошибка на любом шаге до «family» — семью в базе НЕ удаляем:
 * повторный запуск найдёт её снова и доделает. Ошибка самого шага «family» — тоже «частично».
 */
export async function runFamilyDeletion(ops: StepOps): Promise<FamilyResult> {
  const done: Step[] = [];
  for (const step of STEPS) {
    try {
      await ops[step]();
      done.push(step);
    } catch (e) {
      return { status: "partial", failedStep: step, error: e instanceof Error ? e.message.slice(0, 160) : "ошибка", done };
    }
  }
  return { status: "deleted", done };
}
