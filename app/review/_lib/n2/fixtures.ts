// Л2e (#1306): ЗАГЛУШКИ. Сборка двумя путями есть в Л2b-1 (lib/book/assemble/two-path.ts → assembleTwoPaths: вымышленный
// персонаж eval или демо-семья is_demo, живая семья — ошибка до ИИ), но ей нужен источник главы со словами рассказчика на
// языке — персонажей eval на ko / en / uk приносит Л2b-2 (#1305). До них — демо-глава ниже; подключение — #1313.
// «Живой диалог» — до Л2a (#1279, #1314): реплики из каталога фраз движка. Только вымышленные персонажи — живых семей здесь
// нет и не будет. Формат возврата этих функций — контракт экрана (менять вместе с UI).
import type { ReviewTaskLang } from "@/lib/types";
import type { AssemblePath } from "./core";
import { phraseCards } from "../v2/materials";

export interface FictionPersona {
  id: string;
  /** Подпись в админке — вымышленный персонаж */
  label: string;
}

export const FICTION_PERSONAS: readonly FictionPersona[] = [{ id: "fic-ushtobe-1941", label: "Вымышленная рассказчица, 1941 г. р., Уштобе" }];
export const isFictionPersona = (id: string) => FICTION_PERSONAS.some((p) => p.id === id);

export interface TwoWays {
  persona: string;
  lang: ReviewTaskLang;
  title: string;
  chapters: Record<AssemblePath, string>;
  /** true — демо-заглушка (до персонажей eval Л2b-2), а не настоящая сборка */
  stub: boolean;
}

// Глава «Детство» вымышленной рассказчицы. story — как сказала бы она сама на своём языке; via_ru — гладкий перевод с
// русского черновика (типичные потери: канцелярит, «в городе …», «в зимний период»).
const CHILDHOOD: Partial<Record<ReviewTaskLang, { title: string } & Record<AssemblePath, string>>> = {
  kk: {
    title: "Балалық шақ",
    story:
      "Мен 1941 жылы Ұштөбеде тудым. Әкем күріш алқабында істеді, анам бәрімізге киімді өзі тігетін. Есімде, қыста үшеуміз бір пештің үстінде ұйықтайтынбыз, анам бізге корейше ән айтатын. Сөзін ол кезде түсінбедім, бірақ әуенін әлі күнге дейін ұмытқан жоқпын. 1958 жылы Алматыға көштік, мен техникумға түстім.",
    via_ru:
      "Мен 1941 жылы Ұштөбе қаласында дүниеге келдім. Әкем күріш егістігінде жұмыс істеді, ал анам барлық киімімізді өз қолымен тікті. Қыс мезгілінде біз үшеуміз бір пеште ұйықтадық және анам бізге корей тілінде ән айтып беретін. Ол кезде мен сөздерін түсінбедім, алайда әуені әлі де есімде. 1958 жылы біз Алматы қаласына көшіп бардық және мен техникумға оқуға түстім.",
  },
  ko: {
    title: "어린 시절",
    story:
      "나는 1941년에 우슈토베에서 태어났다. 아버지는 논에서 일했고, 어머니는 우리 옷을 다 손수 지으셨다. 겨울이면 셋이서 한 페치카 위에서 잤는데, 어머니가 우리말로 노래를 불러 주셨다. 그때는 가사를 몰랐지만, 그 가락은 지금도 귀에 남아 있다. 1958년에 알마아타로 이사했고, 나는 기술학교에 들어갔다.",
    via_ru:
      "저는 1941년 우슈토베 시에서 출생하였습니다. 아버지께서는 벼농사 밭에서 근무하셨고, 어머니께서는 저희의 모든 의복을 직접 바느질하셨습니다. 겨울철에 저희 세 명은 하나의 난로 위에서 취침하였으며, 어머니께서는 저희에게 한국어로 노래를 불러주셨습니다. 그 당시 저는 가사를 이해하지 못하였으나, 멜로디는 현재까지 기억하고 있습니다. 1958년 저희는 알마아타로 이주하였고 저는 기술전문학교에 입학하였습니다.",
  },
  en: {
    title: "Childhood",
    story:
      "I was born in 1941, in Ushtobe. Father worked in the rice fields, and Mother sewed everything we wore herself. In winter the three of us slept up on the one stove, and Mother would sing to us in Korean. I didn't understand the words back then, but I still remember the tune. In 1958 we moved to Alma-Ata, and I went off to technical college.",
    via_ru:
      "I was born in 1941 in the town of Ushtobe. My father worked in a rice field, and my mother sewed all of our clothing with her own hands. In the winter period the three of us slept on one stove, and mother sang songs to us in the Korean language. At that time I did not understand the words, however the melody I remember until now. In 1958 we relocated to Alma-Ata and I entered a technical college.",
  },
  uk: {
    title: "Дитинство",
    story:
      "Я народилася в 1941-му, в Уштобе. Батько працював на рисовому полі, а мама все нам шила сама. Взимку ми втрьох спали на одній печі, і мама співала нам по-корейськи. Слів я тоді не розуміла, а мелодію пам'ятаю й досі. У 1958-му ми переїхали до Алма-Ати, і я пішла в технікум.",
    via_ru:
      "Я народилася в 1941 році в місті Уштобе. Батько працював на рисовому полі, а мати шила весь наш одяг своїми руками. У зимовий період ми втрьох спали на одній печі, і мати співала нам пісні корейською мовою. У той час я не розуміла слів, проте мелодію пам'ятаю до теперішнього часу. У 1958 році ми переїхали до міста Алма-Ата, і я вступила до технікуму.",
  },
};

/** Языки, где есть что сравнивать: у ru «через русский» = «на языке рассказа». */
export const COMPARE_LANGS: readonly ReviewTaskLang[] = ["kk", "ko", "en", "uk"];

/**
 * ЗАГЛУШКА (#1313): глава вымышленного персонажа «двумя путями». null — нечего сравнивать (ru, нет персонажа).
 * С персонажами Л2b-2 — assembleTwoPaths Л2b-1 (вымышленный персонаж или демо is_demo; живые семьи — никогда).
 */
export function assembleTwoWays(persona: string, lang: ReviewTaskLang): TwoWays | null {
  if (!isFictionPersona(persona)) return null;
  const c = CHILDHOOD[lang];
  if (!c) return null;
  return { persona, lang, title: c.title, chapters: { story: c.story, via_ru: c.via_ru }, stub: true };
}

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
 * ЗАГЛУШКА Л2a: смоделированное интервью вымышленного персонажа — реплики ведущего из каталога фраз движка на языке
 * (вопросы, мостики, уточнения). После Л2a — симуляция интервью с мостиками и уточнениями модели на языке рассказа.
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
