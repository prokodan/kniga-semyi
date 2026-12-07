// Z6: чистая часть удаления семей по запросу — какие семьи можно удалять, какие файлы Storage их,
// проверка подтверждения и порядок шагов. Без сети и без базы — проверяется тестами (scripts/delete-families.test.ts).
// Правило: удаляем любую семью, кроме демо (is_demo = true или id из защищённого списка). Любой отказ —
// не удаляется ничего (всё или ничего), чтобы опечатка в id не превратилась в частичную чистку.
import { DEMO_FAMILY, DEMO_KIOSK_FAMILY } from "@/fixtures/demo/family";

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
 * Защищённые id — демо, которое не удаляется никогда, даже если флажок is_demo слетел.
 * Первые два — боевые демо Пак и Хан; два из фикстур — демо, которое пересоздаёт seed-demo.
 */
export const PROTECTED_IDS: ReadonlySet<string> = new Set(
  [
    "c3dc4316-3e73-468e-9c3e-67eb84b27df8", // демо Пак
    "a95cf79f-8b1a-419a-86c9-de6a468b99e0", // демо Хан
    DEMO_FAMILY.id,
    DEMO_KIOSK_FAMILY.id,
  ].map((s) => s.toLowerCase()),
);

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

export function selectFamilies(prefixes: string[], all: FamilyRow[]): Selection {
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
    if (f.is_demo || PROTECTED_IDS.has(f.id.toLowerCase())) refused.push({ prefix, reason: "демо-семья (is_demo или защищённый id) — удалять нельзя" });
    else if (!families.some((x) => x.id === f.id)) families.push(f);
  }
  return { families, refused };
}

/** Текст, который надо ввести в confirm при apply = true. */
export function confirmPhrase(n: number): string {
  return `УДАЛИТЬ ${n}`;
}

/** null — можно; иначе причина отказа. Без apply подтверждение не нужно. Сравнение строгое — «ровно». */
export function checkConfirm(apply: boolean, confirm: string, n: number): string | null {
  if (!apply) return null;
  const want = confirmPhrase(n);
  return confirm === want ? null : `подтверждение не совпало: при apply нужно ввести ровно «${want}» (семей в плане — ${n})`;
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

/** Шаги удаления одной семьи — строго в этом порядке. */
export const STEPS = ["storage", "voice_files", "voice_clips", "ai_usage", "family"] as const;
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
 * Удаление одной семьи: файлы Storage → файлы голосовых клипов → строки voice_clips → ai_usage (отвязка) →
 * строка families (каскад делает остальное). Ошибка на любом шаге до «family» — семью в базе НЕ удаляем:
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
