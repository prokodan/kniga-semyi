// Х1 (#1574): фразы диктора в дорожке B (новые главы Полной: «Спрашивает Аня, 9 лет. …», подписи голосов, названия глав).
// Тот же синтез, бюджет и кэш, что у абзацев дорожки A (paraPath по отпечатку), голос — голос дорожки A этого языка,
// если она уже озвучивалась, иначе — по полу рассказчика. Бюджет / квота / провайдер остывает — пауза шага;
// плохой ответ модели — фразы нет (глава звучит без неё, живые записи остаются).
import { rm, writeFile } from "node:fs/promises";
import { join } from "node:path";
import { cleanAnswer } from "@/lib/media/audiobook";
import { scratchDir } from "@/lib/media/ffmpeg";
import type { ObjectStore } from "@/lib/db/storage/types";
import { msToNextUtcDay } from "./budget";
import { failPauseMs, NarratorUnavailableError, paraHash, type BuildADeps } from "./build-a";
import { headMany, upload, type BuildBDeps } from "./build-b";
import { NARRATOR_MODEL, parseVoice, type NarratorGender } from "./narrator";
import type { AudiobookStore } from "./store";
import { paraPath, type AudiobookRow } from "./types";

export interface SayDeps {
  store: AudiobookStore;
  files: ObjectStore;
  synth: BuildADeps["synth"];
  budget: BuildADeps["budget"];
  voice: BuildADeps["voice"];
  gender(familyId: string): Promise<NarratorGender>;
  deadline: number;
  now(): number;
  bin?: string;
}

export function narratorSay(d: SayDeps): NonNullable<BuildBDeps["say"]> {
  let voiceOf: Promise<{ model: string; voice: string }> | null = null;
  const pick = (row: AudiobookRow) =>
    (voiceOf ??= (async () => {
      const a = await d.store.find(row.family_id, "A", row.lang).catch(() => null);
      return parseVoice(a?.voice ?? null) ?? { model: NARRATOR_MODEL, voice: await d.voice(await d.gender(row.family_id).catch(() => null)) };
    })());

  return async (row, text) => {
    const v = await pick(row);
    const path = paraPath(row.family_id, row.lang, paraHash(text, v, row.lang));
    if ((await headMany(d.files, [path]))[0]) return { path };
    const g = await d.budget.check({ model: v.model, chars: text.length });
    if (!g.ok) return { pauseMs: g.retryInMs };
    let out;
    try {
      out = await d.synth(text, v, { familyId: row.family_id, lang: row.lang, deadline: d.deadline - 10_000 });
    } catch (e) {
      await d.budget.spend({ model: v.model, chars: text.length, durationSec: 0, paid: e instanceof NarratorUnavailableError ? e.paid : false, held: g.held, failed: true });
      if (!(e instanceof NarratorUnavailableError)) throw e;
      if (e.code === "bad_output") return null;
      // П1 (#1596): бюджет провайдера — пауза до следующих суток UTC и одна тревога
      if (e.code === "budget") {
        await d.budget.providerExhausted?.().catch(() => undefined);
        return { pauseMs: msToNextUtcDay(new Date(d.now())) };
      }
      return { pauseMs: e.code === "rate_limited" ? 3 * 60_000 : failPauseMs(1) };
    }
    await d.budget.spend({ model: out.model, chars: text.length, durationSec: out.durationSec, paid: out.paid, held: g.held });
    const dir = await scratchDir("ab-say");
    try {
      const wav = join(dir, "say.wav");
      const m4a = join(dir, "say.m4a");
      await writeFile(wav, out.wav, { mode: 0o600 });
      await cleanAnswer(wav, m4a, { timeoutMs: Math.max(5_000, d.deadline - d.now() - 3_000), bin: d.bin, denoise: false });
      await upload(d.files, m4a, path, "audio/mp4");
    } finally {
      await rm(dir, { recursive: true, force: true });
    }
    return { path };
  };
}
