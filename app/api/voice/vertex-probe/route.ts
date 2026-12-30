import { BUCKETS } from "@/lib/db";
import { routesDbRepo } from "@/lib/db/api";
import { objectStore, objectStoreOrNull } from "@/lib/db/storage/server";

import { env, getVercelEnv, usageEnv } from "@/lib/env";
import { cronAuthorized } from "@/lib/pipeline/kick-rule";
import { isProbeClip, PROBE_TAKES } from "@/lib/voice/compare";
import { getVoiceChoice, currentSpec } from "@/lib/voice/synth";
import { processVoice } from "@/lib/voice/audio";
import { FEMALE_VOICE, MALE_CANDIDATES, narratorStyle } from "@/lib/audiobook/narrator";
import { LANG_CODES, isStyleLang, styleFor } from "@/lib/voice/settings";
import { getAiMode, getAiStore } from "@/lib/ai";
import { aiPolicyFor } from "@/lib/ai/region-policy";
import { schemaFor, VERTEX_SCHEMAS, vertexEnv, vertexProvider, vertexToken, vertexTts, type VertexCall, type VertexSchema } from "@/lib/ai/providers/vertex";
import { dataRegion } from "@/lib/hosting";
import { jsonResponse } from "@/lib/http/json";
import { reportServerError } from "@/lib/observability/server";
import { isRegionId } from "@/lib/regions";

export const dynamic = "force-dynamic";
export const maxDuration = 60;

const MODELS = ["gemini-3.8-flash-tts", "gemini-3.8-flash-lite-tts"];
const LOCATIONS = ["global", "us-central1"];
/** Фраза пробы: мостик и вопрос, ≈ 6 с звука — как живой ход интервью */
const TEXT = "Спасибо, что поделились. Расскажите, пожалуйста, где прошло ваше детство?";
const BUDGET_MS = 50_000;

function json(data: unknown, status = 200) {
  return jsonResponse(data, { status, headers: { "cache-control": "no-store" } });
}

const pct = (v: number[], p: number) => (v.length ? [...v].sort((a, b) => a - b)[Math.max(0, Math.ceil(p * v.length) - 1)]! : null);

// #632: проба Vertex AI для озвучки (внутренний инструмент, секрет таймеров CRON_SECRET; workflow voice-vertex-probe).
// Настроек не меняет и клипов библиотеки не пишет; рабочая озвучка — провайдер vertex роутера ИИ (lib/ai/providers/vertex.ts). Ключ сервисного аккаунта — из GOOGLE_VERTEX_CREDENTIALS, проект — из
// GOOGLE_VERTEX_PROJECT (Vercel). В ответе — только замеры и тексты ошибок Google, без ключей.
//   POST ?mode=matrix (по умолчанию) — для каждой модели найти работающее сочетание «регион × вид запроса»;
//        &save=1 — положить образец в voice-public/probe/ и вернуть ссылку (послушать, тот ли голос);
//   POST ?mode=burst&model=…&location=…&schema=…&n=10 — n вызовов подряд: сколько прошло, сколько 429, p50 / p90.
//        Workflow повторяет пачки — так проверяется, есть ли на Vertex суточный потолок в 100 запросов.
//   POST ?mode=compare-cleanup — уборка пробы чата V (#762: остаёмся на v38): удалить пробные дубли (строки voice_clips
//        с номером дубля 900–902 и пометкой варианта, их MP3 и оригиналы) и настройку `compare`. Только вне Production
//        (на проде — 403; пробных дублей там и не было). Ничего не синтезирует, Vertex не зовёт; повтор — «удалено 0».
//   POST ?mode=sample — Д7b: озвучить до 5 произвольных строк (тело JSON: {texts: string[], lang?: "kk", narrator?: голос диктора А2}) рабочим голосом библиотеки
//        (модель, голос, стиль из voice_settings, тот же регион и вид запроса, та же обработка в MP3, что у библиотеки) и вернуть
//        MP3 в base64. Только вне Production (на проде — 403). Ничего не пишет: ни базы, ни Storage, ни библиотеки; тексты не логирует.
export async function POST(req: Request) {
  const secret = env.cronSecret();
  if (!secret) return json({ error: "not_configured", message: "CRON_SECRET не задан" }, 503);
  if (!cronAuthorized(req.headers.get("authorization"), secret)) return json({ error: "forbidden" }, 401);
  const started = Date.now();
  const url = new URL(req.url);
  if (url.searchParams.get("mode") === "compare-cleanup") return cleanup();
  // #1749: проба зовёт Google напрямую — правило региона выкладки действует и на неё (kz1: закрыто, пока нет согласия v3)
  const own = dataRegion();
  const closed = isRegionId(own) ? (aiPolicyFor([own])?.(vertexProvider) ?? null) : `регион ${own} не из реестра`;
  if (closed) return json({ error: "region_closed", message: closed }, 403);
  if (url.searchParams.get("mode") === "sample") return sample(req, started);
  const { creds, project } = vertexEnv();
  const present = { credentials: Boolean(process.env.GOOGLE_VERTEX_CREDENTIALS?.trim()), parsed: Boolean(creds), project: Boolean(project) };
  if (!creds || !project) {
    return json({ ok: false, env: usageEnv(), present, message: "Нет GOOGLE_VERTEX_CREDENTIALS (JSON ключа сервисного аккаунта) или GOOGLE_VERTEX_PROJECT в окружении этой выкладки" });
  }
  let token: string;
  try {
    token = await vertexToken(creds);
  } catch (e) {
    return json({ ok: false, env: usageEnv(), present, stage: "token", message: (e as Error).message });
  }
  const spec = await currentSpec().catch(() => null);
  const voice = url.searchParams.get("voice") || "Gacrux";
  const style = spec?.style;
  const common = { project, token, text: TEXT, voice, ...(style ? { style } : {}) };
  const left = () => BUDGET_MS - (Date.now() - started);

  if (url.searchParams.get("mode") === "burst") {
    const model = url.searchParams.get("model") || MODELS[0]!;
    const location = url.searchParams.get("location") || "global";
    const schema = (VERTEX_SCHEMAS as readonly string[]).includes(url.searchParams.get("schema") ?? "") ? (url.searchParams.get("schema") as VertexSchema) : "v38";
    const n = Math.max(1, Math.min(12, Number(url.searchParams.get("n")) || 10));
    const calls: VertexCall[] = [];
    for (let i = 0; i < n && left() > 9_000; i++) {
      const { wav: _wav, ...c } = await vertexTts({ ...common, model, location, schema, timeoutMs: Math.min(15_000, left() - 2_000) });
      void _wav;
      calls.push(c);
    }
    const okMs = calls.filter((c) => c.ok).map((c) => c.ms);
    return json({
      ok: true,
      env: usageEnv(),
      mode: "burst",
      model,
      location,
      schema,
      voice,
      asked: n,
      done: calls.length,
      passed: okMs.length,
      limited: calls.filter((c) => c.status === 429).length,
      failed: calls.filter((c) => !c.ok && c.status !== 429).length,
      p50_ms: pct(okMs, 0.5),
      p90_ms: pct(okMs, 0.9),
      first_error: calls.find((c) => !c.ok)?.error ?? null,
      ms: Date.now() - started,
    });
  }

  // matrix: по каждой модели — первое работающее сочетание; что не подошло — с текстом ошибки
  const save = url.searchParams.get("save") === "1";
  const results = await Promise.all(
    MODELS.map(async (model) => {
      const tried: VertexCall[] = [];
      let sample: string | null = null;
      for (const location of LOCATIONS) {
        for (const schema of VERTEX_SCHEMAS) {
          if (left() < 9_000) break;
          const { wav, ...c } = await vertexTts({ ...common, model, location, schema, timeoutMs: Math.min(15_000, left() - 2_000) });
          tried.push(c);
          if (!c.ok || !wav) continue;
          if (save) {
            const store = objectStoreOrNull();
            const path = `probe/vertex-${model}-${voice}.wav`;
            const saved = store ? await store.put(BUCKETS.voicePublic, path, wav, { contentType: "audio/wav", upsert: true, cacheControl: "60" }).then(() => true, () => false) : false;
            if (store && saved) sample = store.publicUrl(BUCKETS.voicePublic, path);
          }
          return { model, works: c, sample, tried };
        }
      }
      return { model, works: null, sample, tried };
    }),
  );
  return json({ ok: true, env: usageEnv(), mode: "matrix", voice, present, results, ms: Date.now() - started });
}

/** Уборка пробы чата V: только пробные дубли (isProbeClip) — файлы, строки и настройка `compare`. Библиотеку не трогает. */
async function cleanup() {
  if (getVercelEnv() === "production") return json({ error: "forbidden", message: "Пробные дубли были только на staging — на Production убирать нечего" }, 403);
  const repo = routesDbRepo(); // А3б: Kysely или supabase-js
  if (!repo) return json({ error: "not_configured", message: "Supabase не настроен" }, 503);
  try {
    const rows = (await repo.probeClips(PROBE_TAKES)).filter(isProbeClip);
    const paths = (pick: (r: (typeof rows)[number]) => string | null | false) => [...new Set(rows.map(pick).filter((p): p is string => Boolean(p)))];
    const pub = paths((r) => r.public === true && r.path);
    const priv = [...paths((r) => r.public !== true && r.path), ...paths((r) => r.orig_path)];
    const store = objectStore();
    for (const [bucket, list] of [[BUCKETS.voicePublic, pub], [BUCKETS.voice, priv]] as const) {
      if (!list.length) continue;
      await store.delete(bucket, list).catch((e: unknown) => {
        throw new Error(`storage ${bucket}: ${e instanceof Error ? e.message : String(e)}`);
      });
    }
    if (rows.length) {
      // по хэшам найденных пробных строк — под удаление не попадёт ничего, кроме них
      await repo.deleteClips(rows.map((r) => r.hash));
    }
    const settingRows = await repo.deleteVoiceSetting("compare");
    console.log(`[vertex-probe] compare-cleanup: строк ${rows.length}, файлов ${pub.length + priv.length}, настройка: ${settingRows}`);
    return json({ ok: true, env: usageEnv(), mode: "compare-cleanup", removed: rows.length, files: pub.length + priv.length, setting: settingRows });
  } catch (e) {
    console.error("[vertex-probe] compare-cleanup:", (e as Error).message);
    reportServerError(e, "voice-vertex-probe", { route: "/api/voice/vertex-probe" });
    return json({ ok: false, env: usageEnv(), stage: "compare-cleanup", message: (e as Error).message.slice(0, 300) }, 500);
  }
}



export const SAMPLE_MAX = 5;
const SAMPLE_LANGS = ["kk", "ru", "ko", "en", "uk", "tr"] as const; // Г1: и uk, tr
const SAMPLE_CHARS = 400;
const NARRATOR_VOICES: readonly string[] = [FEMALE_VOICE, ...MALE_CANDIDATES];

/** Д7b: озвучка произвольных строк рабочим голосом. Ничего не сохраняет; тексты — ни в ответ, ни в лог. */
async function sample(req: Request, started: number) {
  if (getVercelEnv() === "production") return json({ error: "forbidden", message: "Проба озвучки — только на staging" }, 403);
  const body = (await req.json().catch(() => ({}))) as { texts?: unknown; lang?: unknown; narrator?: unknown };
  // А2 (#1553): narrator — голос диктора аудиокниги (Gacrux или мужской из MALE_CANDIDATES) со стилем диктора; без него — голос библиотеки
  const narrator = body.narrator === undefined || body.narrator === "" ? null : String(body.narrator);
  if (narrator && !NARRATOR_VOICES.includes(narrator)) return json({ ok: false, error: "bad_narrator", message: `narrator: ${NARRATOR_VOICES.join(" | ")}` }, 400);
  const texts = Array.isArray(body.texts) ? body.texts.map((t) => (typeof t === "string" ? t.trim() : "")).filter(Boolean) : [];
  const lang = body.lang === undefined || body.lang === "" ? "kk" : String(body.lang);
  if (!texts.length) return json({ ok: false, error: "no_texts", message: "texts пуст" }, 400);
  if (texts.length > SAMPLE_MAX) return json({ ok: false, error: "too_many", message: `не больше ${SAMPLE_MAX} строк за вызов` }, 400);
  if (texts.some((t) => t.length > SAMPLE_CHARS)) return json({ ok: false, error: "too_long", message: `строка длиннее ${SAMPLE_CHARS} знаков` }, 400);
  if (!(SAMPLE_LANGS as readonly string[]).includes(lang)) return json({ ok: false, error: "bad_lang", message: `lang: ${SAMPLE_LANGS.join(" | ")}` }, 400);
  if (getAiMode() === "mock") return json({ ok: false, error: "mock", message: "AI_MODE=mock: настоящий голос не звучит, проба не имеет смысла" }, 409);

  const { creds, project, location } = vertexEnv();
  if (!creds || !project) return json({ ok: false, env: usageEnv(), stage: "env", message: "Нет GOOGLE_VERTEX_CREDENTIALS или GOOGLE_VERTEX_PROJECT в окружении этой выкладки" });
  try {
    const library = await getVoiceChoice(); // тот же выбор, что у библиотеки (voice_settings), без записи
    // Г1: стиль — на языке строк (как у клипов библиотеки и диктора после Г1); ru — стиль выбора / диктора, как раньше
    const choice = narrator ? { ...library, voice: narrator, style: narratorStyle(lang) } : { ...library, style: styleFor(lang, library.style) };
    // Г1: проба speechConfig.languageCode — сначала с кодом языка; Google отказал (400) — та же строка без кода, причина в ответе
    const languageCode = isStyleLang(lang) ? LANG_CODES[lang] : undefined;
    const route = (await getAiStore().getRoute("tts")).providers.filter((e) => e.model === choice.model).map((e) => e.provider);
    if (!route.includes("vertex")) {
      return json({ ok: false, env: usageEnv(), stage: "route", model: choice.model, route, message: "Рабочая модель в маршруте tts идёт не через vertex — проба повторяет только vertex" });
    }
    const token = await vertexToken(creds);
    const schema = schemaFor(choice.model);
    const items = await Promise.all(
      texts.map(async (text, i) => {
        const call = (code?: string) =>
          vertexTts({ project, token, model: choice.model, location, schema, text, voice: choice.voice, style: choice.style, ...(code ? { languageCode: code } : {}), timeoutMs: Math.max(5_000, BUDGET_MS - (Date.now() - started) - 2_000) });
        let r = await call(languageCode);
        let langCode: { code: string; accepted: boolean; error: string | null } | null = null;
        if (languageCode) {
          langCode = { code: languageCode, accepted: r.ok, error: r.ok ? null : r.error };
          if (!r.ok && r.status === 400) r = await call(); // код языка не принят — та же строка без него
        }
        const { wav, ...c } = r;
        if (!c.ok || !wav) return { n: i + 1, ok: false, status: c.status, error: c.error, ms: c.ms, seconds: null, bytes: null, mp3: null, language_code: langCode };
        try {
          const p = await processVoice(wav); // та же чистка, громкость и MP3, что у клипов библиотеки
          return { n: i + 1, ok: true, status: c.status, error: null, ms: c.ms, seconds: p.stats.durationSec, bytes: p.bytes.length, mp3: p.bytes.toString("base64"), language_code: langCode };
        } catch (e) {
          return { n: i + 1, ok: false, status: c.status, error: `обработка: ${(e as Error).message.slice(0, 200)}`, ms: c.ms, seconds: c.seconds, bytes: null, mp3: null, language_code: langCode };
        }
      }),
    );
    console.log(`[vertex-probe] sample: строк ${texts.length}, удачно ${items.filter((i) => i.ok).length}, lang ${lang}`);
    // Г1: принимает ли модель speechConfig.languageCode — по всем строкам (null — ru, код не передавали)
    const codes = items.map((i) => i.language_code).filter((x): x is NonNullable<typeof x> => Boolean(x));
    const language_code = codes.length ? { code: codes[0]!.code, accepted: codes.every((x) => x.accepted), error: codes.find((x) => !x.accepted)?.error ?? null } : null;
    return json({ ok: true, env: usageEnv(), mode: "sample", lang, provider: "vertex", model: choice.model, voice: choice.voice, location, schema, route, language_code, items, ms: Date.now() - started });
  } catch (e) {
    console.error("[vertex-probe] sample:", (e as Error).message.slice(0, 200));
    return json({ ok: false, env: usageEnv(), stage: "sample", message: (e as Error).message.slice(0, 300) }, 500);
  }
}
