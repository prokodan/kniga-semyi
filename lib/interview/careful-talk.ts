// [Ф2] Хочет ли человек продолжать: «не хочу об этом», «хватит, устала», «не помню», «не знаю, стоит ли», «нет», «да», горе — на
// шести языках, без ИИ. Решение Данила 25.12: «не уверены, что человек хочет продолжать, — не расспрашиваем, предлагаем
// другую тему». Слова — careful-words.ts, что делает движок — engine.ts (флаг careful_talk).
//
// Как решаем. В ответе закрываем сами обороты («не помню»), то, к чему они относятся («как его звали», «маленькая была»), и
// слова-связки («ну», «я уж»). Осталось пусто — весь ответ и есть сигнал. Осталось много — это рассказ, хотя бы слова в нём и
// встречались: «Года не помню, но дом стоял у реки, и мы…», «отец сказал: хватит». Поэтому чужой отказ и прошлое время не
// мешают рассказу: они оставляют свои слова («мама», «школу»).
import { CAREFUL_WORDS, type CarefulKind, type CarefulLang } from "./careful-words";
import { apos, foldKk, foldKkSource, trLow } from "./lang-fold";

export type { CarefulKind } from "./careful-words";

/** Слов рассказа, при которых ответ — ещё сигнал («Не помню я ту улицу»). Больше — рассказ. */
const LEFT: Record<CarefulKind, number> = { refuse: 1, stop: 1, unsure: 2, forgot: 2, grief: 0, no: 0, yes: 0 };
/** Сначала то, где ошибиться дороже: остановиться, отказ, сомнение; «не знаю, стоит ли» — сомнение, а не «не помню». */
const ORDER: readonly CarefulKind[] = ["stop", "refuse", "unsure", "forgot", "no", "yes"];

interface Rules {
  spans: Record<CarefulKind, RegExp>;
  about: RegExp;
  filler: RegExp;
  but: RegExp;
  said: RegExp;
  detail: RegExp;
  then: RegExp;
  nothing: RegExp;
}

function build(lang: CarefulLang): Rules {
  const w = CAREFUL_WORDS[lang];
  const re = (source: string): RegExp => {
    // пробел в варианте — любые пробелы и запятые между словами: расшифровка ставит их как придётся
    const s = (lang === "kk" ? foldKkSource(source) : source).replace(/ \?/g, "[\\s,.…-]*").replace(/ /g, "[\\s,.…-]+");
    // корейский: основа, а окончание любое — до конца слова; начало — с начала слова или после приставшей частицы
    if (lang === "ko") return new RegExp(`(?<![\\p{L}])(?:${s})\\p{L}*`, "gu");
    return new RegExp(`(?<![\\p{L}'])(?:${s})(?![\\p{L}])`, "gu");
  };
  // корейские слова-связки — только целиком: «나무» (дерево) — не «나»
  const whole = (source: string): RegExp =>
    lang === "ko" ? new RegExp(`(?<![\\p{L}])(?:${source.replace(/ /g, "\\s+")})(?![\\p{L}])`, "gu") : re(source);
  const spans = Object.fromEntries(Object.entries(w.spans).map(([k, s]) => [k, re(s)])) as Record<CarefulKind, RegExp>;
  return { spans, about: re(w.about), filler: whole(w.filler), but: whole(w.but), said: whole(w.said), detail: whole(w.detail), then: whole(w.then), nothing: whole(w.nothing) };
}

let cache: Record<CarefulLang, Rules> | null = null;
const rules = (): Record<CarefulLang, Rules> =>
  (cache ??= Object.fromEntries((Object.keys(CAREFUL_WORDS) as CarefulLang[]).map((l) => [l, build(l)])) as Record<CarefulLang, Rules>);

/** Языки, которыми может быть сказан текст, — по буквам. Смешанную речь (ru + kk, ru + uk) читаем всеми правилами сразу. */
function langsOf(text: string): CarefulLang[] {
  const out: CarefulLang[] = [];
  if (/[а-яёәғқңөұүһіїєґ]/iu.test(text)) out.push("ru", "uk", "kk");
  if (/[가-힣]/u.test(text)) out.push("ko");
  if (/[a-zçğışöü]/iu.test(text)) out.push(...(/[çğışöü]/u.test(text) ? (["tr"] as const) : (["en", "tr"] as const)));
  return out;
}

export interface CarefulSignal {
  kind: CarefulKind;
  /** Кроме сигнала в ответе ничего нет: в книгу он не идёт. `false` — рядом есть слово-другое рассказа, его сохраняем. */
  whole: boolean;
}

const WORD = /[\p{L}\p{N}]+(?:'\p{L}+)*/gu;

interface Reading {
  hits: Set<CarefulKind>;
  left: number;
  story: boolean;
  said: boolean;
  detail: boolean;
  then: boolean;
  nothing: boolean;
}

function read(text: string): Reading {
  const base = apos(text).replace(/İ/g, "i");
  const views: Record<CarefulLang, string> = { ru: base.toLowerCase(), uk: base.toLowerCase(), en: base.toLowerCase(), ko: base, kk: foldKk(base), tr: trLow(text) };
  const masked = new Uint8Array(base.length);
  const hits = new Set<CarefulKind>();
  let story = /[«»"“”„]/u.test(text); // прямая речь — чужие слова
  let [said, detail, then, nothing] = [false, false, false, false];
  const buts: number[] = [];
  const cover = (re: RegExp, view: string): boolean => {
    let any = false;
    for (const m of view.matchAll(re)) {
      if (!m[0].trim()) continue;
      any = true;
      masked.fill(1, m.index, m.index + m[0].length);
    }
    return any;
  };
  for (const lang of langsOf(base)) {
    const r = rules()[lang];
    const view = views[lang];
    for (const kind of Object.keys(r.spans) as CarefulKind[]) if (cover(r.spans[kind], view)) hits.add(kind);
    cover(r.about, view);
    cover(r.filler, view);
    if (view.search(r.said) >= 0) story = said = true;
    detail ||= view.search(r.detail) >= 0;
    then ||= view.search(r.then) >= 0;
    nothing ||= view.search(r.nothing) >= 0;
    for (const m of view.matchAll(r.but)) buts.push(m.index);
    cover(r.but, view);
  }
  let left = 0;
  let afterBut = false;
  for (const m of base.matchAll(WORD)) {
    if (masked.subarray(m.index, m.index + m[0].length).every(Boolean)) continue;
    left += 1;
    if (buts.some((b) => b < m.index)) afterBut = true;
  }
  // «Имени не помню, но он меня учил» — после «но» уже рассказ, хоть и из двух слов
  return { hits, left, story: story || afterBut, said, detail, then, nothing };
}

/**
 * Весь ответ — отказ, просьба остановиться, «не помню», сомнение, голое «нет» или «да». `null` — это рассказ (или ответ, в
 * котором такие слова только встречаются).
 */
export function carefulSignal(text: string): CarefulSignal | null {
  if (!text.trim()) return null;
  const { hits, left, story } = read(text);
  const kind = ORDER.find((k) => hits.has(k) && left <= LEFT[k]);
  if (!kind) return null;
  // чужие слова или «но …»: если что-то осталось — рассказ
  if (story && left > 0) return null;
  return { kind, whole: left === 0 };
}

/** Предложения ответа — по знакам расшифровки. */
const sentences = (text: string): string[] => text.split(/(?<=[.!?…。])\s+/u).map((x) => x.trim()).filter(Boolean);

/**
 * Рассказ, который кончается просьбой остановиться, отказом или «больше не помню»: рассказ принимаем, но не уточняем. Только
 * последнее предложение и только целиком. «Да» и «нет» в конце рассказа ничего не значат.
 */
export function endsCareful(text: string): CarefulKind | null {
  const all = sentences(text);
  if (all.length < 2) return null;
  const last = carefulSignal(all.at(-1)!);
  return last?.whole && last.kind !== "yes" && last.kind !== "no" ? last.kind : null;
}

/** Куски предложения — по знакам, по «но …» и по корейским связкам («…지만», «…는데»): в них человек говорит о себе. */
const clauses = (sentence: string): string[] =>
  sentence
    .split(/[,;:—–]+\s*|\s-\s|(?<=[가-힣](?:지만|는데|은데|인데|니까))\s+|\s+(?=(?:но|зато|але|проте|but|бірақ|ama|fakat)\s)/iu)
    .map((x) => x.trim())
    .filter((x) => /\p{L}/u.test(x));

/**
 * Сомнение: рассказ есть, но рядом свои слова отказа, усталости, «не помню» или горя. Слова сохраняем, уточнений не задаём
 * (задание Данила 25.12: «не уверены, что человек хочет продолжать, — не расспрашиваем, предлагаем другую тему»).
 *
 * Свои — это когда такой оборот занимает целый кусок предложения: «Устала я, ну жили у реки», «Не помню. Дом был синий».
 * Не сомнение: чужие слова («сказал: хватит»), усталость из прошлого («устали мы тогда страшно»), забытая подробность («года
 * не помню, но дом стоял у реки») — человек рассказывает охотно, уточняем как раньше.
 */
export function doubtful(text: string): CarefulKind | null {
  const own = text.replace(/«[^»]*»|"[^"]*"|“[^”]*”|„[^“”]*[“”]/gu, " … ");
  const short = own.trim().split(/\s+/u).length < GRIEF_SHORT_WORDS;
  const found = new Set<CarefulKind>();
  for (const sentence of sentences(own)) {
    const parts = clauses(sentence).map(read);
    const all = parts.every((p) => p.left === 0);
    parts.forEach((p, i) => {
      if (p.said || parts[i - 1]?.said) return;
      if (p.hits.has("refuse") && p.left <= LEFT.refuse) found.add("refuse");
      if (p.hits.has("forgot") && p.nothing && p.left <= 1) found.add("forgot");
      if (p.left > 0) return;
      if (p.hits.has("grief")) found.add("grief");
      if (p.hits.has("stop") && !p.then) found.add("stop");
      // «не помню, как его звали» — подробность; «не помню» внутри длинного рассказа — тоже, если это не отдельное предложение
      if (p.detail || parts[i + 1]?.detail || !(short || all)) return;
      if (p.hits.has("unsure")) found.add("unsure");
      if (p.hits.has("forgot")) found.add("forgot");
    });
  }
  return (["stop", "refuse", "grief", "unsure", "forgot"] as const).find((k) => found.has(k)) ?? null;
}

/** Слова горя сейчас: «сердце болит», «скучаю по нему», «я её потеряла». Смотреть вместе с griefPause и saysDeath. */
export const griefWords = (text: string): boolean => read(text).hits.has("grief");

/** Короткий ответ о смерти или боли: в нём не уточняем подробности. Длиннее — рассказ, его слушаем как обычно. */
export const GRIEF_SHORT_WORDS = 15;

/** Что делает разговор с бережным ответом (флаг careful_talk). */
export interface CarefulTurn {
  /** true — сказанное остаётся в рассказе; false — это не рассказ (отказ, «не помню»), главой не становится. */
  keep: boolean;
  /** true — к вопросу можно вернуться в конце; false — больше не спрашиваем. */
  later: boolean;
  bridge: "refused" | "later" | "skip" | "pause";
  /** Экран предлагает передохнуть. */
  pause: boolean;
}

/**
 * Не уверены, что человек хочет продолжать, — не расспрашиваем, предлагаем другую тему. `null` — обычный ответ.
 * `sad` — в ответе смерть или боль (griefPause, saysDeath): их правила лежат в policy.ts.
 */
export function carefulTurn(text: string, o: { answeringFollowup: boolean; sad: boolean }): CarefulTurn | null {
  const signal = carefulSignal(text);
  const kind = signal?.kind ?? endsCareful(text) ?? doubtful(text);
  const keep = !signal?.whole;
  switch (kind) {
    case "stop":
      return { keep, later: !keep, bridge: "later", pause: true };
    case "refuse":
      return { keep, later: false, bridge: "refused", pause: false };
    case "unsure":
      return { keep, later: !keep, bridge: "skip", pause: false };
    case "forgot":
      return { keep, later: false, bridge: "skip", pause: false };
    case "grief":
      return { keep: true, later: false, bridge: "pause", pause: true };
    case "no":
      // «А братья были?» — «Нет»: это ответ на уточнение, его сохраняем, но дальше не спрашиваем
      return { keep: o.answeringFollowup, later: false, bridge: "skip", pause: false };
    case "yes":
      return o.answeringFollowup ? { keep: true, later: false, bridge: "skip", pause: false } : null;
  }
  const words = text.trim().split(/\s+/u).length;
  return words < GRIEF_SHORT_WORDS && (o.sad || griefWords(text)) ? { keep: true, later: false, bridge: "pause", pause: true } : null;
}

/** «Правильно ли я поняла: Уштобе?» — «Не помню», «Хватит», «Не хочу об этом»: в таком ответе имени нет. */
export function notName(text: string): boolean {
  const s = carefulSignal(text);
  return Boolean(s?.whole && s.kind !== "yes" && s.kind !== "no");
}
