// [П3]: культурные слова во фразах библиотеки на других языках — казахские, корейские (коре мар) и украинские слова, у
// которых в языке фразы нет одного написания: Nauryz / Nowruz, toi / toy, asyandi, hwangap, Hanshik. Распознавание пишет их
// по-своему, хотя прозвучали они верно, — такой дубль не брак, его слушает человек («на слух», lib/voice/check.ts).
// Слова языка самой фразы сюда не входят: казахское «той» в казахской фразе распознаётся как обычное слово.
import type { PhraseLang } from "@/lib/interview/phrases/types";

/** Основы слов (совпадение с начала слова, нижний регистр языка, апостроф убран). */
const LATIN =
  "na[uw]r[yiı]z|n[oe]wruz|n[ae][vw]ruz|na[gğ]a[sş]h?[yiı]|as[iy]?an+[dt]i|h[wv]an+g[ -]?[gk]?ap|han[sş]h?ik|ch?h?imch?i|çimçi|k[uo]ksi|kor[yi]o|" +
  "zhuz|jeti|zheti|[jz]h?[ai][iy]la[uw]|a[sş]h?ar[sş]h?[yiı]l[yiı][kq]|[jz]h?elto[kq]s[ae]n|" +
  "bor[sş]c?h?t?|varen[yi]k|ru[sş]h?n[yiı]k|v[yiı][sş]h?[yiı]vank|sv[yi]atve[cç]h?[iı]r|kol[yi]adk";
const CYRILLIC = "асян?ди|хвангап|ханш?[иі]к|чимчи|кимчи|кукси|кор[ьй]?[оеё]";

const STEMS: Record<PhraseLang, RegExp> = {
  en: new RegExp(`^(?:${LATIN}|toi$|toy$|ata$|mar$)`, "u"),
  tr: new RegExp(`^(?:${LATIN}|toy(?:lar|u|da|$)|cüz|atay[ıi]|mar$)`, "u"),
  uk: new RegExp(`^(?:${CYRILLIC}|жеті|ата$|жуз|нагаш|жайлау|ашаршил|желтокс|наур[иі]з|тої$)`, "u"),
  ru: new RegExp(`^(?:${CYRILLIC}|жет[іи]|ата$|жуз|нагаш|жайляу|ашаршылык|желтоксан|наурыз|тои$|той$)`, "u"),
  kk: new RegExp(`^(?:${CYRILLIC})`, "u"),
  ko: /^(?:나우르즈|나우루즈|아샨디|아싼디|나가쉬|나가시|토이$|주즈|제티|아타$|자일라우)/u,
};

/** Слово фразы — культурное для её языка. */
export const isCultural = (word: string, lang: PhraseLang): boolean => STEMS[lang].test(word.replace(/['’]/gu, ""));
