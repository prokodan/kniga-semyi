// «Единый голос» (#762): играющие дубли библиотеки и живые фразы должны звучать одинаково — одной моделью, одним голосом,
// одним стилем и одним путём синтеза (первый провайдер маршрута tts; решение 04.12 — Vertex, вид запроса v38).
// Живой синтез всегда идёт по текущему выбору и маршруту, а дубли библиотеки могли быть сделаны раньше — другим путём
// (прежний ключ Gemini API) или запасной моделью. Здесь — проверка играющего дубля каждой фразы. Чистые функции:
// страница /admin/voice, действие «Пересинтезировать только их» и тесты.
import { playingIndex, type TakeMarks } from "./best-take";
import { clipProvider } from "./compare";
import { styleFor } from "./settings";

const PROVIDER_NAMES: Record<string, string> = { vertex: "Vertex", gemini: "ключ Gemini API", openai: "OpenAI", mock: "заглушка" };
const nameOf = (p: string) => PROVIDER_NAMES[p] ?? p;

interface ClipLike extends TakeMarks {
  voice?: string | null;
  style?: string | null;
  model?: string | null;
  used_model?: string | null;
  audio?: unknown;
}

interface ItemLike {
  key: string;
  text: string;
  /** Г1: язык фразы не ru — стиль дубля на этом языке */
  lang?: string | null;
  row: { chosen: number | null } | null;
  takes: readonly (ClipLike | null)[];
}

export interface UnityMismatch {
  key: string;
  text: string;
  /** Номер играющего дубля (с единицы) и чем он отличается */
  take: number;
  reasons: string[];
}

export interface VoiceUnity {
  /** Все играющие дубли сделаны выбранной моделью, голосом, стилем и первым провайдером маршрута */
  ok: boolean;
  /** Фраз с готовым играющим дублем — их и проверяли */
  checked: number;
  /** Фраз без готового играющего дубля: звучат живым синтезом — тем же голосом и путём */
  missing: number;
  mismatched: UnityMismatch[];
  /** Каким путём должен быть сделан дубль; null — маршрут не прочитали, путь не проверяли */
  provider: string | null;
  providerName: string | null;
}

/**
 * Проверка играющих дублей (выбранный, не выбран — лучший, lib/voice/best-take.ts). `spec.model` — модель хэша (в режиме заглушки «mock:<модель>»),
 * `provider` — первый рабочий провайдер маршрута tts для этой модели. У дублей старше 03.12 провайдер не записан — все они
 * сделаны через ключ Gemini API (lib/voice/compare.ts).
 */
export function voiceUnity(items: readonly ItemLike[], spec: { model: string; voice: string; style: string }, provider: string | null): VoiceUnity {
  const mock = spec.model.startsWith("mock:");
  const real = spec.model.replace(/^mock:/, "");
  const mismatched: UnityMismatch[] = [];
  let checked = 0;
  let missing = 0;
  for (const it of items) {
    const take = playingIndex(it.row?.chosen, it.takes);
    const clip = it.takes[take];
    if (clip?.status !== "ready") {
      missing++;
      continue;
    }
    checked++;
    const reasons: string[] = [];
    // заглушка ИИ отвечает моделью «mock» — сверяем только модель хэша
    if (clip.model !== spec.model || (!mock && clip.used_model && clip.used_model !== real)) reasons.push(`модель ${clip.used_model ?? clip.model ?? "—"}`);
    if (clip.voice !== spec.voice) reasons.push(`голос ${clip.voice ?? "—"}`);
    if ((clip.style ?? "") !== styleFor(it.lang, spec.style)) reasons.push("другой стиль");
    const via = clipProvider(clip) ?? "gemini";
    if (provider && via !== provider) reasons.push(`сделан через ${nameOf(via)}`);
    if (reasons.length) mismatched.push({ key: it.key, text: it.text, take: take + 1, reasons });
  }
  return { ok: mismatched.length === 0, checked, missing, mismatched, provider, providerName: provider ? nameOf(provider) : null };
}
