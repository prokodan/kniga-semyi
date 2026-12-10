// Контракты доступа семьи (FamilyStore, FamilyView, NewFamily, AccessError…) — вынесены из access.ts (А3б), чтобы адаптеры
// lib/db/family/{supabase,sql}.ts не импортировали access.ts (там память и точка входа) — без циклов. access.ts реэкспортирует всё.
import type { BookLang, Family, LifeBlock, SpokenLang, Story, Storyteller } from "@/lib/types";

/** Токен ссылки семьи: 64 hex (два uuid без дефисов, как default в миграции). */
const TOKEN_RE = /^[a-f0-9]{32,128}$/i;
export function isTokenShape(token: string): boolean {
  return TOKEN_RE.test(token);
}

export type StorySummary = Pick<Story, "id" | "storyteller_id" | "question_id" | "block" | "status" | "parent_story_id" | "created_at"> &
  Partial<Pick<Story, "title">>;

export interface FamilyView {
  family: Family;
  storytellers: Storyteller[];
  /** Рассказчик по умолчанию — первый добавленный */
  storyteller: Storyteller | null;
  stories: StorySummary[];
}

export interface NewFamily {
  name: string;
  gift_date: string | null;
  contact: string | null;
  /** #415: gender — поле «Укажите пол рассказчика» на /start (флаг storyteller_gender); нет — колонку не пишем */
  storyteller: { name: string; name_ko: string | null; birth_year: number | null; birth_place: string | null; gender?: "f" | "m" | null };
  photo: { bytes: Uint8Array; contentType: string } | null;
  /**
   * #233 (флаг culture_packs): выбор на /start — культурные пакеты, язык рассказа, языки книги.
   * Нет — умолчания базы (general + koryo, ru + корё мар, ru,ko) = сегодняшний продукт.
   */
  langs?: { culture_packs: string[]; spoken_langs: SpokenLang[]; book_langs: BookLang[] };
  /** Приглашение команды (`/start?invite=`, решение Данила 01.12): флаги v2 семье сразу → `families.labs`. Пусто — не пишем. */
  labs?: string[];
  /** Чат 2C-1 (флаг family_region): страна рассказчика (lib/family-region.ts). Нет — колонку не пишем (до миграции база без неё). */
  region?: string;
}

export type AudioKind = "story" | "consent";

export interface NewStory {
  storyteller_id: string;
  audio_path: string;
  question_id: string | null;
  block: LifeBlock | null;
  duration_sec: number | null;
  session_id: string | null;
  /** Голосовой ответ на уточнение агента: основная история вопроса (I2 только расшифрует) */
  parent_story_id: string | null;
}

export class AccessError extends Error {
  constructor(
    readonly code: "bad_request" | "forbidden" | "not_found" | "consent_required",
    message: string,
  ) {
    super(message);
    this.name = "AccessError";
  }
}

export interface FamilyStore {
  /** true — настоящая база и Storage; false — память процесса */
  readonly persistent: boolean;
  /** family.access_token в ответе — токен новой ссылки (А1б: в базе только его хэш); показать один раз. */
  createFamily(input: NewFamily): Promise<{ family: Family; storyteller: Storyteller }>;
  /** family.access_token в ответе — токен из ссылки (тот, что передали), а не колонка базы. */
  getFamilyByToken(token: string): Promise<FamilyView | null>;
  /** Семья по id без токена (киоск, центр, сборщик). family.access_token в ответе — пустая строка: ссылку строит serviceLinkToken. */
  getFamilyById(familyId: string): Promise<FamilyView | null>;
  /** Подписанная ссылка на загрузку в bucket audio. signedUrl = null — загрузка не нужна (память). */
  signAudioUpload(path: string): Promise<{ signedUrl: string | null }>;
  /** Временная ссылка на чтение фото рассказчика */
  photoUrl(path: string): Promise<string | null>;
  saveConsent(storytellerId: string, audioPath: string): Promise<Storyteller>;
  createStory(familyId: string, input: NewStory): Promise<Story>;
}
