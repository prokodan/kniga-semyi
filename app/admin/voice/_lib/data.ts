import "server-only";
// #572 /admin/voice: данные страницы — семьи со словарём, слова семьи с формами произношения, цена озвучки по ai_usage.
import type { SupabaseClient } from "@supabase/supabase-js";
import { priceOf } from "@/lib/ai/config";
import { TTS_TOKENS_PER_SEC } from "@/lib/ai/providers/gemini";
import { ruRule, wordKey } from "@/lib/voice/pronounce";
import { canSeeFamily, familyTitle } from "@/lib/privacy/label";
import type { VoiceStore, WordRow } from "@/lib/voice/store";

export interface FamilyWithWords {
  id: string;
  /** А1е: имя — демо и раскрытым; остальным — псевдоним «fam-…» */
  name: string;
  /** Можно показывать слова словаря (имена людей и места) — демо или раскрыта */
  open: boolean;
  words: number;
}

/** Семьи, у которых есть словарь (люди, места, слова семьи). */
export async function familiesWithWords(db: SupabaseClient, privacy: { revealed: ReadonlySet<string>; salt: string | undefined }): Promise<FamilyWithWords[]> {
  const { data } = await db.from("family_entities").select("family_id").limit(5000);
  const count = new Map<string, number>();
  for (const r of (data ?? []) as { family_id: string }[]) count.set(r.family_id, (count.get(r.family_id) ?? 0) + 1);
  const ids = [...count.keys()].slice(0, 300);
  if (!ids.length) return [];
  // по 80 id: фильтр in(...) идёт в строке запроса — длинный список не пролезает в лимит URL
  const rows: { id: string; name: string; is_demo?: boolean }[] = [];
  for (let i = 0; i < ids.length; i += 80) {
    const fams = await db.from("families").select("id, name, is_demo").in("id", ids.slice(i, i + 80));
    rows.push(...((fams.data ?? []) as { id: string; name: string; is_demo?: boolean }[]));
  }
  return rows
    .map((f) => ({ id: f.id, name: familyTitle(f, privacy.revealed, privacy.salt), open: canSeeFamily(f, privacy.revealed), words: count.get(f.id) ?? 0 }))
    .sort((a, b) => Number(b.open) - Number(a.open) || a.name.localeCompare(b.name, "ru"));
}

export interface WordView {
  word: string;
  kind: string;
  say: string;
  source: WordRow["source"] | "нет";
}

/** Слова словаря семьи и их формы произношения (нет строки — форма по правилу букв, ещё не сохранена). */
export async function familyWordsView(store: VoiceStore, familyId: string): Promise<WordView[]> {
  const [entities, rows] = await Promise.all([store.familyWords(familyId), store.listWords(familyId)]);
  const byKey = new Map(rows.map((r) => [r.word_key, r]));
  const seen = new Set<string>();
  const out: WordView[] = [];
  for (const e of entities) {
    const k = wordKey(e.name);
    if (seen.has(k)) continue;
    seen.add(k);
    const r = byKey.get(k);
    out.push({ word: e.name, kind: e.kind, say: r?.say ?? ruRule(e.name), source: r?.source ?? "нет" });
  }
  return out.sort((a, b) => a.kind.localeCompare(b.kind) || a.word.localeCompare(b.word, "ru"));
}

export interface VoiceCost {
  /** Библиотека и пробы (вызовы tts без семьи) */
  libraryUsd: number;
  libraryCalls: number;
  /** Живой синтез и ударения (вызовы с семьёй) */
  liveUsd: number;
  liveCalls: number;
  families: number;
  /** Средняя цена живой фразы (tts с семьёй) */
  perLivePhraseUsd: number | null;
  /** ≈ интервью из 40 вопросов, если все фразы живые (верхняя граница) */
  perInterviewMaxUsd: number | null;
  /** Оценка библиотеки по длительности готовых дублей (если usage ещё нет) */
  libraryEstimateUsd: number | null;
  librarySeconds: number;
}

/** Цена озвучки: ai_usage (шаги tts / pronounce) за 60 дней + оценка библиотеки по длительности дублей. */
export async function voiceCost(db: SupabaseClient, libraryModel: string): Promise<VoiceCost> {
  const since = new Date(Date.now() - 60 * 86_400_000).toISOString();
  const { data } = await db
    .from("ai_usage")
    .select("step, cost_usd, family_id, status")
    .in("step", ["tts", "pronounce"])
    .eq("status", "ok")
    .gte("created_at", since)
    .limit(20_000);
  const rows = (data ?? []) as { step: string; cost_usd: number | null; family_id: string | null }[];
  let libraryUsd = 0;
  let libraryCalls = 0;
  let liveUsd = 0;
  let liveCalls = 0;
  let liveTtsUsd = 0;
  let liveTtsCalls = 0;
  const fams = new Set<string>();
  for (const r of rows) {
    const c = Number(r.cost_usd ?? 0);
    if (r.family_id) {
      liveUsd += c;
      liveCalls++;
      fams.add(r.family_id);
      if (r.step === "tts") {
        liveTtsUsd += c;
        liveTtsCalls++;
      }
    } else {
      libraryUsd += c;
      libraryCalls++;
    }
  }
  const clips = await db.from("voice_clips").select("duration_ms").eq("kind", "library").eq("status", "ready").limit(5000);
  const librarySeconds = ((clips.data ?? []) as { duration_ms: number | null }[]).reduce((s, c) => s + (c.duration_ms ?? 0) / 1000, 0);
  const p = priceOf(libraryModel);
  const libraryEstimateUsd = librarySeconds > 0 ? (librarySeconds * TTS_TOKENS_PER_SEC * (p.outPerM ?? 0)) / 1e6 : null;
  const perLive = liveTtsCalls ? liveTtsUsd / liveTtsCalls : null;
  return {
    libraryUsd,
    libraryCalls,
    liveUsd,
    liveCalls,
    families: fams.size,
    perLivePhraseUsd: perLive,
    perInterviewMaxUsd: perLive === null ? null : perLive * 40,
    libraryEstimateUsd,
    librarySeconds,
  };
}
