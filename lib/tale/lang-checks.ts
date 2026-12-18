// Л11b (#1439): проверки сказки на языке сказки (kk / en / uk / ko). Русская сказка их не видит — её проверки прежние
// (plan.ts, didactic.ts, address.ts, base.ts): каждый вызов отсюда стоит за `lang !== "ru"`. Чистые функции без server-only:
// их видят сервер (plan.ts → checkPlan / checkText, index.ts), eval (eval/tales.ts, eval/prompt-checks.ts) и тесты.
// Списки писал Claude по образцам промптов tale*.<lang>.md, носителем не вычитаны (#1351) — ложное срабатывание стоит
// одного повтора текста, пропуск — того, что поймал бы промпт.
import { capitalIn, lowerIn } from "@/lib/i18n/case";
import type { BookLang } from "@/lib/types";

export type TaleCheckLang = Exclude<BookLang, "ru">;
const B = "(?<![\\p{L}])";
const E = "(?![\\p{L}])";

// ---------------- трудные темы, названные прямо ----------------

/** Основы трудных тем — те же темы, что TALE_HARD / SCARY по-русски. У корейского — словоформы целиком (죽 — ещё и «каша»). */
const HARD: Record<TaleCheckLang, RegExp> = {
  en: new RegExp(`${B}(?:wars?|wartime|deport\\p{L}*|exile\\p{L}*|famine|starv\\p{L}*|died|dies|dying|death|dead|funeral\\p{L}*|illness|disease|sick(?:ness)?|killed|perish\\p{L}*|shot|execut\\p{L}*|arrest\\p{L}*|prison\\p{L}*|labou?r camp|orphan\\p{L}*|blood\\p{L}*)${E}`, "iu"),
  uk: new RegExp(`${B}(?:війн|депортац|переселен|виселен|голод|помер|помир|смерт|похорон|хвороб|захвор|загину|загинул|заслан|розстріл|арешт|табор|табір|сирот|кров(?:і|ю|ав|отеч)?${E})`, "iu"),
  kk: new RegExp(`${B}(?:соғыс|депортац|жер аудар|көшіріл|аштық|аштан|қайтыс|өлді|өлім|өліп|жерлеу|жерлед|ауырып|науқас|қаза тап|қаза бол|атылд|атып таста|тұтқын|қамал|лагер|жетім|қансыра|қанға\\s+бөк|қан(?:ы)?\\s+(?:ақ|ағ|төг|шық|шығ))`, "iu"), // «қан» — только кровь, а не идиома «қаны жылы» (симпатичный, eval 18.12)
  ko: /(?:전쟁|강제\s*이주|추방|유배|기근|굶주|굶어|죽었|죽은|죽음|죽어|사망|장례|돌아가셨|병에\s*걸|병들|앓|전사|총살|처형|체포|감옥|수용소|고아|피를\s*흘|피투성이)/u,
  // ТР1: турецкий — основы; I/ı и İ/i в регулярке с флагом i не сводятся друг к другу, поэтому обе формы явно
  tr: new RegExp(`${B}(?:sava[şŞ]|s[üÜ]rg[üÜ]n|k[ıI]tl[ıI]k|a[çÇ]l[ıI]k|[öÖ]ld[üÜ]|[öÖ]l[üÜ]m|[öÖ]lm[üÜ][şŞ]|cenaze|hastal[ıI]k|hastaland|vefat|kurşuna|idam|tutukla|hapis|hapse|esir|kamp(?:ta|a|tan)?${E}|yetim|kan(?:lar)?\\s+(?:aktı|döküldü|içinde))`, "iu"),
};

export function hardIn(text: string, lang: TaleCheckLang): string | null {
  return text.match(HARD[lang])?.[0] ?? null;
}

// ---------------- настоящие страны, города, народы ----------------

/**
 * Сверх русского REAL_WORLD (кириллица общая у kk / uk): названия на языке сказки. Корейский — хангылем, английский —
 * латиницей; «Korean» / «고려인» — народ, тоже настоящий мир.
 */
const REAL_EXTRA: Record<TaleCheckLang, RegExp> = {
  en: new RegExp(
    `${B}(?:kazakh\\p{L}*|qazaq\\p{L}*|russia\\p{L}*|ussr|soviet\\p{L}*|korea\\p{L}*|koryo[\\s-]?saram|japan\\p{L}*|chin(?:a|ese)|uzbek\\p{L}*|kyrgyz\\p{L}*|kirghiz\\p{L}*|siberia\\p{L}*|ural\\p{L}*|moscow|almaty|alma[\\s-]?ata|karaganda|tashkent|vladivostok|khabarovsk|sakhalin|far east|ushtobe|ushtobe|kyzylorda|kzyl[\\s-]?orda|ukrain\\p{L}*|german\\p{L}*|europe\\p{L}*|asia\\p{L}*|amur|volga|irtysh|balkhash|aral sea|caspian)${E}`,
    "iu",
  ),
  uk: new RegExp(`${B}(?:казахстан|росі[їяйю]|срср|радянськ|коре[їяю]|корейськ|япон|кита[йюя]|китайськ|узбек|киргиз|сибір|урал|москв|алмат|караганд|ташкент|владивосток|хабаровськ|сахалін|далек\\p{L}+\\s+сход|уштобе|кзил|кизилорд|україн|німеччин|німецьк|російськ|казахськ|європ|азі[їяю]|волг|іртиш|балхаш|каспі)`, "iu"),
  kk: new RegExp(`${B}(?:қазақстан|ресей|кеңес одағ|кеңестік|корея|кәріс|жапон|қытай|өзбек|қырғыз|сібір|орал(?:да|дан|ға)?${E}|мәскеу|алматы|алма-ата|қарағанды|ташкент|владивосток|сахалин|қиыр шығыс|ұштөбе|қызылорда|украин|германия|неміс|орыс|еуропа|азия|еділ|ертіс|балқаш|арал теңіз|каспий)`, "iu"),
  tr: new RegExp(`${B}(?:kazak|rusya|sovyet|kore|japon|[çÇ]in|özbek|k[ıI]rg[ıI]z|sibirya|ural|moskova|almat[ıI]|karaganda|ta[şŞ]kent|vladivostok|sahalin|uzak\\s+do[ğĞ]u|u[şŞ]tobe|k[ıI]z[ıI]lorda|ukrayna|almanya|avrupa|asya|t[üÜ]rkiye|istanbul|[İi]stanbul|ankara|izmir|[İi]zmir|volga|hazar)`, "iu"),
  ko: /(?:카자흐|러시아|소련|소비에트|한국|조선|고려인|고려\s*사람|일본|중국|우즈베크|우즈벡|키르기스|시베리아|우랄|모스크바|알마티|알마아타|카라간다|타슈켄트|블라디보스토크|하바롭스크|사할린|극동|우시토베|우슈토베|크질오르다|우크라이나|독일|유럽|아시아|아무르|볼가|이르티시|발하시|아랄|카스피)/u,
};

export function realWorldExtra(text: string, lang: TaleCheckLang): string | null {
  return text.match(REAL_EXTRA[lang])?.[0] ?? null;
}

// ---------------- герой-человек (поле kind на языке сказки) ----------------

const HUMAN: Record<TaleCheckLang, RegExp> = {
  en: /\b(?:human|person|people|boy|girl|man|woman|men|women|old man|old woman|peasant|farmer|soldier|king|queen|prince|princess|tsar)\b/i,
  uk: new RegExp(`${B}(?:людин|люди|хлопчик|дівчин|дівчинк|юнак|жінк|чоловік|старий|старенька|селянин|солдат|цар|царівн|принц|корол)`, "iu"),
  kk: new RegExp(`${B}(?:адам|ұл бала|қыз бала|бойжеткен|жігіт|әйел|ер адам|шал|кемпір|шаруа|сарбаз|солдат|патша|ханзада|ханшайым)`, "iu"),
  tr: new RegExp(`${B}(?:insan|ki[şŞ]i|[çÇ]ocuk|o[ğĞ]lan|k[ıI]z${E}|k[ıI]z [çÇ]ocu|del[ıI]kanl|adam|kad[ıI]n|ya[şŞ]l[ıI]|ihtiyar|k[öÖ]yl[üÜ]|asker|kral|krali[çÇ]e|prens|padi[şŞ]ah|sultan)`, "iu"),
  ko: /(?:사람|인간|소년|소녀|남자|여자|청년|노인|농부|군인|임금|왕자|공주|왕비|(?<![가-힣])왕(?![가-힣]))/u,
};

export function humanKind(kind: string, lang: TaleCheckLang): boolean {
  return HUMAN[lang].test(kind);
}

// ---------------- сроки словами и «маски» ----------------

const KK_UNITS: Record<string, number> = { бір: 1, екі: 2, үш: 3, төрт: 4, бес: 5, алты: 6, жеті: 7, сегіз: 8, тоғыз: 9 };
const KK_TENS: Record<string, number> = { он: 10, жиырма: 20, отыз: 30, қырық: 40, елу: 50, алпыс: 60, жетпіс: 70, сексен: 80, тоқсан: 90, жүз: 100 };
const UK_UNITS: Record<string, number> = {
  "п'ять": 5, "п’ять": 5, шість: 6, сім: 7, вісім: 8, "дев'ять": 9, "дев’ять": 9, десять: 10, одинадцять: 11, дванадцять: 12, тринадцять: 13,
  чотирнадцять: 14, "п'ятнадцять": 15, "п’ятнадцять": 15, шістнадцять: 16, сімнадцять: 17, вісімнадцять: 18, "дев'ятнадцять": 19, "дев’ятнадцять": 19,
  один: 1, два: 2, три: 3, чотири: 4,
};
const UK_TENS: Record<string, number> = {
  двадцять: 20, тридцять: 30, сорок: 40, "п'ятдесят": 50, "п’ятдесят": 50, шістдесят: 60, сімдесят: 70, вісімдесят: 80, "дев'яносто": 90, "дев’яносто": 90, сто: 100,
};

// ТР3: турецкие числительные — как у kk, десятки и единицы раздельно («otuz beş»)
const TR_UNITS: Record<string, number> = { bir: 1, iki: 2, "üç": 3, "dört": 4, "beş": 5, "altı": 6, yedi: 7, sekiz: 8, dokuz: 9 };
const TR_TENS: Record<string, number> = { on: 10, yirmi: 20, otuz: 30, "kırk": 40, elli: 50, "altmış": 60, "yetmiş": 70, seksen: 80, doksan: 90, "yüz": 100 };

/** Сроки годами и «масками» (зимы, вёсны) словами на языке сказки: «отыз бес жыл», «тридцять п’ять років», «forty winters», «otuz beş yıl». */
export function langYearSpans(text: string, lang: TaleCheckLang): { n: number; phrase: string; mask: boolean }[] {
  const t = lowerIn(text, lang); // ТР3: tr — «KIRK KIŞ» → «kırk kış», не «kirk kiş»
  const out: { n: number; phrase: string; mask: boolean }[] = [];
  const two = (units: Record<string, number>, tens: Record<string, number>, unitRe: string, maskRe: RegExp) => {
    const re = new RegExp(`${B}([\\p{L}'’]+)(?:\\s+([\\p{L}'’]+))?\\s+(${unitRe})${E}`, "gu");
    for (const m of t.matchAll(re)) {
      const [, a, b, unit] = m as unknown as [string, string, string | undefined, string];
      let n = 0;
      let phrase = "";
      if (b !== undefined && tens[a] && units[b] && units[b]! < 10) {
        n = tens[a]! + units[b]!;
        phrase = `${a} ${b}`;
      } else {
        const w = b ?? a;
        n = tens[w] ?? units[w] ?? 0;
        phrase = w;
      }
      if (n > 0 && n < 130) out.push({ n, phrase: `${phrase} ${unit}`, mask: maskRe.test(unit) });
    }
  };
  if (lang === "kk") two(KK_UNITS, KK_TENS, "жыл\\p{L}*|жас\\p{L}*|қыс\\p{L}*|көктем\\p{L}*", /^(?:қыс|көктем)/);
  if (lang === "uk") two(UK_UNITS, UK_TENS, "років|роки|рік|зим|зими|весен|весни|літ", /^(?:зим|весн|весе|літ)/);
  // ТР3: «otuz beş yıl», «on yedi yaşında», «kırk kış», «otuz bahar»; маски — kış / bahar / yaz («yazar» — не маска)
  if (lang === "tr") two(TR_UNITS, TR_TENS, "yıl\\p{L}*|yaş\\p{L}*|sene\\p{L}*|kış\\p{L}*|bahar\\p{L}*|yaz(?:lar\\p{L}*|ı)?", /^(?:kış|bahar|yaz)/);
  if (lang === "en") {
    // годами — enYearSpans (plan.ts); здесь только маски: «forty winters», «thirty-five springs»
    const EN: Record<string, number> = { five: 5, six: 6, seven: 7, eight: 8, nine: 9, ten: 10, eleven: 11, twelve: 12, twenty: 20, thirty: 30, forty: 40, fifty: 50, sixty: 60, seventy: 70, eighty: 80, ninety: 90, hundred: 100 };
    const U: Record<string, number> = { one: 1, two: 2, three: 3, four: 4, five: 5, six: 6, seven: 7, eight: 8, nine: 9 };
    for (const m of t.matchAll(/(?<![\p{L}])([a-z]+)(?:[\s-]+([a-z]+))?\s+(winters|springs|summers|moons)(?![\p{L}])/gu)) {
      const [, a, b] = m as unknown as [string, string, string | undefined];
      const n = b !== undefined && EN[a] && EN[a]! >= 20 && U[b] ? EN[a]! + U[b]! : (EN[b ?? a] ?? 0);
      if (n > 0) out.push({ n, phrase: m[0].trim(), mask: true });
    }
  }
  if (lang === "ko") {
    // «서른다섯 해», «마흔 번의 겨울» — маски; «35년», «35살» ловит FOREIGN_SPAN (plan.ts)
    const KO_TENS: Record<string, number> = { 열: 10, 스물: 20, 서른: 30, 마흔: 40, 쉰: 50, 예순: 60, 일흔: 70, 여든: 80, 아흔: 90 };
    const KO_UNITS: Record<string, number> = { 하나: 1, 한: 1, 둘: 2, 두: 2, 셋: 3, 세: 3, 넷: 4, 네: 4, 다섯: 5, 여섯: 6, 일곱: 7, 여덟: 8, 아홉: 9 };
    // число словами обязательно; после «해 / 겨울 / 봄» идёт частица (해가, 겨울을) — границу слова не требуем
    for (const m of t.matchAll(/(?<![가-힣])(?:(열|스물|서른|마흔|쉰|예순|일흔|여든|아흔)(하나|한|둘|두|셋|세|넷|네|다섯|여섯|일곱|여덟|아홉)?|(다섯|여섯|일곱|여덟|아홉))\s*(?:번의\s*)?(해|겨울|봄)/gu)) {
      const n = (m[1] ? KO_TENS[m[1]]! : 0) + (m[2] ? KO_UNITS[m[2]]! : 0) + (m[3] ? KO_UNITS[m[3]]! : 0);
      if (n >= 5) out.push({ n, phrase: m[0].trim(), mask: m[4] !== "해" });
    }
  }
  return out;
}

// ---------------- имена хангылем ----------------

const KO_SURNAMES: Record<string, string> = {
  ким: "김", пак: "박", цой: "최", тен: "정", огай: "오", хан: "한", шин: "신", югай: "유", хегай: "허", кан: "강", нам: "남", мун: "문",
  тян: "장", пай: "배", лим: "임", хон: "홍", сон: "송", ан: "안", юн: "윤", цхай: "채", тхай: "태", лигай: "이", дян: "장", ен: "연",
};
const V: Record<string, number> = { а: 0, я: 2, э: 5, е: 5, ё: 12, о: 8, у: 13, ю: 17, ы: 18, и: 20 };
const C0: Record<string, number> = { б: 7, в: 7, г: 0, д: 3, ж: 12, з: 12, к: 15, л: 5, м: 6, н: 2, п: 17, р: 5, с: 9, т: 16, ф: 17, х: 18, ц: 14, ч: 14, ш: 9, щ: 9 };
const JONG: Record<string, number> = { н: 4, м: 16, л: 8, к: 1, г: 1, п: 17, б: 17, т: 0, д: 0 };
const syl = (cho: number, jung: number, jong = 0) => String.fromCharCode(0xac00 + (cho * 21 + jung) * 28 + jong);
const ㅇ = 11;
const ㅡ = 18;

/**
 * Русское (кириллическое) имя → хангыль по упрощённым правилам 외래어 표기법: «Виктор» → «빅토르», «Анна» → «안나»,
 * «Сергей» → «세르게이». Корейские фамилии корё сарам — по таблице («Цой» → «최»). Нет кириллицы — null.
 */
export function hangulOf(name: string): string | null {
  const w = name.toLowerCase().replace(/ь|ъ/g, "").replace(/[иы]й$/, "и"); // «Дмитрий» → 드미트리
  if (!/^[а-яё]+$/.test(w)) return null;
  if (KO_SURNAMES[w]) return KO_SURNAMES[w]!;
  let out = "";
  let i = 0;
  while (i < w.length) {
    const c = w[i]!;
    const n = w[i + 1];
    if (c in V) {
      out += syl(ㅇ, i === 0 && c === "е" ? 7 : V[c]!); // «Елена» → 옐레나: е в начале слова — 예
      i += 1;
      continue;
    }
    if (c === "й") {
      out += "이";
      i += 1;
      continue;
    }
    if (n !== undefined && n in V) {
      // л между гласными (и после согласной) — ㄹㄹ: «Николай» → 니콜라이, «Владимир» → 블라디미르
      const p = out.charCodeAt(out.length - 1) - 0xac00;
      if (c === "л" && out.length > 0 && p >= 0 && p % 28 === 0) out = out.slice(0, -1) + String.fromCharCode(0xac00 + p + 8);
      out += syl(C0[c] ?? ㅇ, V[n]!);
      i += 2;
      continue;
    }
    // согласная без гласной: н / м / л — в 받침 прошлого слога (Анна → 안나, Павел → 파벨), к перед согласной — 받침 ㄱ, иначе с «ㅡ»
    const prev = out.charCodeAt(out.length - 1) - 0xac00;
    const canTail = out.length > 0 && prev >= 0 && prev % 28 === 0;
    if (canTail && (c === "н" || c === "м" || c === "л" || (c === "к" && n !== undefined))) {
      out = out.slice(0, -1) + String.fromCharCode(0xac00 + prev + JONG[c]!);
      i += 1;
      continue;
    }
    out += c === "ш" || c === "щ" ? "시" : c === "ж" ? "지" : syl(C0[c] ?? ㅇ, ㅡ);
    i += 1;
  }
  return out || null;
}

/**
 * Имена из историй (кириллицей, с большой буквы) хангылем — их ищем в корейской сказке: «빅토르는», «안나가». Короче двух
 * слогов не ищем (한, 박 — и обычные слоги), имена героев и посвящения — не нарушение.
 */
export function hangulNamesIn(text: string, names: readonly string[], own: readonly string[] = []): string[] {
  const mine = new Set(own);
  const forms = [...new Set(names.map(hangulOf).filter((h): h is string => Boolean(h && h.length >= 2 && !mine.has(h))))];
  return forms.filter((h) => new RegExp(`(?<![가-힣])${h}`, "u").test(text));
}

// ---------------- финал «герои — это твоя бабушка» ----------------

/** Финал на языке сказки — для eval (есть ли) и для снятия финала (dropFinale), когда семья его выключила. */
const FINALE_CORE: Record<TaleCheckLang, string> = {
  en: "(?:your|you\\s+all'?s?)\\s+(?:\\p{L}+\\s+){0,2}?(?:great-)?(?:grand(?:ma|pa|mother|father|mama|papa)|granny|grandpa)|(?:th(?:is|at|ese)|now)\\s+(?:little\\s+)?(?:boy|girl|children|heroe?s?|hero)\\s+(?:—|–|-|is|was|became|grew up to be)",
  uk: "(?:тв(?:ій|оя|ого|оєї|оїй|оєму)|ваш(?:а|ого|ій|ому|ої)?)\\s+(?:\\p{L}+\\s+){0,2}?(?:пра)?(?:дідус|бабус|дід|баба)|(?:цей|ця|ці|тепер)\\s+(?:хлопчик|дівчинка|діти|герої?)\\S*\\s+(?:—|–|-|і є|став|стала)",
  kk: "(?:сенің|сендердің|сіздің)\\s+(?:\\p{L}+\\s+){0,2}?(?:үлкен\\s+)?(?:әже|ата(?![\\p{L}])|атаң|әжең|апа)|(?:атаң|әжең|аталарың|әжелерің)(?![\\p{L}])",
  tr: "(?:senin|sizin)\\s+(?:\\p{L}+\\s+){0,2}?(?:b[üÜ]y[üÜ]k\\s+)?(?:anneanne|babaanne|nine|dede|b[üÜ]y[üÜ]kanne|b[üÜ]y[üÜ]kbaba)|(?:anneannen|babaannen|ninen|deden|b[üÜ]y[üÜ]kannen|b[üÜ]y[üÜ]kbaban)(?![\\p{L}])",
  ko: "(?:너의|너희|네|당신의)\\s*(?:\\S+\\s+){0,2}?(?:증조)?(?:할머니|할아버지|외할머니|외할아버지)|(?:그|이)\\s*(?:소년|소녀|아이|아이들|주인공)\\S*\\s*(?:이|가|은|는)?\\s*(?:바로|사실은)",
};

export function finaleIn(text: string, lang: TaleCheckLang): boolean {
  return new RegExp(FINALE_CORE[lang], "iu").test(text);
}

/** Снять финал на языке сказки (страница не остаётся пустой — как dropFinale по-русски). */
export function dropFinaleLang(text: string, lang: TaleCheckLang): string {
  const sentence = new RegExp(`(?:^|(?<=[.!?…。]\\s))[^.!?…。]*(?:${FINALE_CORE[lang]})[^.!?…。]*[.!?…。]+`, "giu");
  const out = text.replace(sentence, "").replace(/\s{2,}/g, " ").trim();
  return out.length >= 12 ? out : text;
}

// ---------------- назидательные фразы ----------------

/** Вывод вместо дела на языке сказки — короче русского списка didactic.ts: «understood that…», «the most important», «true friend». */
const LESSON: Record<TaleCheckLang, RegExp[]> = {
  en: [
    /\b(?:realized|learned|understood)\s+(?:that|how)\b[^.!?]*\b(?:most|important|always|never|together|friendship|kindness|true|real)\b/i,
    /\bthe\s+(?:most\s+important|greatest\s+(?:treasure|gift))\b/i,
    /\btrue\s+(?:friends?|friendship|treasure|strength|happiness)\b/i,
    /\b(?:kindness|friendship|hard\s+work|patience|love|courage)\s+(?:always\s+)?(?:wins|helps|conquers|overcomes|makes)\b/i,
    /^(?:and\s+)?when\s+we\s+help\b/i,
    /\btogether[^.!?]*\b(?:anything|everything|nothing)\s+is\b/i,
    /\btaught\s+(?:everyone|everybody|all|us|them)\s+(?:that|to)\b/i,
  ],
  uk: [
    new RegExp(`${B}зрозумі\\p{L}*\\s*,?\\s*що[^.!?]*${B}(?:найголовніш|головн|завжди|разом|дружб|доброт|справжн)`, "iu"),
    new RegExp(`${B}(?:найголовніше|головне\\s*[—:-]|найважливіше)`, "iu"),
    new RegExp(`${B}справжн(?:ій|я|є|і)\\s+(?:друг|друзі|дружба|скарб|сила|щастя)`, "iu"),
    new RegExp(`${B}навчи\\p{L}*\\s+(?:всіх|усіх|нас|їх)`, "iu"),
    /^(?:а\s+|і\s+)?(?:коли|якщо)\s+(?:ми|всі|кожен)(?![\p{L}])/iu,
  ],
  kk: [
    new RegExp(`${B}(?:ең\\s+бастысы|ең\\s+маңыздысы|ең\\s+басты\\s+байлық)`, "iu"),
    new RegExp(`${B}нағыз\\s+(?:дос|достық|байлық|күш|бақыт)`, "iu"),
    new RegExp(`${B}(?:түсінді|ұқты)[^.!?]*${B}(?:әрқашан|бірге|достық|мейірім|бастысы)`, "iu"),
    new RegExp(`${B}бәрін(?:е)?\\s+үйретті`, "iu"),
    new RegExp(`${B}бір-бірі\\p{L}*\\s+көмектес(?:сек|се)`, "iu"),
  ],
  tr: [
    new RegExp(`${B}(?:en\\s+[öÖ]nemli(?:si)?|en\\s+b[üÜ]y[üÜ]k\\s+hazine)`, "iu"),
    new RegExp(`${B}ger[çÇ]ek\\s+(?:dost|dostluk|arkada[şŞ]|hazine|g[üÜ][çÇ]|mutluluk)`, "iu"),
    new RegExp(`${B}(?:anlad[ıI]|[öÖ][ğĞ]rendi)[^.!?]*${B}(?:her\\s+zaman|birlikte|dostluk|iyilik|[öÖ]nemli)`, "iu"),
    new RegExp(`${B}herkese\\s+[öÖ][ğĞ]retti`, "iu"),
    new RegExp(`${B}birbir\\p{L}*\\s+yard[ıI]m\\s+ederse`, "iu"),
  ],
  ko: [/가장\s*(?:중요한|소중한|큰\s*보물)/u, /깨달았/u, /진정한\s*(?:친구|우정|보물|힘|행복)/u, /서로\s*도우면/u, /함께라면/u, /(?:모두|우리)에게\s*가르쳐/u],
};
const WISH: Record<TaleCheckLang, RegExp> = {
  en: /^(?:may|let|be\s+kind|remember|always\s+remember)\b/i,
  uk: /^(?:нехай|хай|бажаю|пам['’]ятай|бережіть|живіть)(?![\p{L}])/iu,
  kk: /(?:болсын|тілеймін|ұмытпаңдар|сақтаңдар)(?![\p{L}])/iu,
  tr: /(?:olsun|dilerim|unutmay[ıI]n|unutma|koruyun)(?![\p{L}])/iu,
  ko: /(?:바라|기를|길\s*바래|기억하렴|잊지\s*마)/u,
};

/** Назидательный оборот в предложении на языке сказки; пожелание внукам («May your home…») — не вывод. */
export function didacticLang(sentence: string, lang: TaleCheckLang): boolean {
  const s = sentence.replace(/["«»“”„]/g, " ").replace(/\s+/g, " ").trim();
  if (!s || WISH[lang].test(s)) return false;
  return LESSON[lang].some((r) => r.test(s));
}

// ---------------- выдуманное имя внука ----------------

/** Нейтральное обращение вместо выдуманного имени ребёнка — на языке сказки (ru — «дружок», address.ts). */
export const NEUTRAL_ADDRESS_LANG: Record<TaleCheckLang, string> = { en: "little one", uk: "малятко", kk: "қарағым", ko: "얘야", tr: "yavrum" };

const NAME_LANG: Record<Exclude<TaleCheckLang, "ko">, string> = {
  en: "[A-Z][a-z]{1,15}",
  uk: "[А-ЯІЇЄҐ][а-яіїєґ'’]{1,15}",
  kk: "[А-ЯӘҒҚҢӨҰҮҺІ][а-яәғқңөұүһі]{1,15}",
  tr: "[A-ZÇĞİÖŞÜ][a-zçğıöşü]{1,15}",
};
const DEAR: Record<Exclude<TaleCheckLang, "ko">, string> = {
  en: "(?:[Dd]ear|[Ss]weet|[Ll]ittle|[Mm]y\\s+dear)",
  uk: "(?:[Дд]орог(?:ий|а|і)|[Мм]ил(?:ий|а)|[Лл]юб(?:ий|а))",
  kk: "(?:[Ққ]ымбатты|[Сс]үйікті|[Аа]яулы)",
  tr: "(?:[Ss]evgili|[Cc]an[ıI]m|[Kk][üÜ][çÇ][üÜ]k|[Tt]atl[ıI])",
};
const NOT_NAMES_LANG: Record<Exclude<TaleCheckLang, "ko">, Set<string>> = {
  en: new Set("listen look you then now once and but so yes no oh well today tomorrow morning evening night winter summer spring autumn dear little one grandma grandpa granny".split(" ")),
  uk: new Set("знаєш слухай дивись тоді тепер потім спочатку нарешті звісно одного якось так ні ой ах ох малятко дідусь бабуся".split(" ")),
  kk: new Set("білесің бе тыңда міне сонда енді кейін бірде иә жоқ ой қарағым атаң әжең ата әже".split(" ")),
  tr: new Set("dinle bak sen sonra şimdi bir gün ve ama evet hayır ah oh bugün yarın sabah akşam gece kış yaz bahar sonbahar yavrum canım dede nine anneanne babaanne".split(" ")),
};
const KO_NOT_NAMES = new Set(["그래", "이제", "얘", "자", "아가", "애", "우리"]);

/** Обращение по имени, которого нет ни в историях, ни у героев, — на нейтральное (только последняя страница, как vocative ru). */
export function neutralizeChildNameLang(text: string, known: ReadonlySet<string>, lang: TaleCheckLang): string {
  const neutral = NEUTRAL_ADDRESS_LANG[lang];
  const isKnown = (w: string) => {
    const l = lang === "tr" ? lowerIn(w, "tr") : w.toLowerCase(); // ТР3: «İnci» → «inci», не «i̇nci»
    if (known.has(l)) return true;
    const stem = l.slice(0, Math.max(3, l.length - 2));
    for (const k of known) if (k.length >= 3 && k.startsWith(stem)) return true;
    return false;
  };
  if (lang === "ko") {
    // «민지야,» / «서연아!» — 호격 조사 после имени
    return text.replace(/(^|[.!?…]\s+|,\s*|[«"“]\s*)([가-힣]{2,3})(아|야)(?=\s*[,!])/gu, (m, lead: string, name: string) =>
      KO_NOT_NAMES.has(name) || isKnown(name) ? m : `${lead}${neutral}`,
    );
  }
  const NAME = NAME_LANG[lang];
  const stop = NOT_NAMES_LANG[lang];
  const invented = (w: string) => !stop.has(lang === "tr" ? lowerIn(w, "tr") : w.toLowerCase()) && !isKnown(w);
  const cap = (s: string) => (lang === "tr" ? capitalIn(s, "tr") : s.charAt(0).toUpperCase() + s.slice(1));
  let out = text.replace(new RegExp(`(${DEAR[lang]})\\s+(${NAME})(?![\\p{L}])`, "gu"), (m, adj: string, name: string) =>
    invented(name) ? (adj[0] === adj[0]!.toUpperCase() ? cap(neutral) : neutral) : m,
  );
  out = out.replace(new RegExp(`,(\\s*)(${NAME})(?=\\s*[,!?.…])`, "gu"), (m, sp: string, name: string) => (invented(name) ? `,${sp}${neutral}` : m));
  out = out.replace(new RegExp(`(^|[.!?…]\\s+|[«"“—–]\\s*)(${NAME})(?=\\s*[,!])`, "gu"), (m, lead: string, name: string) =>
    invented(name) ? `${lead}${cap(neutral)}` : m,
  );
  return out;
}

/** Слова источника любой письменности (истории, рассказчик, герои) — для neutralizeChildNameLang. */
export function knownWordsAny(...texts: (string | null | undefined)[]): Set<string> {
  const out = new Set<string>();
  for (const t of texts) {
    for (const w of (t ?? "").toLowerCase().match(/[\p{L}'’]+/gu) ?? []) out.add(w);
    // ТР3: текст с турецкими буквами — ещё и слова в турецком регистре («İnci» → «inci», «ILGAZ» → «ılgaz»)
    if (/[çğıöşüÇĞİÖŞÜ]/.test(t ?? "")) for (const w of lowerIn(t ?? "", "tr").match(/[\p{L}'’]+/gu) ?? []) out.add(w);
  }
  return out;
}
