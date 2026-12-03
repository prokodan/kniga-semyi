import "server-only";
// Чат V «голос через Vertex звучит площе»: проба стиля озвучки. Гипотеза — на Vertex стиль в speech_metadata (вид v38)
// принимается, но не применяется, поэтому голос ровнее, чем через ключ AI Studio. Пять фраз библиотеки × три вида запроса
// к Vertex (PROBE_VARIANTS) → новые дубли рядом с прежними в /admin/voice + замер «живости» каждого (lib/voice/prosody.ts).
// Зовёт только ручка пробы POST /api/voice/vertex-probe?mode=compare (не прод). Правила:
//   — не больше 15 синтезов за вызов (5 фраз × 3 варианта); готовый дубль заново не синтезируется (хэш — фраза + голос +
//     вариант), упавший — не раньше чем через 10 минут (цепочка вызовов одного запуска его не повторяет);
//   — только Vertex, напрямую (вид запроса роутер ИИ не выбирает): ключ AI Studio не тратится, маршрут tts не меняется;
//   — строка библиотеки, выбранные дубли и настройка голоса не трогаются; прежние дубли только читаются.
import { SPINE } from "@/content/questions/spine";
import { decodeWav } from "./audio";
import {
  COMPARE_MAX_PHRASES,
  clipProvider,
  clipVariant,
  parseCompareSetting,
  pickComparePhrases,
  PROBE_VARIANTS,
  providerLabel,
  type ComparePhrase,
  type CompareTake,
  type ProbeVariant,
} from "./compare";
import { prosodyOf, type Prosody } from "./prosody";
import { ruRule } from "./pronounce";
import { specKey } from "./settings";
import { getVoiceStore, type ClipRow, type VoiceStore } from "./store";
import { libraryView, origPath, playingTake, probeHashes, realModel, resetVoiceCaches, STALE_PENDING_MS, storeProcessed } from "./synth";

/** Упавший пробный дубль повторяем не раньше (следующим запуском, а не следующим вызовом той же цепочки) */
export const RETRY_FAILED_MS = 10 * 60_000;
/** Синтезов одновременно — по одному на вариант */
const PARALLEL = PROBE_VARIANTS.length;
/** Меньше этого до конца функции — новый синтез не начинаем (синтез ≈ 3–6 с, обработка и загрузка ≈ 1–2 с) */
const SYNTH_RESERVE_MS = 14_000;

export interface CompareSynth {
  (o: { schema: (typeof PROBE_VARIANTS)[number]["schema"]; model: string; text: string; voice: string; style: string }): Promise<{ ok: boolean; wav: Buffer | null; error: string | null }>;
}

export interface CompareResult {
  voice: string;
  model: string;
  phrases: ComparePhrase[];
  /** Синтезировано этим вызовом, упало этим вызовом, уже было готово */
  synthesized: number;
  failed: number;
  existed: number;
  /** Не успели за этот вызов (время функции) — позвать ещё раз */
  more: boolean;
  ms: number;
}

const isProsody = (v: unknown): v is Prosody => Boolean(v && typeof v === "object" && typeof (v as Prosody).speechSec === "number");
const savedProsody = (c: ClipRow | null | undefined) => {
  const p = (c?.audio as Record<string, unknown> | null | undefined)?.prosody;
  return isProsody(p) ? p : null;
};

/** Замер дубля по оригиналу провайдера; нет оригинала или он не читается — null. */
async function measure(store: VoiceStore, clip: ClipRow): Promise<Prosody | null> {
  if (!clip.orig_path) return null;
  try {
    return prosodyOf(decodeWav(await store.download("private", clip.orig_path)));
  } catch {
    return null;
  }
}

/** id вопросов банка у пунктов костяка с бережной припиской — кандидаты в «бережный вопрос». */
const gentleRefs = () => SPINE.filter((s) => s.gentle).flatMap((s) => s.questions ?? []);

/**
 * Один вызов пробы: досинтезировать недостающие пробные дубли (сколько успеем за budgetMs) и вернуть замеры всех дублей
 * пяти фраз — прежних и пробных. Повторный вызов продолжает с места.
 */
export async function runCompare(o: { synth: CompareSynth; budgetMs?: number; now?: () => number }, store: VoiceStore = getVoiceStore()): Promise<CompareResult> {
  const now = o.now ?? Date.now;
  const started = now();
  const left = () => (o.budgetMs ?? 45_000) - (now() - started);
  resetVoiceCaches();
  const view = await libraryView(store, { probes: false });
  const spec = view.spec;

  // 1. какие фразы: те же, что в прошлый раз этим голосом; иначе выбрать и запомнить
  const saved = parseCompareSetting(await store.getSetting("compare"));
  const byKey = new Map(view.items.map((it) => [it.key, it]));
  let chosen = saved?.spec_key === specKey(spec) ? saved.phrases.flatMap((p) => (byKey.has(p.key) ? [{ role: p.role, item: byKey.get(p.key)! }] : [])) : [];
  if (!chosen.length) {
    chosen = pickComparePhrases(view.items, gentleRefs());
    await store.setSetting("compare", { spec_key: specKey(spec), phrases: chosen.map((c) => ({ key: c.item.key, role: c.role })) });
  }
  chosen = chosen.slice(0, COMPARE_MAX_PHRASES);

  // 2. чего не хватает
  const jobs = chosen.flatMap(({ item }) => probeHashes(item.text, spec).map((hash, i) => ({ item, hash, variant: PROBE_VARIANTS[i]! })));
  const before = await store.getClips(jobs.map((j) => j.hash));
  const todo = jobs.filter((j) => {
    const c = before.get(j.hash);
    if (c?.status === "ready") return false;
    if (c?.status === "failed") return now() - Date.parse(c.updated_at ?? "") > RETRY_FAILED_MS;
    return true; // нет строки или pending (свежий pending не отдаст claimClip)
  });
  const existed = jobs.filter((j) => before.get(j.hash)?.status === "ready").length;

  // 3. синтез: по одному на вариант одновременно, каждая фраза каждым вариантом — один раз за вызов
  let synthesized = 0;
  let failed = 0;
  let skipped = 0;
  let next = 0;
  await Promise.all(
    Array.from({ length: Math.min(PARALLEL, todo.length) }, async () => {
      while (next < todo.length) {
        const j = todo[next++]!;
        if (left() < SYNTH_RESERVE_MS) {
          skipped++;
          continue;
        }
        const synthText = ruRule(j.item.text);
        const row: ClipRow = { hash: j.hash, kind: "library", text: j.item.text, synth_text: synthText, voice: spec.voice, style: spec.style, model: spec.model, take: 900 + PROBE_VARIANTS.indexOf(j.variant), status: "pending", family_id: null };
        if (!(await store.claimClip(row, STALE_PENDING_MS))) continue; // синтезирует другой вызов
        try {
          const t0 = now();
          const r = await o.synth({ schema: j.variant.schema, model: realModel(spec.model), text: synthText, voice: spec.voice, style: spec.style });
          if (!r.ok || !r.wav) throw new Error(r.error ?? "нет аудио");
          const synthMs = now() - t0;
          const prosody = prosodyOf(decodeWav(r.wav));
          const [, processed] = await Promise.all([store.upload("private", origPath(j.hash), r.wav, "audio/wav"), storeProcessed(store, j.hash, "library", r.wav)]);
          await store.updateClip(j.hash, {
            status: "ready",
            ...processed,
            audio: { ...processed.audio, synthMs, provider: "vertex", variant: j.variant.key satisfies ProbeVariant, ...(prosody ? { prosody } : {}) },
            orig_path: origPath(j.hash),
            used_model: realModel(spec.model),
            error: null,
          });
          synthesized++;
        } catch (e) {
          failed++;
          await store.updateClip(j.hash, { status: "failed", error: (e as Error).message.slice(0, 500), audio: { provider: "vertex", variant: j.variant.key } }).catch(() => {});
        }
      }
    }),
  );

  // 4. замеры: пробные — сохранены при синтезе; дубли библиотеки — по оригиналу, в базу не пишем (их не трогаем)
  const after = await store.getClips([...jobs.map((j) => j.hash), ...chosen.flatMap(({ item }) => item.row?.takes ?? [])]);
  let unmeasured = 0;
  const phrases: ComparePhrase[] = [];
  for (const { role, item } of chosen) {
    const playing = item.row ? playingTake(item.row) : null;
    const takes: CompareTake[] = [];
    const libTakes = item.row?.takes ?? [];
    for (const [i, h] of libTakes.entries()) {
      const c = after.get(h);
      if (c?.status !== "ready") continue;
      let prosody = savedProsody(c);
      if (!prosody && left() > 3_000) prosody = await measure(store, c);
      else if (!prosody) unmeasured++;
      takes.push({ group: clipProvider(c) === "vertex" ? "library-vertex" : "before", label: providerLabel(c), status: "ready", n: i + 1, ...(h === playing ? { playing: true } : {}), prosody });
    }
    for (const [i, h] of probeHashes(item.text, spec).entries()) {
      const c = after.get(h);
      const variant = PROBE_VARIANTS[i]!;
      const status = c?.status === "ready" || c?.status === "failed" || c?.status === "pending" ? c.status : "none";
      takes.push({
        group: variant.key,
        label: c && clipVariant(c) ? providerLabel(c) : `Vertex · ${variant.label}`,
        status,
        n: libTakes.length + i + 1,
        prosody: status === "ready" ? savedProsody(c) : null,
        ...(status === "failed" ? { error: c?.error ?? null } : {}),
      });
    }
    phrases.push({ key: item.key, role, text: item.text, takes });
  }
  return { voice: spec.voice, model: realModel(spec.model), phrases, synthesized, failed, existed, more: skipped > 0 || unmeasured > 0, ms: now() - started };
}
