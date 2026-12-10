// S2d: ядро удаления одной семьи — его зовут и scripts/delete-families.ts (workflow по команде Данила, строки через PostgREST),
// и задание кабинета families.deletion_due (lib/jobs/cabinet, строки через Kysely). Порядок шагов и правило «ошибка до
// шага family — семья в базе остаётся, повтор доделает» — в ./plan.ts (STEPS, runFamilyDeletion). Без server-only: скрипт
// запускается tsx вне Next. Файлы — через порт ObjectStore (А3а). Ни имён, ни текстов, ни путей в логе — только числа.
import { listTree, type ObjectStore } from "../storage/types";
import { cacheFileRefs, ownPaths, runFamilyDeletion, voiceFiles, type FamilyResult, type VoiceClipRow } from "./plan";

/** Бакеты с папкой «<familyId>/». А4-2 (#1021): voice — клипы озвучки семьи в её папке. */
export const FAMILY_BUCKETS = ["audio", "photos", "books", "illustrations", "voice"] as const;
export type FamilyBucket = (typeof FAMILY_BUCKETS)[number];

/** Строки, которые ядро читает и меняет. Реализации: PostgREST (скрипт) и Kysely (./sql.ts). */
export interface FamilyDeleteRows {
  /** id историй семьи и пути их аудио (для отвязки ai_usage и проверки «ссылка вне папки»). */
  stories(familyId: string): Promise<{ id: string; audio_url: string | null }[]>;
  /** Прочие пути из строк семьи: фото и согласие рассказчиков, PDF книг. */
  otherPaths(familyId: string): Promise<(string | null)[]>;
  voiceClips(familyId: string): Promise<VoiceClipRow[]>;
  /** Ссылки на файлы кэша ИИ: output._file → бакет и путь (само содержимое кэша не читается). */
  cacheRefs(familyId: string): Promise<{ bucket: string | null; path: string | null }[]>;
  deleteVoiceClips(familyId: string): Promise<void>;
  deleteAiCache(familyId: string): Promise<void>;
  /** ai_usage: family_id → null; story_id историй семьи → null (расход остаётся обезличенным). */
  detachAiUsage(familyId: string, storyIds: string[]): Promise<void>;
  /** orders: account_id и заявка на возврат → null; суммы, позиции и № остаются (Р16). */
  anonymizeOrders(familyId: string): Promise<void>;
  /** Удалить строку семьи (каскад — остальное). Предохранитель в самом запросе: защищённые id, демо без includeDemo. */
  deleteFamily(familyId: string, includeDemo: boolean): Promise<number>;
  /**
   * А4-2 (#1022, ADR 0002 §5 шаг 2): уничтожить ключ семьи — все версии DEK в keystore (и кэш процесса). Сколько строк.
   * Keystore недоступен — исключение (семья остаётся, повтор доделает): тихо пропустить нельзя, иначе ключ переживёт семью.
   */
  destroyFamilyKeys(familyId: string): Promise<number>;
}

export interface FamilyFiles {
  storyIds: string[];
  files: Record<FamilyBucket, string[]>;
  voice: { voice: string[]; voicePublic: string[] };
  /** Файлы кэша ИИ по ссылкам из строк (обычно уже внутри files.illustrations). */
  cacheFiles: Record<string, string[]>;
  /** Пути из строк вне папки семьи (общие голоса демо) — не удаляются, только считаются. */
  foreign: string[];
  /** Пути из строк, файлов которых нет (уже удалены / не загружались) — число для отчёта. */
  missing: number;
}

/** Все файлы под папкой бакета (рекурсивно, до 10 уровней). */
export async function listFamilyFolder(store: ObjectStore, bucket: string, familyId: string): Promise<string[]> {
  return (await listTree(store, bucket, `${familyId}/`, 10)).map((e) => e.path);
}

/** Что удалять: файлы по папкам, голос, кэш ИИ — до изменения строк (для отчёта скрипта и для самого удаления). */
export async function collectFamilyFiles(store: ObjectStore, rows: FamilyDeleteRows, familyId: string): Promise<FamilyFiles> {
  const [stories, other, clips, cache] = await Promise.all([rows.stories(familyId), rows.otherPaths(familyId), rows.voiceClips(familyId), rows.cacheRefs(familyId)]);
  const referenced = ownPaths(familyId, [...stories.map((s) => s.audio_url), ...other]);
  const files = Object.fromEntries(await Promise.all(FAMILY_BUCKETS.map(async (b) => [b, await listFamilyFolder(store, b, familyId)] as const))) as Record<FamilyBucket, string[]>;
  const listed = new Set(Object.values(files).flat());
  return {
    storyIds: stories.map((s) => s.id),
    files,
    voice: voiceFiles(clips),
    cacheFiles: cacheFileRefs(cache),
    foreign: referenced.foreign,
    missing: referenced.own.filter((p) => !listed.has(p)).length,
  };
}

async function removeFiles(store: ObjectStore, bucket: string, paths: string[]): Promise<number> {
  let removed = 0;
  for (let i = 0; i < paths.length; i += 100) removed += await store.delete(bucket, paths.slice(i, i + 100));
  return removed;
}

/**
 * Удалить семью по шагам STEPS. Ошибка до шага «family» — семья в базе остаётся (status partial), повтор найдёт её и доделает.
 * Удалено строк семьи ≠ 1 (демо, защищённый id, уже удалена) — тоже partial с понятной причиной.
 */
export async function executeFamilyDeletion(
  store: ObjectStore,
  rows: FamilyDeleteRows,
  familyId: string,
  f: FamilyFiles,
  o: { includeDemo?: boolean } = {},
): Promise<FamilyResult & { removedFiles: number; keys: number }> {
  let removedFiles = 0;
  let keys = 0;
  const res = await runFamilyDeletion({
    // 0) ключ семьи — первым (ADR 0002 §5 шаг 2): с этого момента её зашифрованные файлы не читаются ни приложением, ни из
    //    копии хранилища, даже если физическое удаление ниже упадёт или файл останется в резервной копии
    keys: async () => {
      keys = await rows.destroyFamilyKeys(familyId);
    },
    // а) файлы папки семьи — пока строка семьи на месте, повторный запуск найдёт её снова, если что-то упадёт
    storage: async () => {
      for (const b of FAMILY_BUCKETS) if (f.files[b].length) removedFiles += await removeFiles(store, b, f.files[b]);
    },
    // б) файлы голосовых клипов семьи
    voice_files: async () => {
      if (f.voice.voice.length) removedFiles += await removeFiles(store, "voice", f.voice.voice);
      if (f.voice.voicePublic.length) removedFiles += await removeFiles(store, "voice-public", f.voice.voicePublic);
    },
    // в) строки voice_clips (FK без каскада — без этого строки остались бы с family_id = null и битыми путями)
    voice_clips: () => rows.deleteVoiceClips(familyId),
    // в) кэш ИИ: файлы по ссылкам из строк (то, что не ушло вместе с папкой), затем строки
    ai_cache: async () => {
      for (const [bucket, paths] of Object.entries(f.cacheFiles)) removedFiles += await removeFiles(store, bucket, paths);
      await rows.deleteAiCache(familyId);
    },
    ai_usage: () => rows.detachAiUsage(familyId, f.storyIds),
    orders: () => rows.anonymizeOrders(familyId),
    family: async () => {
      const n = await rows.deleteFamily(familyId, Boolean(o.includeDemo));
      if (n !== 1) throw new Error(`семья не удалена (удалено строк: ${n})`);
    },
  });
  return { ...res, removedFiles, keys };
}

/** Найти файлы и удалить семью — для задания кабинета (отчёт скрипта строит план сам и зовёт executeFamilyDeletion). */
export async function deleteFamilyCompletely(
  store: ObjectStore,
  rows: FamilyDeleteRows,
  familyId: string,
  o: { includeDemo?: boolean } = {},
): Promise<FamilyResult & { removedFiles: number; keys: number }> {
  const f = await collectFamilyFiles(store, rows, familyId);
  return executeFamilyDeletion(store, rows, familyId, f, o);
}
