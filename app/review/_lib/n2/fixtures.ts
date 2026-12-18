// Л2e (#1306) → Л4d (17.12): каталожные материалы Н2. Сборка двумя путями — настоящая (lib/review/n2/two-ways.ts: персонажи eval и
// демо is_demo, assembleTwoPaths Л2b-1), «Живой диалог» на kk / ko / en / uk — симуляция интервью Л2a (lib/review/n2/dialog-sim.ts).
// Здесь остались: языки сравнения, диалог по каталогу фраз — для ru (персонажей eval на ru нет, Л2a — для языка ≠ ru) и подсказки
// «Нас понимают?». Только каталог движка — живых семей здесь нет и не будет. Формат возврата — контракт экрана.
import type { ReviewTaskLang } from "@/lib/types";
import { phraseCards } from "../v2/materials";

/** Языки, где есть что сравнивать: у ru «через русский» = «на языке рассказа». */
export const COMPARE_LANGS: readonly ReviewTaskLang[] = ["kk", "ko", "en", "uk", "tr"]; // ТР4 (#1549): и tr

export interface DialogTurn {
  ref: string;
  /** Вид реплики ведущего: question, bridge, reask, gentle, ack */
  group: string;
  /** Реплика ведущего на языке задания */
  text: string;
  /** Русский исходник (для админки) */
  ru: string;
}

/** Порядок реплик смоделированного интервью: приветствие → вопрос → «спасибо» → уточнение → вопрос → «можно не отвечать» → … */
const SCRIPT = ["bridge", "question", "ack", "reask", "question", "gentle", "ack", "reask", "question", "bridge"] as const;

/**
 * «Живой диалог» по каталогу фраз движка (вопросы, мостики, уточнения) — для ru: на kk / ko / en / uk — симуляция Л2a
 * (lib/review/n2/dialog-sim.ts).
 */
export function dialogScript(lang: ReviewTaskLang, seed = 0): DialogTurn[] {
  const cards = phraseCards(lang);
  const used = new Set<string>();
  const out: DialogTurn[] = [];
  const at = new Map<string, number>();
  for (const g of SCRIPT) {
    const pool = cards.filter((c) => c.group === g && !used.has(c.ref));
    if (!pool.length) continue;
    const k = (at.get(g) ?? 0) + seed;
    const c = pool[k % pool.length]!;
    at.set(g, (at.get(g) ?? 0) + 1);
    used.add(c.ref);
    out.push({ ref: c.ref, group: g, text: c.text, ru: c.source || c.text });
  }
  return out;
}

/** «Нас понимают?»: 5 коротких подсказок — уточняющие вопросы интервью на языке носителя (годы, места, имена). */
export function asrPrompts(lang: ReviewTaskLang, n = 5): DialogTurn[] {
  const cards = phraseCards(lang);
  const pick = [...cards.filter((c) => c.group === "reask"), ...cards.filter((c) => c.group === "question")];
  return pick.slice(0, n).map((c) => ({ ref: c.ref, group: c.group, text: c.text, ru: c.source || c.text }));
}
