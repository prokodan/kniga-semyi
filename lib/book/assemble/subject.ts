// Чат Q1 (#1084, флаг assembler_q1): о ком история — субъект. Раздел книги выбирается по субъекту: рассказ о работе
// отца — в «Корни» (пункт «Папа»), а не в «Работу и дело» рассказчика. Чистые функции, без ИИ: правило по словам родства
// в начале фраз и по «я» рассказчика.
//
// Субъект «родственник» — только когда это видно без сомнений: фраз, где действует родственник (слово родства среди
// первых слов фразы, или «он / она» сразу после такой фразы), не меньше половины, а фраз с «я» втрое меньше. Иначе —
// «рассказчик или неясно», и раздел не меняется (лучше оставить на месте, чем унести чужое).
import { SPINE } from "@/content/questions/spine";
import { splitSentences, tokens } from "./metrics";

export type KinRole = "father" | "mother" | "grand" | "sibling" | "spouse" | "child";

/** Пункт костяка, куда идёт рассказ о родственнике этой роли (раздел — у пункта: R* — «Корни», L* — «Любовь и семья»). */
export const KIN_ITEM: Record<KinRole, string> = { father: "R4", mother: "R3", grand: "R5", sibling: "R2", spouse: "L1", child: "L2" };

/**
 * Пункты костяка о САМОМ рассказчике: его школа, путь, мечта, армия, профессия, первый день, гордость, трудный случай.
 * Учитель, друзья, коллега (Y3, Y4, W5) — о других людях по самому вопросу, их не трогаем.
 */
export const SELF_ITEMS: ReadonlySet<string> = new Set(["Y1", "Y2", "Y5", "Y6", "W1", "W2", "W3", "W4"]);

// формы после fold (metrics.ts): ә → а, ө → о, ү → у, ё → е
const EXACT: Record<string, KinRole> = {};
const put = (role: KinRole, words: string) => words.split(" ").forEach((w) => (EXACT[w] = role));
put("father", "отец отца отцу отцом отце папа папы папе папу папой папка батя бати батю коке аке аппади абоджи тато батько");
put("mother", "мама мамы маме маму мамой мамка мать матери матерью апа апам ана омани оммони ненька");
put("grand", "дед деда деду дедом деде дедушка дедушки дедушке дедушку дедушкой бабушка бабушки бабушке бабушку бабушкой бабка бабки бабуля бабуся ата аже хальмони харабади харабоджи");
put("sibling", "брат брата брату братом братья братьев сестра сестры сестре сестру сестрой");
put("spouse", "муж мужа мужу мужем супруг супруга супругу супругой жена жены жене жену женой");
put("child", "сын сына сыну сыном сыновья дочь дочери дочерью дочка дочки дочке дочку");

/** Слова, которые стоят перед словом родства и не меняют субъект: «А отец мой…», «Мой папа…», «Ну, мама…». */
const LEAD = new Set(["а", "и", "ну", "вот", "мой", "моя", "мои", "наш", "наша", "наши", "у", "меня", "тоже", "еще", "потом", "покойный", "покойная"]);
const PRONOUN = new Set(["он", "она"]);

export function kinRoleOf(word: string): KinRole | null {
  return EXACT[word] ?? null;
}

/** Роль родственника, который действует во фразе (слово родства среди первых слов), или null. */
function sentenceKin(toks: readonly string[]): KinRole | null {
  for (let i = 0, seen = 0; i < toks.length && seen < 3; i++) {
    const role = kinRoleOf(toks[i]!);
    if (role) return role;
    if (!LEAD.has(toks[i]!)) seen += 1;
  }
  return null;
}

export interface Subject {
  /** kin — история о родственнике; self — о рассказчике или неясно (раздел не меняем) */
  kind: "kin" | "self";
  role?: KinRole;
  /** Пункт костяка, куда идёт история о родственнике */
  item?: string;
}

/**
 * О ком текст. `minKin` — сколько фраз о родственнике нужно (у целой истории — 2, у куска — 1). Фраза с «я» — фраза
 * рассказчика («Я ему обед носила» — уже про неё).
 */
export function subjectOf(text: string, minKin = 2): Subject {
  const sentences = splitSentences(text);
  let kin = 0;
  let self = 0;
  let last: KinRole | null = null;
  const roles = new Map<KinRole, number>();
  for (const s of sentences) {
    const toks = tokens(s);
    const mine = toks.includes("я");
    const role: KinRole | null = sentenceKin(toks) ?? (last && !mine && PRONOUN.has(toks[0] ?? "") ? last : null);
    if (mine) self += 1;
    if (role && !mine) {
      kin += 1;
      roles.set(role, (roles.get(role) ?? 0) + 1);
    }
    last = role && !mine ? role : null;
  }
  if (!sentences.length || kin < minKin || kin * 2 < sentences.length || self * 3 > kin) return { kind: "self" };
  const role = [...roles].sort((a, b) => b[1] - a[1])[0]![0];
  return { kind: "kin", role, item: KIN_ITEM[role] };
}

/** Раздел пункта костяка. */
export const blockOfItem = (item: string) => SPINE.find((i) => i.id === item)?.block ?? null;
