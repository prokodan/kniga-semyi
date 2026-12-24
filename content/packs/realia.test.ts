// А5 (Данил 24.12: «нигде нет чужих праздников, еды и истории»): приметы каждой культуры — праздники, кухня, история — есть
// только в вопросах её слоя. Проверяем все вопросы всех наборов на шести языках, фразы движка и блок «Рецепт семьи».
import { describe, expect, it } from "vitest";
import { RECIPE_CLARIFY, RECIPE_PHRASES, RECIPE_QUESTIONS } from "@/content/questions/recipe";
import { PHRASE_LANGS, fixedTexts } from "@/lib/interview/phrases";
import { GENERAL_QUESTIONS, GENERAL_QUESTIONS_V2 } from "./general/questions";
import { CULTURE_PACKS, applyPacks } from "./index";
import type { PackLang, PackQuestion } from "./types";

const LANGS: readonly PackLang[] = ["ru", "ko", "kk", "en", "uk", "tr"];

/** Приметы культуры в написании шести языков. \b с кириллицей не работает — границы слова там, где они нужны, заданы явно. */
const REALIA: Readonly<Record<string, RegExp>> = {
  koryo: /кор[её](?=[\s-]|йск|ец|ян)|корей|корьо|고려|한국|koryo|korean|(?<!\p{L})kore(?!\p{L})|чимч|김치|chimchi|çimçi|кукс|국수|kuksi|ас[яь]нд|асянді|돌잔치|asyandi|хвангаб|환갑|hwangap|hvangap|ханщ|한식|hanshik|hanşik|чусок|추석|chuseok|1937/iu,
  kz: /наурыз|науриз|nauryz|나우르즈|nevruz|жет[иі] ата|jeti ata|제티|нағашы|нагаши|nagashy|nağaşı|나가시|жайлау|jailau|jaylau|자일라우|жуз|zhuz|주즈|cüzden|ашарш|asharsh|aşarş|아샤르|желто[кқ]сан|zheltoqsan|jeltoksan|젤톡산|(?<!\p{L})(?:той|toi|тої|тої?й|토이)(?!\p{L})|toyunuz|toyları/iu,
  ua: /укра[иії]н|ukrain|ukrayna|우크라|голодомор|holodomor|홀로도모르|борщ|borscht|(?<!\p{L})borş|보르시|вареник|varenyky|vareniki|바레니키|святвеч|svyatveç|스뱌트|рождеств|р[іи]здв|christmas|noel|성탄|колядк|carol|kolyadka|콜랴드키|рушник|rushnyk|ruşnık|вишиванк|вышиванк|vyshyvanka|vışıvanka/iu,
  tr: /турец|турция|туреччин|түрік|түркия|turkish|türkiye|(?<!\p{L})türk|튀르키예|터키|рамазан|ramazan|ramadan|라마잔|курбан|құрбан|kurban|쿠르반|байрам|바이람|х[ыи]дыр|хидир|hıdrellez|흐드렐|(?<!\p{L})хн[ыи](?!\p{L})|қына|kına|henna|헤나|сарм[ау](?!\p{L})|sarma|사르마|манты(?!\p{L})|манти(?!\p{L})|mantı|만트|б[её]рек|бьорек|бөрек|börek|뵈레크/iu,
};

/** История и праздники, которых нет ни в одном слое: в вопросах их быть не должно ни у кого (советская «рамка», чужие веры). */
const NOBODY = /совет|ссср|срср|кеңес|soviet|sovyet|소련|пионер|піонер|комсомол|колхоз|kolkhoz|перестрой|перебудов|масленица|масниц|паск?ха|великдень|easter|paskalya|부활절|thanksgiving|추수감사|новый год|жаңа жыл|yılbaşı/iu;

/** Вопросы слоя: добавленные и переписанные — их тексты вносит слой, а не костяк. */
function ownOf(pack: string, base: readonly PackQuestion[]): PackQuestion[] {
  const before = new Map(base.map((q) => [q.id, q]));
  return applyPacks(base, [CULTURE_PACKS[pack]!]).filter((q) => before.get(q.id)?.text.ru !== q.text.ru);
}

const BANKS = [
  ["v1", GENERAL_QUESTIONS],
  ["v2", GENERAL_QUESTIONS_V2],
] as const;

describe("чужих праздников, еды и истории в вопросах нет", () => {
  it("у каждого слоя реестра есть список примет — новый слой без него не пройдёт", () => {
    expect(Object.keys(REALIA).sort()).toEqual(Object.keys(CULTURE_PACKS).sort());
  });

  for (const lang of LANGS) {
    it(`костяк по-${lang}: ни одной приметы ни одной культуры`, () => {
      for (const [name, bank] of BANKS)
        for (const q of bank) {
          const text = q.text[lang] ?? "";
          for (const [pack, re] of Object.entries(REALIA)) expect(text, `${name} ${q.id} · ${pack}`).not.toMatch(re);
          expect(text, `${name} ${q.id}`).not.toMatch(NOBODY);
        }
    });

    for (const pack of Object.keys(CULTURE_PACKS)) {
      it(`слой ${pack} по-${lang}: тексты есть, чужих примет нет, свои — узнаются`, () => {
        for (const [name, bank] of BANKS) {
          const own = ownOf(pack, bank);
          expect(own.length).toBeGreaterThan(0);
          for (const q of own) {
            const text = q.text[lang];
            expect(text?.trim(), `${name} ${q.id}: нет текста`).toBeTruthy();
            for (const [other, re] of Object.entries(REALIA)) if (other !== pack) expect(text, `${name} ${q.id} · ${other}`).not.toMatch(re);
            expect(text, `${name} ${q.id}`).not.toMatch(NOBODY);
          }
          // список примет работает на этом языке: иначе проверка выше ничего не значит
          expect(own.some((q) => REALIA[pack]!.test(q.text[lang]!)), `${pack} · ${lang}: приметы не узнаны`).toBe(true);
        }
      });
    }
  }

  it("язык рассказа традиции не меняет: у каждого набора состав вопросов один на всех языках", () => {
    for (const pack of Object.keys(CULTURE_PACKS))
      for (const q of applyPacks(GENERAL_QUESTIONS_V2, [CULTURE_PACKS[pack]!])) for (const lang of LANGS) expect(q.text[lang]?.trim(), `${pack} · ${q.id} · ${lang}`).toBeTruthy();
  });

  it("фразы движка и блок «Рецепт семьи» — без примет на всех языках", () => {
    const lines: [string, string][] = PHRASE_LANGS.flatMap((l) => fixedTexts(l).map((t): [string, string] => [`${l} ${t.def.id}`, t.text]));
    for (const [id, q] of Object.entries(RECIPE_QUESTIONS)) for (const l of LANGS) lines.push([`${l} recipe-${id}`, q.text[l] ?? ""]);
    for (const [id, line] of [...Object.entries(RECIPE_PHRASES), ...Object.entries(RECIPE_CLARIFY)]) for (const l of LANGS) lines.push([`${l} recipe:${id}`, line[l] ?? ""]);
    expect(lines.length).toBeGreaterThan(400);
    for (const [id, text] of lines) {
      for (const [pack, re] of Object.entries(REALIA)) expect(text, `${id} · ${pack}`).not.toMatch(re);
      expect(text, id).not.toMatch(NOBODY);
    }
  });
});
