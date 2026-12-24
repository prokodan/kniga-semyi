// А2 (#1553, флаг audiobook_v1): синтез диктора дорожки A и «Прослушать имена» — серверные зависимости сборки.
//   • синтез — только через роутер ИИ (шаг tts), только провайдер vertex и только модель голоса книги (onlyProviders +
//     avoidModels): отказ Vertex → NarratorUnavailableError → пауза, без перехода на другой ключ, модель или голос;
//   • бюджет — сутки UTC в audiobook_tts_days (база eu), квота — вызовы TTS у Vertex за минуту по ai_usage (всех: живое
//     интервью тоже) с резервом под интервью, 429 у Vertex → пауза; тревога в бот при 80 % — одна в сутки, только числа;
//   • голос по полу рассказчика — настройка voice_settings «audiobook» (мужской голос, дневной бюджет, квота в минуту).
// Режим заглушки (AI_MODE=mock): роутер отдаёт тишину, фильтр провайдеров не применяется, вызов бесплатный (в бюджет 0).
import "server-only";
import { ai, AiUnavailableError, getAiMode, getAiStore } from "@/lib/ai";
import { getBotConfig } from "@/lib/bot/config";
import { decideAlert, DEFAULT_PREFS } from "@/lib/bot/notify";
import { createTelegram, escapeHtml } from "@/lib/bot/telegram";
import { botStore } from "@/lib/db/bot";
import { ttsBudgetStore } from "@/lib/db/audiobook";
import { langCodeOf, type StyleLang } from "@/lib/voice/settings";
import { getVoiceStore, type VoiceStore } from "@/lib/voice/store";
import { alertText, EST_CHARS_PER_SEC, gate, msToNextUtcDay, needsAlert, RATE_LIMIT_PAUSE_MS, ttsCostUsd, utcDay, type Gate, type Held, type TtsBudgetStore } from "./budget";
import { NarratorUnavailableError, type BuildADeps, type SynthOut } from "./build-a";
import { AUDIOBOOK_SETTING, NARRATOR_STYLE, narratorStyle, narratorVoiceFor, parseAudiobookSetting, type AudiobookVoiceSetting, type NarratorGender } from "./narrator";

/** П1 (#1596): причины отказа роутера «бюджет / квота провайдера» (lib/ai/router.ts) — пауза до следующих суток. */
export const PROVIDER_BUDGET = /бюджет (дня|месяца)|квота \d/;

/** Провайдер аудиокниги — только Vertex (волна А: «синтез A — только Vertex»). */
export const AUDIOBOOK_PROVIDER = "vertex";

export async function audiobookSetting(store: VoiceStore = getVoiceStore()): Promise<AudiobookVoiceSetting> {
  return parseAudiobookSetting(await store.getSetting(AUDIOBOOK_SETTING).catch(() => null));
}

/** Модели маршрута tts, кроме модели голоса книги (avoidModels): в заглушке — ничего. */
async function otherModels(model: string): Promise<string[]> {
  if (getAiMode() === "mock") return [];
  const route = await getAiStore().getRoute("tts");
  return route.providers.map((e) => e.model).filter((m) => m !== model);
}

/**
 * Синтез одного куска текста диктором (WAV). Г1: стиль — на языке дорожки `o.lang` (нет / ru — прежний NARRATOR_STYLE).
 * Г3-хвост (#1639): `lang` дорожки из TTS_LANGS, кроме ru, идёт во вход tts (Vertex → speechConfig.languageCode); ru и язык
 * вне списка — вход прежний, без `lang`.
 */
export async function narratorSynth(text: string, v: { model: string; voice: string }, o: { familyId: string; deadline: number; lang?: string }): Promise<SynthOut> {
  try {
    const r = await ai.runWithMeta(
      "tts",
      { text, voice: v.voice, style: narratorStyle(o.lang), ...(langCodeOf(o.lang) ? { lang: o.lang as StyleLang } : {}) },
      { familyId: o.familyId, deadline: o.deadline, onlyProviders: [AUDIOBOOK_PROVIDER], avoidModels: await otherModels(v.model) },
    );
    const wav = Buffer.from(r.output.audioBase64, "base64");
    return { wav: new Uint8Array(wav), durationSec: r.output.durationSec ?? 0, paid: r.provider !== "mock", model: r.model };
  } catch (e) {
    if (e instanceof AiUnavailableError) {
      const limited = e.attempts.some((a) => /rate_limited|остывает/.test(a.reason));
      // П1 (#1596): роутер отказал по бюджету провайдера (дня / месяца) или дневной квоте — это ожидание, а не сбой:
      // пауза до следующих суток UTC без счёта неудачи (как собственный дневной бюджет аудиокниг)
      if (!limited && e.attempts.length > 0 && e.attempts.every((a) => PROVIDER_BUDGET.test(a.reason))) throw new NarratorUnavailableError("budget");
      // Х1 (#1568): «плохой ответ» (Vertex вернул слишком короткое аудио и т. п.) — сбой абзаца, а не «провайдер недоступен»
      const bad = !limited && e.attempts.some((a) => /bad_output/.test(a.reason));
      // bad_output — провайдер ответил (вызов оплачен: считаем вход); mock денег не стоит
      const paid = bad && e.attempts.some((a) => !/mock/.test(a.provider ?? ""));
      throw new NarratorUnavailableError(limited ? "rate_limited" : bad ? "bad_output" : "unavailable", paid);
    }
    throw e;
  }
}

/** Бюджет и квота синтеза аудиокниги. Без хранилища (Production без DATABASE_URL) — синтез на паузе. */
export function audiobookBudget(o: { store?: TtsBudgetStore | null; now?: () => Date; alert?: (text: string) => Promise<void> } = {}): BuildADeps["budget"] {
  const store = o.store === undefined ? ttsBudgetStore() : o.store;
  const now = o.now ?? (() => new Date());
  const alert = o.alert ?? sendBudgetAlert;
  return {
    async check(est): Promise<Gate & { held?: Held }> {
      if (!store) return { ok: false, why: "budget", retryInMs: 60 * 60_000 };
      const t = now();
      const s = await audiobookSetting();
      const mock = getAiMode() === "mock";
      let g: Gate;
      if (mock) g = gate({ spent: (await store.get(utcDay(t))).spent_usd, limitUsd: s.dailyUsd, recentCalls: 0, perMin: s.perMin, rateLimited: false, now: t });
      else {
        const ai = getAiStore();
        const model = (await ai.getRoute("tts")).providers.find((e) => e.provider === AUDIOBOOK_PROVIDER)?.model ?? "gemini-3.8-flash-tts";
        const [day, recent, limited] = await Promise.all([
          store.get(utcDay(t)),
          ai.countCalls(AUDIOBOOK_PROVIDER, model, new Date(t.getTime() - 60_000)),
          ai.hadFailureSince(AUDIOBOOK_PROVIDER, model, new Date(t.getTime() - RATE_LIMIT_PAUSE_MS), ["rate_limited"]),
        ]);
        g = gate({ spent: day.spent_usd, limitUsd: s.dailyUsd, recentCalls: recent, perMin: s.perMin, rateLimited: limited, now: t });
      }
      if (!g.ok || !est) return g;
      // Х1 (#1570): занять оценку вызова атомарно — параллельные сборки разных семей не перейдут дневной лимит
      const held: Held = { day: utcDay(t), usd: mock ? 0 : estimateUsd(est.model, est.chars, t) };
      if (!(await store.reserve(held.day, held.usd, s.dailyUsd))) return { ok: false, why: "budget", retryInMs: msToNextUtcDay(t) };
      return { ok: true, held };
    },
    async providerExhausted() {
      // П1 (#1596): бюджет провайдера исчерпан — одна тревога в сутки UTC (только числа: без семьи и текстов)
      if (!store) return;
      const t = now();
      if (await store.markProviderAlerted(utcDay(t), t).catch(() => false)) {
        await alert(`Аудиокнига: бюджет провайдера ${AUDIOBOOK_PROVIDER} на сегодня исчерпан — синтез дорожки A на паузе до следующих суток UTC. Поднять лимит — /admin/ai.`).catch(() => undefined);
      }
    },
    async spend(c) {
      if (!store) return;
      const t = now();
      // неудачный платный вызов (например, bad_output у Vertex) — считаем только вход: звук не пришёл
      const usd = !c.paid ? 0 : ttsCostUsd(c.model, { chars: c.chars, styleChars: NARRATOR_STYLE.length, durationSec: c.failed ? 0 : c.durationSec }, t);
      const day = c.held ? await store.settle(c.held.day, usd - c.held.usd, c.chars) : await store.add(utcDay(t), usd, c.chars);
      const s = await audiobookSetting();
      if (needsAlert(day, s.dailyUsd) && (await store.markAlerted(day.day, t))) await alert(alertText(day, s.dailyUsd)).catch(() => undefined);
    },
  };
}

/** Х1 (#1570): оценка вызова до ответа (звук — по символам с запасом). */
export function estimateUsd(model: string, chars: number, at: Date): number {
  return ttsCostUsd(model, { chars, styleChars: NARRATOR_STYLE.length, durationSec: chars / EST_CHARS_PER_SEC }, at);
}

/** Тревога «80 % бюджета озвучки» в бот (тот же чат и настройки «Тревоги сервиса», что у access_log). */
export async function sendBudgetAlert(text: string): Promise<void> {
  const cfg = getBotConfig();
  if (!cfg.telegramToken || !cfg.chatId) return;
  const prefs = (await botStore()?.getPrefs(cfg.chatId).catch(() => DEFAULT_PREFS)) ?? DEFAULT_PREFS;
  const d = decideAlert(false, prefs, new Date());
  if (!d.deliver) return;
  try {
    await createTelegram(cfg.telegramToken).send(cfg.chatId, escapeHtml(text), { silent: d.silent });
  } catch (e) {
    console.error("[audiobook] тревога бюджета:", e instanceof Error ? e.message.slice(0, 80) : "ошибка");
  }
}

/** Голос диктора по полу рассказчика (настройка «audiobook»). */
export async function voiceForGender(gender: NarratorGender): Promise<string> {
  return narratorVoiceFor(gender, await audiobookSetting());
}
