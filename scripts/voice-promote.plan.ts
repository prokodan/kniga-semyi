// #578: перенос озвучки staging → прод — что переносить (чистые функции, без сети; сеть — scripts/voice-promote.ts).
// Переносим ровно то, что Данил выбрал на слух на staging: голос и стиль (voice_settings), строки библиотеки текущего
// голоса с выбранными дублями (voice_library), строки и файлы этих дублей (voice_clips, бакет voice-public по хэшу).
// Новой генерации в проде нет: хэш дубля = «текст + голос + стиль + модель + номер дубля», он одинаков в обеих базах.
// Г2: у фраз не по-русски в прод уходят только дубли, прошедшие автопроверку (check_status = ok, lib/voice/check.ts), — и в
// режиме partial тоже. Играющий дубль не прошёл (или не проверен) — фраза в «не готово»; запасные без ok не переносятся.
// Г4: вход min_judge (по умолчанию выключен) — у фраз не по-русски дополнительно только дубли с оценкой «звучит как носитель»
// judge_native ≥ min_judge (lib/voice/judge.ts); без оценки — не переносим. Выключен — поведение как до Г4.
import { playingTake, type TakeMarks } from "../lib/voice/best-take";
import { parseChoice, specKey, type VoiceChoice } from "../lib/voice/settings";
import type { ClipRow, LibraryRow } from "../lib/voice/store";

export interface PromoteInput {
  /** voice_settings.voice в staging и в проде (как лежит в базе) */
  stagingVoice: unknown;
  prodVoice: unknown;
  /** Фразы библиотеки по коду (lib/voice/library-texts.ts): ключ, вид, имя; lang — язык фразы (нет — русская) */
  texts: readonly { key: string; kind: string; ref: string; lang?: string | null }[];
  /** Строки voice_library staging для spec_key выбранного голоса и их дубли */
  rows: readonly LibraryRow[];
  clips: ReadonlyMap<string, ClipRow>;
  /** Версия студийной обработки (lib/voice/audio.ts → AUDIO_VERSION): старее — в проде не заиграет */
  audioVersion: number;
  /**
   * Л3b (#1341): перенос по выбору — texts уже отфильтрованы (язык / id фраз, lib/voice/promote-select.ts). Тогда голос прода
   * не меняем (он должен совпадать со staging) и «старые тексты» не считаем (их видно только при переносе всего).
   */
  selective?: boolean;
  /** Г4: перенос только дублей с judge_native ≥ этого (1–5) у фраз не по-русски; null / нет — оценку не смотрим */
  minJudge?: number | null;
}

export interface PromoteFile {
  hash: string;
  path: string;
  bytes: number | null;
  /** Этот дубль играет продукт (выбранный, а без выбора — лучший) */
  playing: boolean;
}

export interface PromotePlan {
  choice: VoiceChoice;
  specKey: string;
  /** Голос staging не выбран (в настройке пусто) — переносить нечего */
  noChoice: boolean;
  /** Л3b: перенос по выбору — голос прода не трогаем */
  selective: boolean;
  /** В проде уже этот голос и стиль */
  sameVoice: boolean;
  prodChoice: VoiceChoice | null;
  /** Строки библиотеки к переносу (как в staging: те же дубли, раунд и выбор) */
  rows: LibraryRow[];
  /** Строки и файлы дублей к переносу */
  clips: ClipRow[];
  files: PromoteFile[];
  /** Сколько фраз Данил выбрал на слух / сколько играют лучшим дублем по умолчанию */
  chosenByEar: number;
  defaultBest: number;
  /** Фразы кода, которых нет в библиотеке staging (или их играющий дубль не готов) — в проде пойдут живым синтезом */
  missing: { key: string; kind: string; ref: string; why: "нет строки" | "дубль не готов" | "старая обработка" | "не прошёл проверку" | "не проверен" | "оценка ниже порога" | "не оценён" }[];
  /** Строки staging со старым текстом (фразу поменяли в банке) — не переносим: их никто не запросит */
  outdated: number;
  /** Готовые дубли, кроме играющего, которых не хватает (не мешает: продукт играет выбранный) */
  sparesMissing: number;
  /** Г2: запасные дубли фраз не по-русски без check_status = ok — не переносим (не мешает: играет выбранный) */
  sparesUnchecked: number;
  /** Г4: порог оценки носителя этого переноса (null — выключен) и запасные дубли ниже порога / без оценки — не переносим */
  minJudge: number | null;
  sparesBelowJudge: number;
}

const usable = (c: ClipRow | undefined, audioVersion: number): boolean =>
  Boolean(c && c.status === "ready" && c.path && c.public && (c.audio_version ?? 0) >= audioVersion);

/** Г2: дубль фразы не по-русски прошёл автопроверку; русская библиотека — без проверки (путь ru не меняется). */
export const passedCheck = (lang: string | null | undefined, c: Pick<ClipRow, "check_status"> | undefined): boolean => !lang || lang === "ru" ? c?.check_status !== "fail" : c?.check_status === "ok";

/**
 * Г4: дубль проходит порог оценки носителя. Порог выключен (null) или фраза по-русски (русская библиотека не оценивается) —
 * проходит всегда.
 */
export const passedJudge = (lang: string | null | undefined, c: Pick<ClipRow, "judge_native"> | undefined, min: number | null | undefined): boolean =>
  min === null || min === undefined || !lang || lang === "ru" || (typeof c?.judge_native === "number" && c.judge_native >= min);

/** Г4: вход min_judge workflow → порог 1–5 или null (пусто, 0, «off», мусор — выключен). */
export function parseMinJudge(v: string | undefined | null): number | null {
  const n = Number(String(v ?? "").trim().replace(",", "."));
  return Number.isFinite(n) && n >= 1 && n <= 5 ? Math.round(n) : null;
}

/** [А4] Какой дубль играет продукт — тем же кодом, что в интервью и аудиокниге: lib/voice/best-take.ts. */
export const playingHash = (row: Pick<LibraryRow, "takes" | "chosen">, clips: { get(hash: string): TakeMarks | undefined }): string | null => playingTake(row, clips);

export function planPromote(input: PromoteInput): PromotePlan {
  const noChoice = !input.stagingVoice || typeof input.stagingVoice !== "object";
  const choice = parseChoice(input.stagingVoice);
  const key = specKey(choice);
  const prodChoice = input.prodVoice && typeof input.prodVoice === "object" ? parseChoice(input.prodVoice) : null;
  const byKey = new Map(input.rows.filter((r) => r.spec_key === key).map((r) => [r.text_key, r]));
  const known = new Set(input.texts.map((t) => t.key));

  const plan: PromotePlan = {
    choice,
    specKey: key,
    noChoice,
    selective: Boolean(input.selective),
    sameVoice: Boolean(prodChoice && specKey(prodChoice) === key),
    prodChoice,
    rows: [],
    clips: [],
    files: [],
    chosenByEar: 0,
    defaultBest: 0,
    missing: [],
    outdated: input.selective ? 0 : [...byKey.keys()].filter((k) => !known.has(k)).length,
    sparesMissing: 0,
    sparesUnchecked: 0,
    minJudge: input.minJudge ?? null,
    sparesBelowJudge: 0,
  };
  const seen = new Set<string>();
  for (const t of input.texts) {
    const row = byKey.get(t.key);
    const play = row ? playingHash(row, input.clips) : null;
    if (!row || !play) {
      plan.missing.push({ key: t.key, kind: t.kind, ref: t.ref, why: "нет строки" });
      continue;
    }
    const playing = input.clips.get(play);
    if (!usable(playing, input.audioVersion)) {
      const old = playing?.status === "ready" && (playing.audio_version ?? 0) < input.audioVersion;
      plan.missing.push({ key: t.key, kind: t.kind, ref: t.ref, why: old ? "старая обработка" : "дубль не готов" });
      continue;
    }
    if (!passedCheck(t.lang, playing)) {
      plan.missing.push({ key: t.key, kind: t.kind, ref: t.ref, why: playing?.check_status ? "не прошёл проверку" : "не проверен" });
      continue;
    }
    if (!passedJudge(t.lang, playing, plan.minJudge)) {
      plan.missing.push({ key: t.key, kind: t.kind, ref: t.ref, why: typeof playing?.judge_native === "number" ? "оценка ниже порога" : "не оценён" });
      continue;
    }
    plan.rows.push(row);
    if (row.chosen === null || row.chosen === undefined) plan.defaultBest++;
    else plan.chosenByEar++;
    for (const h of row.takes) {
      const c = input.clips.get(h);
      if (!c || !usable(c, input.audioVersion)) {
        plan.sparesMissing++;
        continue;
      }
      if (!passedCheck(t.lang, c)) {
        plan.sparesUnchecked++;
        continue;
      }
      if (!passedJudge(t.lang, c, plan.minJudge)) {
        plan.sparesBelowJudge++;
        continue;
      }
      if (seen.has(h)) continue;
      seen.add(h);
      plan.clips.push(c);
      plan.files.push({ hash: h, path: c.path!, bytes: c.bytes ?? null, playing: h === play });
    }
  }
  return plan;
}

/**
 * Строка voice_clips для прода: то же, что в staging, кроме оригинала провайдера (WAV лежит в приватном бакете staging —
 * его не переносим) и семьи. Хэш, путь, размер, длительность, цифры обработки — как были.
 * [А4] Проверка и оценка едут вместе с дублем: без выбора человека прод по ним играет тот же лучший дубль, что staging.
 */
export function prodClip(c: ClipRow, now: string): ClipRow {
  return {
    hash: c.hash,
    kind: c.kind,
    text: c.text,
    synth_text: c.synth_text,
    voice: c.voice,
    style: c.style,
    model: c.model,
    used_model: c.used_model ?? null,
    take: c.take,
    path: c.path ?? null,
    mime: c.mime ?? "audio/mpeg",
    bytes: c.bytes ?? null,
    duration_ms: c.duration_ms ?? null,
    status: "ready",
    error: null,
    family_id: null,
    public: true,
    orig_path: null,
    audio_version: c.audio_version ?? 0,
    audio: c.audio ?? null,
    ...(c.check_status ? { check_status: c.check_status, check_score: c.check_score ?? null, check_note: c.check_note ?? null } : {}),
    ...(typeof c.judge_native === "number"
      ? { judge_native: c.judge_native, judge_lang: c.judge_lang ?? null, judge_issues: c.judge_issues ?? null, judge_model: c.judge_model ?? null, judged_at: c.judged_at ?? null }
      : {}),
    ...(c.created_at ? { created_at: c.created_at } : {}),
    updated_at: now,
  };
}

/** Строка voice_library для прода — как в staging (те же три хэша дублей, раунд и выбор Данила). */
export function prodRow(r: LibraryRow, now: string): LibraryRow {
  return { text_key: r.text_key, spec_key: r.spec_key, text: r.text, kind: r.kind, ref: r.ref ?? null, takes: [...r.takes], round: r.round, chosen: r.chosen ?? null, updated_at: now };
}

export interface FileCheck {
  /** Файлов уже в проде и совпадают байт в байт / отличаются / нет */
  same: number;
  differ: number;
  absent: number;
  bytes: number;
}

/** Отчёт (Markdown) — в Summary workflow и, по желанию, комментарием в issue. Без текстов фраз. */
export function reportMd(
  plan: PromotePlan,
  o: { apply: boolean; files: FileCheck | null; verified?: { ok: number; total: number } | null; error?: string | null; selection?: string },
): string {
  const out: string[] = [];
  const head = o.error ? `🔴 ${o.error}` : o.apply ? "🟢 перенесено" : "dry run — ничего не записано";
  out.push(`## voice-promote · staging → prod — ${head}`, "");
  if (plan.noChoice) {
    out.push("В staging голос не выбран (voice_settings.voice пусто) — переносить нечего.", "");
    return out.join("\n");
  }
  const style = plan.choice.style.length > 90 ? `${plan.choice.style.slice(0, 90)}…` : plan.choice.style;
  out.push("| | |", "| --- | --- |");
  if (o.selection) out.push(`| Выбор | ${o.selection.replace(/\|/g, "/")} |`);
  out.push(`| Голос staging | **${plan.choice.voice}** · ${plan.choice.model} |`);
  out.push(`| Стиль | ${style.replace(/\|/g, "/")} |`);
  out.push(
    `| Голос прода сейчас | ${plan.prodChoice ? `${plan.prodChoice.voice} · ${plan.prodChoice.model}${plan.sameVoice ? " (тот же голос и стиль)" : plan.selective ? " — другой: перенос по выбору голос не меняет" : " → сменится"}` : plan.selective ? "не выбран — перенос по выбору голос не меняет" : "не выбран (играл бы голос по умолчанию) → будет как в staging"} |`,
  );
  out.push(`| Фраз к переносу | **${plan.rows.length} из ${plan.rows.length + plan.missing.length}** (выбрано на слух: ${plan.chosenByEar}, лучшим дублем по умолчанию: ${plan.defaultBest}) |`);
  out.push(`| Дублей (строки voice_clips и файлы) | ${plan.files.length}, из них играющих: ${plan.files.filter((f) => f.playing).length} |`);
  if (o.files) {
    out.push(`| Файлы в проде до переноса | совпадают байт в байт: ${o.files.same} · отличаются: ${o.files.differ} · нет: ${o.files.absent} |`);
    out.push(`| Объём | ${(o.files.bytes / 1024 / 1024).toFixed(1)} МБ |`);
  }
  if (plan.outdated) out.push(`| Фраз со старым текстом в staging | ${plan.outdated} — не переносим (их не запросят) |`);
  if (plan.sparesMissing) out.push(`| Запасных дублей не готово | ${plan.sparesMissing} (не мешает: играет выбранный) |`);
  if (plan.sparesUnchecked) out.push(`| Запасных дублей без автопроверки ok | ${plan.sparesUnchecked} — не переносим (не мешает: играет выбранный) |`);
  if (plan.minJudge !== null) out.push(`| Порог оценки носителя (min_judge) | фразы не по-русски — только дубли с оценкой ≥ ${plan.minJudge} из 5 |`);
  if (plan.sparesBelowJudge) out.push(`| Запасных дублей ниже порога или без оценки | ${plan.sparesBelowJudge} — не переносим (не мешает: играет выбранный) |`);
  if (o.verified) out.push(`| Проверка после записи | в проде играет тот же файл, что в staging: **${o.verified.ok} из ${o.verified.total}** |`);
  out.push("");
  if (plan.missing.length) {
    const by = new Map<string, number>();
    for (const m of plan.missing) by.set(`${m.kind} · ${m.why}`, (by.get(`${m.kind} · ${m.why}`) ?? 0) + 1);
    out.push(`**Не готово в staging: ${plan.missing.length} фраз** (в проде они пошли бы живым синтезом):`, "");
    for (const [k, n] of by) out.push(`- ${k}: ${n}`);
    out.push("", `Первые: ${plan.missing.slice(0, 12).map((m) => m.ref).join(", ")}${plan.missing.length > 12 ? "…" : ""}`, "");
  }
  if (!o.apply && !o.error) out.push("Записать в прод: тот же workflow с `apply: true` и тем же выбором (по команде Данила).", "");
  return out.join("\n");
}
