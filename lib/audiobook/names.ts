// А2 (#1553, флаг audiobook_v1): порт «Прослушать имена» для экрана подтверждения дорожки A (А3). Имя и сигнатура —
// стабильные (договорено с А3 19.12):
//
//   import { namesPreview, type NamesPreview } from "@/lib/audiobook/names";
//   namesPreview(familyId, audiobookId, { region }) → NamesPreview
//
// Диктор книги (тот же голос и модель, что прочтут книгу) произносит имена людей и названия мест из словаря семьи в
// написании на языке дорожки и с формами произношения семьи (у русского — ударения). Звук — один файл на список
// (кэш по отпечатку: тот же список и голос — без нового синтеза), зашифрован ключом семьи, ссылка на час.
// Голос, если у строки его ещё нет, выбирается по полу рассказчика и фиксируется в строке — книгу прочтёт он же.
// Права — у вызывающего (ручка А3: requireFamily(token, "read")); флаг — у вызывающего. Тратит бюджет аудиокниг и
// уступает живому интервью, как синтез книги: нельзя сейчас — { state: "busy", retryInSec }.
import "server-only";
import { createHash } from "node:crypto";
import { rm, writeFile } from "node:fs/promises";
import { join } from "node:path";
import { bookRepoOrNull } from "@/lib/db/book";
import { audiobookLocks, audiobookStore } from "@/lib/db/audiobook";
import { objectStoreFor } from "@/lib/db/storage/server";
import { cleanAnswer } from "@/lib/media/audiobook";
import { scratchDir } from "@/lib/media/ffmpeg";
import { NarratorUnavailableError } from "./build-a";
import { upload } from "./build-b";
import { NARRATOR_MODEL, narratorStyle, parseVoice, voiceString } from "./narrator";
import { namesForLang, namesSpeech } from "./names-list";
import { audiobookBudget, narratorSynth, voiceForGender } from "./synth";
import { loadTrackAText } from "./text-source";
import { AUDIOBOOK_BUCKET, namesPath } from "./types";

export type NamesPreview =
  | { state: "ready"; url: string; names: string[] }
  | { state: "empty" }
  | { state: "busy"; retryInSec: number }
  | { state: "error"; code: string };

/** Ссылка на звук — на час (как /api/media и файлы аудиокниги). */
export const NAMES_URL_TTL_SEC = 3600;
/** Срок синтеза в запросе (функция Vercel — до 60 с). */
const SYNTH_BUDGET_MS = 45_000;

const fileHash = (text: string, v: { model: string; voice: string }, lang: string) =>
  createHash("sha256").update(`a2-names|${v.model}|${v.voice}|${lang}|${narratorStyle(lang)}|${text}`).digest("hex").slice(0, 32); // Г1: стиль на языке дорожки

/** «Прослушать имена»: звук списка имён и мест голосом диктора книги. */
export async function namesPreview(familyId: string, audiobookId: string, o: { region?: string | null } = {}): Promise<NamesPreview> {
  try {
    const store = audiobookStore(o.region ?? null);
    if (!store) return { state: "error", code: "no_db" };
    const row = await store.get(familyId, audiobookId);
    if (!row) return { state: "error", code: "not_found" };
    if (row.track !== "A") return { state: "error", code: "track" };

    const text = await loadTrackAText(row);
    const bookText = text.plan.chapters.flatMap((c) => c.paras.slice(c.intro)).join("\n");
    const entities = (await bookRepoOrNull()?.sourceEntities(familyId).catch(() => [])) ?? [];
    const list = namesSpeech(namesForLang(entities, row.lang, bookText));
    if (!list.names.length) return { state: "empty" };

    // голос книги: уже зафиксирован — он; нет — по полу рассказчика, и сразу фиксируем (книгу прочтёт тот же голос)
    let v = parseVoice(row.voice);
    if (!v) {
      v = { model: NARRATOR_MODEL, voice: await voiceForGender(text.gender) };
      await store.update(familyId, audiobookId, { voice: voiceString(v.model, v.voice) }, ["awaiting_payment", "awaiting_confirm"]);
      const now = await store.get(familyId, audiobookId);
      v = parseVoice(now?.voice) ?? v;
    }

    const say = text.speak(list.text);
    const path = namesPath(familyId, row.lang, fileHash(say, v, row.lang));
    const files = objectStoreFor(o.region ?? null);
    const sign = async () => ({ state: "ready" as const, url: await files.signGet(AUDIOBOOK_BUCKET, path, NAMES_URL_TTL_SEC), names: list.names });
    if (await files.head(AUDIOBOOK_BUCKET, path)) return await sign();

    // Х1 (#1570): двойное нажатие — один синтез: второй запрос видит замок и ждёт готовый файл
    const locks = audiobookLocks();
    const lockKey = `names:${audiobookId}`;
    if (locks && !(await locks.lock(lockKey, SYNTH_BUDGET_MS + 15_000, new Date()))) return { state: "busy", retryInSec: 10 };
    try {
      if (await files.head(AUDIOBOOK_BUCKET, path)) return await sign();
      const budget = audiobookBudget();
      const g = await budget.check({ model: v.model, chars: say.length });
      if (!g.ok) return { state: "busy", retryInSec: Math.max(5, Math.ceil(Math.min(g.retryInMs, 3_600_000) / 1000)) };
      let out;
      try {
        out = await narratorSynth(say, v, { familyId, lang: row.lang, deadline: Date.now() + SYNTH_BUDGET_MS });
      } catch (e) {
        if (e instanceof NarratorUnavailableError) {
          await budget.spend({ model: v.model, chars: say.length, durationSec: 0, paid: e.paid, held: g.held, failed: true });
          return { state: "busy", retryInSec: 120 };
        }
        throw e;
      }
      await budget.spend({ model: out.model, chars: say.length, durationSec: out.durationSec, paid: out.paid, held: g.held });
      const dir = await scratchDir("ab-names");
      try {
        const wav = join(dir, "names.wav");
        const m4a = join(dir, "names.m4a");
        await writeFile(wav, out.wav, { mode: 0o600 });
        await cleanAnswer(wav, m4a, { timeoutMs: 20_000, denoise: false });
        await upload(files, m4a, path, "audio/mp4");
      } finally {
        await rm(dir, { recursive: true, force: true }).catch(() => undefined);
      }
    } finally {
      await locks?.unlock(lockKey).catch(() => undefined);
    }
    return await sign();
  } catch (e) {
    // в лог — только код (без имён и текста книги)
    const code = e instanceof Error && "code" in e && typeof (e as { code: unknown }).code === "string" ? (e as { code: string }).code : "error";
    console.warn(`[audiobook] имена: ${code}`);
    return { state: "error", code };
  }
}
