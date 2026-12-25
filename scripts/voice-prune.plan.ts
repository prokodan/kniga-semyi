// [Р-Ф1] Уборка озвучки staging: что удалить и что оставить (чистые функции, без сети; сеть — scripts/voice-prune.ts).
// Правила Данила: на фразу — один лучший дубль; старые версии и забракованные удалить; фразы без чистого дубля и всё, что выбрано
// вручную, не трогать целиком. Прод не трогаем никогда: assertStaging закрывает его тремя независимыми проверками.
//  - Лучший — тот, что играет продукт (lib/voice/best-take.ts), чистый — тем же правилом, что перенос в прод (passedCheck).
//  - Дубль, на который ссылается строка библиотеки, помечаем «убран» (lib/voice/prune.ts), строку не меняем.
//  - Дубль, на который не ссылается никто (забракованный повтор, прежний раунд, прежний текст), удаляем вместе со строкой.
//  - Озвучка семей (live), слова и пробы голосов в список попасть не могут: берём только kind = library без семьи.
import { createHash } from "node:crypto";
import { playingTake } from "../lib/voice/best-take";
import { passedCheck } from "../lib/voice/check";
import { isPruned, PRUNED } from "../lib/voice/prune";
import { LANG_STYLES } from "../lib/voice/settings";
import type { ClipRow, LibraryRow } from "../lib/voice/store-types";
import { textKey } from "../lib/voice/text";

/** Начало sha256 от имени проекта staging: прод под уборку не попадёт, даже если секреты перепутали. Само имя в код не пишем. */
export const STAGING_REF_SHA = "c698123b5365c830";
/** Совсем свежие дубли без строки не трогаем: строку могли ещё не дописать. */
export const MIN_AGE_MS = 2 * 3600_000;

export type PruneClip = Pick<ClipRow, "hash" | "kind" | "text" | "style" | "status" | "take"> &
  Partial<Pick<ClipRow, "path" | "orig_path" | "public" | "bytes" | "audio_version" | "error" | "family_id" | "created_at" | "check_status" | "check_note" | "judge_native" | "judge_issues">>;

export type Reason = "spare" | "rejected" | "old" | "resume";
export const REASONS: Readonly<Record<Reason, string>> = {
  old: "старая версия (на неё ничего не ссылается)",
  rejected: "забракован проверкой",
  spare: "запасной дубль",
  resume: "остаток прерванной уборки",
};
export type Keep = "chosen" | "noClean" | "notUsable" | "noRow" | "fresh";
export const KEEPS: Readonly<Record<Keep, string>> = {
  chosen: "дубль выбран вручную",
  noClean: "нет чистого дубля",
  notUsable: "лучший дубль не готов к игре (обработка или файл)",
  noRow: "фраза есть в коде, но строки в библиотеке нет",
  fresh: "дубль моложе двух часов",
};

export interface PruneInput {
  rows: readonly LibraryRow[];
  clips: readonly PruneClip[];
  texts: readonly { key: string; ref: string; lang?: string | null }[];
  /** Файлы, которые лежат в хранилище: путь → байты. */
  mp3: ReadonlyMap<string, number>;
  wav: ReadonlyMap<string, number>;
  audioVersion: number;
  now: number;
}

export interface PruneItem {
  hash: string;
  lang: string;
  reason: Reason;
  /** На дубль ссылается строка библиотеки: строку дубля оставляем с меткой «убран». */
  referenced: boolean;
  path: string | null;
  origPath: string | null;
  mp3Bytes: number;
  wavBytes: number;
}

export interface KeptPhrase {
  key: string;
  specKey: string;
  ref: string;
  lang: string;
  hash: string;
  path: string;
}

export interface PrunePlan {
  items: PruneItem[];
  /** Фразы, где уборка оставляет один дубль, и какой. */
  kept: KeptPhrase[];
  /** Фразы, которые не трогаем: почему и какие. */
  untouched: { why: Keep; ref: string; lang: string }[];
  rows: number;
  /** Строк с текстом, которого в коде уже нет (у них тоже остаётся лучший дубль). */
  outdatedRows: number;
  files: { mp3: number; wav: number; mp3Bytes: number; wavBytes: number };
}

export class PruneRefused extends Error {}
/** Сейчас нельзя, потом можно: идёт озвучка или библиотеку только что меняли. */
export class PruneBusy extends PruneRefused {}

const sha = (s: string) => createHash("sha256").update(s).digest("hex");

/** Имя проекта Supabase из адреса; другой адрес (свой домен, http, порт) — null. */
export function projectRef(url: string | null | undefined): string | null {
  return /^https:\/\/([a-z0-9]{20})\.supabase\.co\/?$/.exec((url ?? "").trim())?.[1] ?? null;
}

/** Уборка разрешена только на staging. Любое сомнение — отказ до первого запроса к базе. */
export function assertStaging(e: { target?: string | null; stagingUrl?: string | null; prodUrl?: string | null; stagingKey?: string | null }): void {
  if (e.target !== "staging") throw new PruneRefused("уборка работает только на staging");
  const stg = projectRef(e.stagingUrl);
  const prod = projectRef(e.prodUrl);
  if (!stg) throw new PruneRefused("адрес staging не распознан");
  if (!prod) throw new PruneRefused("адрес прода не распознан: без него нельзя убедиться, что это не прод");
  if (stg === prod) throw new PruneRefused("staging и прод — одна и та же база");
  if (!sha(stg).startsWith(STAGING_REF_SHA)) throw new PruneRefused("это не база staging");
  const ref = keyRef(e.stagingKey);
  if (ref && ref !== stg) throw new PruneRefused("ключ не от staging");
}

/** Имя проекта из строки подключения к базе (напрямую или через пулер); другой вид — null. */
export function dbRef(url: string | null | undefined): string | null {
  let u: URL;
  try {
    u = new URL((url ?? "").trim());
  } catch {
    return null;
  }
  if (!/^postgres(ql)?:$/.test(u.protocol)) return null;
  const direct = /^db\.([a-z0-9]{20})\.supabase\.co$/.exec(u.hostname)?.[1];
  const pooled = /\.pooler\.supabase\.com$/.test(u.hostname) ? /^[a-z_]+\.([a-z0-9]{20})$/.exec(decodeURIComponent(u.username))?.[1] : undefined;
  return direct ?? pooled ?? null;
}

/** Прямое подключение (ключи семей) — тоже к staging. */
export function assertStagingDb(url: string | null | undefined): void {
  const ref = dbRef(url);
  if (!ref || !sha(ref).startsWith(STAGING_REF_SHA)) throw new PruneRefused("подключение к базе — не staging");
}

/** Проект, для которого выпущен ключ (у ключей-JWT он внутри); ключ нового вида — null, не проверить. */
export function keyRef(key: string | null | undefined): string | null {
  const part = (key ?? "").split(".")[1];
  if (!part) return null;
  try {
    const ref = (JSON.parse(Buffer.from(part, "base64url").toString("utf8")) as { ref?: unknown }).ref;
    return typeof ref === "string" ? ref : null;
  } catch {
    return null;
  }
}

/** Язык по стилю дубля: у языков со своим голосом стиль на их языке, прочее — русская библиотека. */
const langOfStyle = (style: string): string => Object.entries(LANG_STYLES).find(([, s]) => s === style)?.[0] ?? "ru";
const langOfRef = (ref: string | null | undefined): string | null => {
  const l = /^([a-z]{2}):/.exec(ref ?? "")?.[1];
  return l && Object.hasOwn(LANG_STYLES, l) ? l : null;
};

export function planPrune(input: PruneInput): PrunePlan {
  const known = new Map(input.texts.map((t) => [t.key, t]));
  const lib = input.clips.filter((c) => c.kind === "library" && !c.family_id);
  const byHash = new Map(lib.map((c) => [c.hash, c]));
  const plan: PrunePlan = { items: [], kept: [], untouched: [], rows: input.rows.length, outdatedRows: 0, files: { mp3: 0, wav: 0, mp3Bytes: 0, wavBytes: 0 } };
  const usable = (c: PruneClip | undefined) => Boolean(c && c.status === "ready" && c.path && c.public && (c.audio_version ?? 0) >= input.audioVersion && input.mp3.has(c.path));

  const info = input.rows.map((row) => {
    const t = known.get(row.text_key);
    const takes = row.takes.map((h) => byHash.get(h));
    const lang = t ? (t.lang ?? "ru") : (langOfRef(row.ref) ?? langOfStyle(takes.find(Boolean)?.style ?? ""));
    const ref = t?.ref ?? row.ref ?? row.text_key.slice(0, 8);
    const best = playingTake(row, byHash);
    const clip = best ? byHash.get(best) : undefined;
    const why: Keep | null =
      row.chosen !== null && row.chosen !== undefined ? "chosen" : !takes.some((c) => c?.status === "ready" && passedCheck(lang, c)) ? "noClean" : !usable(clip) || !passedCheck(lang, clip) ? "notUsable" : null;
    return { row, lang, ref, best, clip, why };
  });
  // «не трогать» действует на фразу целиком: на строки того же имени и на все её дубли без строки. Обратно — нет: у строки прежнего
  // текста чистого дубля может не быть, но сама фраза (нынешний текст) чистый дубль имеет — её лишние дубли убираем, а ту строку нет
  const guardedRef = new Map(info.filter((r) => r.why && (r.why === "chosen" || known.has(r.row.text_key))).map((r) => [r.ref, r.why!]));
  const guardedText = new Set<string>();
  const referenced = new Set(input.rows.flatMap((r) => r.takes));
  const rowTexts = new Set(input.rows.map((r) => r.text_key));
  const safe = new Set<string>();

  const add = (c: PruneClip, lang: string, reason: Reason) =>
    plan.items.push({
      hash: c.hash,
      lang,
      reason,
      referenced: referenced.has(c.hash),
      path: c.path ?? null,
      origPath: c.orig_path ?? null,
      mp3Bytes: c.path ? (input.mp3.get(c.path) ?? 0) : 0,
      wavBytes: c.orig_path ? (input.wav.get(c.orig_path) ?? 0) : 0,
    });
  const leftover = (c: PruneClip) => isPruned(c) && Boolean(c.path || c.orig_path);

  for (const r of info) {
    if (!known.has(r.row.text_key)) plan.outdatedRows++;
    const why = r.why ?? guardedRef.get(r.ref) ?? null;
    if (why) {
      plan.untouched.push({ why, ref: r.ref, lang: r.lang });
      guardedText.add(r.row.text_key);
      for (const h of r.row.takes) {
        safe.add(h);
        const c = byHash.get(h);
        if (c) guardedText.add(textKey(c.text));
      }
    } else {
      safe.add(r.best!);
      plan.kept.push({ key: r.row.text_key, specKey: r.row.spec_key, ref: r.ref, lang: r.lang, hash: r.best!, path: r.clip!.path! });
    }
  }
  const seen = new Set<string>();
  for (const r of info) {
    if (guardedText.has(r.row.text_key)) continue;
    for (const h of r.row.takes) {
      const c = byHash.get(h);
      if (!c || safe.has(h) || seen.has(h)) continue;
      seen.add(h);
      if (c.status === "ready") add(c, r.lang, c.check_status === "fail" ? "rejected" : "spare");
      else if (leftover(c)) add(c, r.lang, "resume");
    }
  }
  const waiting = new Set<string>();
  for (const c of lib) {
    if (referenced.has(c.hash)) continue;
    const key = textKey(c.text);
    if (guardedText.has(key)) continue;
    const t = known.get(key);
    const lang = t ? (t.lang ?? "ru") : langOfStyle(c.style);
    const why: Keep | null = t && !rowTexts.has(key) ? "noRow" : c.status === "pending" || !(input.now - Date.parse(c.created_at ?? "") > MIN_AGE_MS) ? "fresh" : null;
    if (why) {
      if (!waiting.has(key)) plan.untouched.push({ why, ref: t?.ref ?? key.slice(0, 8), lang });
      waiting.add(key);
    } else if (isPruned(c)) add(c, lang, "resume");
    else add(c, lang, c.check_status === "fail" ? "rejected" : "old");
  }

  for (const [store, n, bytes] of [[input.mp3, "mp3", "mp3Bytes"], [input.wav, "wav", "wavBytes"]] as const) {
    plan.files[n] = store.size;
    for (const b of store.values()) plan.files[bytes] += b;
  }
  verifyPlan(plan, input);
  return plan;
}

/** Как библиотека выглядит после уборки: убранные — с меткой, удалённых нет. */
export function clipsAfter(plan: PrunePlan, clips: readonly PruneClip[]): Map<string, PruneClip> {
  const gone = new Map(plan.items.map((i) => [i.hash, i]));
  const out = new Map<string, PruneClip>();
  for (const c of clips) {
    const it = gone.get(c.hash);
    if (!it) out.set(c.hash, c);
    else if (it.referenced) out.set(c.hash, { ...c, status: "failed", error: PRUNED, path: null, orig_path: null, bytes: null });
  }
  return out;
}

const CLIP_FILE = /^clips\/[0-9a-f]{2}\/([0-9a-f]+)\.mp3$/;
const ORIG_FILE = /^orig\/[0-9a-f]{2}\/([0-9a-f]+)\.wav$/;

/** Последняя проверка списка, независимая от того, как он собран. Любое нарушение — отказ, ничего не удаляется. */
export function verifyPlan(plan: PrunePlan, input: PruneInput): void {
  const clips = new Map(input.clips.map((c) => [c.hash, c]));
  const gone = new Set(plan.items.map((i) => i.hash));
  const files = new Set(plan.items.flatMap((i) => [i.path, i.origPath].filter((x): x is string => Boolean(x))));
  const stop = (why: string): never => {
    throw new PruneRefused(why);
  };
  if (gone.size !== plan.items.length) stop("дубль попал в список дважды");
  for (const i of plan.items) {
    const c = clips.get(i.hash);
    if (!c || c.kind !== "library" || c.family_id) stop("в списке не библиотека фраз");
    if (i.path && CLIP_FILE.exec(i.path)?.[1] !== i.hash) stop("чужой путь файла MP3");
    if (i.origPath && ORIG_FILE.exec(i.origPath)?.[1] !== i.hash) stop("чужой путь файла WAV");
  }
  for (const c of input.clips) if (!gone.has(c.hash) && ((c.path && files.has(c.path)) || (c.orig_path && files.has(c.orig_path)))) stop("файл из списка нужен другому дублю");
  const after = clipsAfter(plan, input.clips);
  for (const r of input.rows) {
    const was = playingTake(r, clips);
    const now = playingTake(r, after);
    if (was !== now) stop(`фраза ${r.ref ?? r.text_key.slice(0, 8)}: сменился бы играющий дубль`);
    if (r.chosen !== null && r.chosen !== undefined && r.takes.some((h) => gone.has(h))) stop("в списке дубль фразы с ручным выбором");
    const touched = r.takes.some((h) => gone.has(h));
    if (!touched) continue;
    const c = now ? after.get(now) : undefined;
    if (c?.status !== "ready" || !c.path || !input.mp3.has(c.path) || c.check_status === "fail") stop(`фраза ${r.ref ?? r.text_key.slice(0, 8)} осталась бы без чистого дубля`);
  }
}

const MB = 1024 * 1024;
export const mb = (b: number) => (b / MB).toFixed(1).replace(".", ",");

const fold = <K extends string>(items: readonly PruneItem[], by: (i: PruneItem) => K) => {
  const out = new Map<K, { clips: number; files: number; mp3: number; wav: number }>();
  for (const i of items) {
    const g = out.get(by(i)) ?? { clips: 0, files: 0, mp3: 0, wav: 0 };
    g.clips++;
    g.files += (i.mp3Bytes ? 1 : 0) + (i.wavBytes ? 1 : 0);
    g.mp3 += i.mp3Bytes;
    g.wav += i.wavBytes;
    out.set(by(i), g);
  }
  return out;
};

/** Отчёт: только числа и имена фраз. */
export function pruneMd(plan: PrunePlan, applied: boolean): string {
  const mp3 = plan.items.reduce((s, i) => s + i.mp3Bytes, 0);
  const wav = plan.items.reduce((s, i) => s + i.wavBytes, 0);
  const files = plan.items.reduce((s, i) => s + (i.mp3Bytes ? 1 : 0) + (i.wavBytes ? 1 : 0), 0);
  const all = plan.files.mp3Bytes + plan.files.wavBytes;
  const table = (head: string, rows: [string, { clips: number; files: number; mp3: number; wav: number }][]) => [
    `| ${head} | Дублей | Файлов | MP3, МБ | WAV, МБ | Всего, МБ |`,
    "|---|---:|---:|---:|---:|---:|",
    ...rows.map(([n, g]) => `| ${n} | ${g.clips} | ${g.files} | ${mb(g.mp3)} | ${mb(g.wav)} | ${mb(g.mp3 + g.wav)} |`),
  ];
  const langs = [...new Set([...plan.items.map((i) => i.lang), ...plan.kept.map((k) => k.lang)])].sort();
  const byLang = fold(plan.items, (i) => i.lang);
  const byReason = fold(plan.items, (i) => i.reason);
  const zero = { clips: 0, files: 0, mp3: 0, wav: 0 };
  const why = new Map<Keep, string[]>();
  for (const u of plan.untouched) why.set(u.why, [...(why.get(u.why) ?? []), u.ref]);
  return [
    `## Уборка озвучки staging: ${applied ? "сделано" : "сухой прогон, ничего не удалено"}`,
    "",
    `- **${applied ? "Ушло" : "Уйдёт"}:** ${files} файлов, ${mb(mp3 + wav)} МБ (дублей ${plan.items.length})`,
    `- **Останется в голосе:** ${plan.files.mp3 + plan.files.wav - files} файлов, ${mb(all - mp3 - wav)} МБ из ${mb(all)} МБ`,
    `- **Фраз с одним лучшим дублем:** ${plan.kept.length} из ${plan.rows} строк библиотеки (со старым текстом: ${plan.outdatedRows})`,
    "",
    ...table("Язык", langs.map((l) => [l, byLang.get(l) ?? zero])),
    "",
    ...table("Почему", (Object.keys(REASONS) as Reason[]).filter((r) => byReason.has(r)).map((r) => [REASONS[r], byReason.get(r)!])),
    "",
    `**Не трогаем: ${plan.untouched.length}**`,
    "",
    ...[...why].map(([w, refs]) => `- ${KEEPS[w]}: ${refs.length} (${refs.slice(0, 20).join(", ")}${refs.length > 20 ? ", …" : ""})`),
    "",
  ].join("\n");
}
