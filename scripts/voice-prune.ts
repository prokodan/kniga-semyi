// [Р-Ф1] Уборка озвучки staging: один лучший дубль на фразу (правила — scripts/voice-prune.plan.ts). Запускает workflow
// voice-library: режим prune-dry — только отчёт, prune — удалить, generate на staging — уборка сразу после озвучки.
// Прод закрыт до первого запроса к базе (assertStaging), ключ прода скрипт не получает. В лог — числа и имена фраз.
//   PRUNE_TARGET=staging STG_SB_URL STG_SB_KEY PROD_SB_URL [PRUNE_APPLY=1] [PRUNE_AUTO=1] npx tsx scripts/voice-prune.ts
// Порядок: метка «убран» → файлы → пути и строки. Оборвалось на любом шаге — следующий запуск доделает.
import { appendFileSync, writeFileSync } from "node:fs";
import { createClient } from "@supabase/supabase-js";
import { MP3_BUCKET, VoicePruneDb, WAV_BUCKET } from "../lib/db/scripts/voice-prune";
import { AUDIO_VERSION } from "../lib/voice/audio";
import { libraryTexts } from "../lib/voice/library-texts";
import type { ClipRow } from "../lib/voice/store-types";
import { planPromote } from "./voice-promote.plan";
import { assertStaging, mb, planPrune, PruneBusy, pruneMd, PruneRefused, type PruneInput, type PrunePlan } from "./voice-prune.plan";

const JOB_FRESH_MS = 10 * 60_000;
/** Фраз каждого языка, у которых после уборки скачиваем и проверяем файл. */
const LISTEN = 10;
const STEP = 400;

const out = (md: string) => {
  console.log(`\n${md}`);
  appendFileSync("voice-prune.md", `${md}\n`);
  if (process.env.GITHUB_STEP_SUMMARY) appendFileSync(process.env.GITHUB_STEP_SUMMARY, `${md}\n`);
};

async function pool<T>(items: readonly T[], size: number, fn: (x: T) => Promise<void>): Promise<void> {
  let i = 0;
  await Promise.all(
    Array.from({ length: Math.min(size, items.length) }, async () => {
      while (i < items.length) await fn(items[i++]!);
    }),
  );
}
const chunks = <T>(a: readonly T[], n: number): T[][] => Array.from({ length: Math.ceil(a.length / n) }, (_, i) => a.slice(i * n, (i + 1) * n) as T[]);

async function load(db: VoicePruneDb): Promise<PruneInput> {
  const [rows, clips, files] = await Promise.all([db.library(), db.clips(), db.files()]);
  const texts = libraryTexts().map((t) => ({ key: t.key, ref: t.ref, lang: t.lang ?? null }));
  return { rows, clips, texts, ...files, audioVersion: AUDIO_VERSION, now: Date.now() };
}

/** Что перенёс бы voice-promote: фраза → играющий дубль (уборка не должна изменить ни одной). */
async function promoted(db: VoicePruneDb, input: PruneInput): Promise<{ play: Map<string, string>; missing: string[] }> {
  const voice = await db.setting("voice");
  const texts = libraryTexts().map((t) => ({ key: t.key, kind: t.kind, ref: t.ref, lang: t.lang ?? null }));
  const clips = new Map(input.clips.map((c) => [c.hash, c as ClipRow]));
  const p = planPromote({ stagingVoice: voice, prodVoice: null, texts, rows: input.rows, clips, audioVersion: AUDIO_VERSION });
  return { play: new Map(p.files.filter((f) => f.playing).map((f) => [f.hash, f.path])), missing: p.missing.map((m) => `${m.ref}:${m.why}`).sort() };
}

const isMp3 = (b: Uint8Array) => (b[0] === 0x49 && b[1] === 0x44 && b[2] === 0x33) || (b[0] === 0xff && (b[1]! & 0xe0) === 0xe0);

/** Файлы, которые остались играть: по публичной ссылке, как их берёт интервью. */
async function listen(db: VoicePruneDb, plan: PrunePlan, files: ReadonlyMap<string, number>): Promise<{ lang: string; ok: number; of: number }[]> {
  const langs = [...new Set(plan.kept.map((k) => k.lang))].sort();
  return Promise.all(
    langs.map(async (lang) => {
      const all = plan.kept.filter((k) => k.lang === lang);
      const some = all.filter((_, i) => i % Math.max(1, Math.floor(all.length / LISTEN)) === 0).slice(0, LISTEN);
      let ok = 0;
      for (const k of some) {
        const res = await fetch(db.publicUrl(k.path), { signal: AbortSignal.timeout(20_000) }).catch(() => null);
        const body = res?.ok ? new Uint8Array(await res.arrayBuffer()) : null;
        if (body && body.length > 1000 && body.length === files.get(k.path) && isMp3(body)) ok++;
      }
      return { lang, ok, of: some.length };
    }),
  );
}

async function main() {
  const e = process.env;
  assertStaging({ target: e.PRUNE_TARGET, stagingUrl: e.STG_SB_URL, prodUrl: e.PROD_SB_URL, stagingKey: e.STG_SB_KEY });
  if (!e.STG_SB_KEY) throw new PruneRefused("нет ключа staging");
  const apply = e.PRUNE_APPLY === "1";
  writeFileSync("voice-prune.md", "");
  const db = new VoicePruneDb(createClient(e.STG_SB_URL!, e.STG_SB_KEY, { auth: { persistSession: false, autoRefreshToken: false } }));
  const idle = async () => {
    const job = (await db.setting("library_job")) as { status?: string; updated_at?: string } | null;
    if (job?.status === "running" && Date.now() - Date.parse(job.updated_at ?? "") < JOB_FRESH_MS) throw new PruneBusy("сейчас идёт озвучка библиотеки: уборка подождёт");
  };
  await idle();

  const input = await load(db);
  const plan = planPrune(input);
  out(pruneMd(plan, false));
  if (!apply) return;
  if (!plan.items.length) return out("Убирать нечего.");

  // между сухим прогоном и удалением никто не должен успеть выбрать дубль или запустить озвучку
  await idle();
  const now = new Map((await db.library()).map((r) => [`${r.text_key} ${r.spec_key}`, JSON.stringify([r.takes, r.chosen])]));
  if (now.size !== input.rows.length || input.rows.some((r) => now.get(`${r.text_key} ${r.spec_key}`) !== JSON.stringify([r.takes, r.chosen])))
    throw new PruneBusy("библиотека изменилась во время прогона: запустите ещё раз");
  const before = await promoted(db, input);

  let done = 0;
  await pool(chunks(plan.items, STEP), 4, async (part) => {
    await db.mark(part.map((i) => i.hash));
    await db.remove(MP3_BUCKET, part.flatMap((i) => (i.path ? [i.path] : [])));
    await db.remove(WAV_BUCKET, part.flatMap((i) => (i.origPath ? [i.origPath] : [])));
    await db.forget(part.filter((i) => i.referenced).map((i) => i.hash));
    await db.drop(part.filter((i) => !i.referenced).map((i) => i.hash));
    done += part.length;
    console.log(`убрано ${done} из ${plan.items.length}`);
  });

  // пересчёт по живой базе и хранилищу
  const after = await load(db);
  const rest = planPrune(after);
  const promo = await promoted(db, after);
  const lost = plan.kept.filter((k) => !after.mp3.has(k.path)).length;
  const moved = [...before.play].filter(([h, p]) => promo.play.get(h) !== p).length + Math.abs(before.play.size - promo.play.size);
  const heard = await listen(db, plan, after.mp3);
  const wavLeft = [...after.wav.values()].reduce((s, b) => s + b, 0);
  const mp3Left = [...after.mp3.values()].reduce((s, b) => s + b, 0);
  out(
    [
      "## Уборка озвучки staging: сделано",
      "",
      `- **Осталось:** ${after.mp3.size + after.wav.size} файлов, ${mb(mp3Left + wavLeft)} МБ (MP3 ${mb(mp3Left)}, WAV ${mb(wavLeft)})`,
      `- **Осталось убрать:** ${rest.items.length} дублей`,
      `- **Играющий файл потерян:** ${lost} фраз из ${plan.kept.length}`,
      `- **Перенос в прод взял бы другой дубль:** ${moved} фраз из ${before.play.size}; не готово фраз: было ${before.missing.length}, стало ${promo.missing.length}`,
      `- **Файл открылся и это MP3 нужного размера:** ${heard.map((h) => `${h.lang} ${h.ok} из ${h.of}`).join(", ")}`,
      "",
    ].join("\n"),
  );
  if (rest.items.length || lost || moved || before.missing.join() !== promo.missing.join() || heard.some((h) => h.ok !== h.of)) throw new Error("после уборки не всё сошлось: смотрите Summary");
}

main().catch((e) => {
  const why = (e as Error).message;
  // уборка по расписанию или сразу после озвучки: занято — не ошибка, уберёт следующий запуск. Отказ «это не staging» — всегда ошибка.
  if (e instanceof PruneBusy && process.env.PRUNE_AUTO === "1") {
    console.log(`::notice::Уборка отложена: ${why}`);
    if (process.env.GITHUB_STEP_SUMMARY) appendFileSync(process.env.GITHUB_STEP_SUMMARY, `Уборка отложена: ${why}\n`);
    return;
  }
  console.error(`::error::${why}`);
  if (process.env.GITHUB_STEP_SUMMARY) appendFileSync(process.env.GITHUB_STEP_SUMMARY, `**Уборка не выполнена:** ${why}\n`);
  process.exit(1);
});
