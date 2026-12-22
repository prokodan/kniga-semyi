// [Л8c] A-07 (#1400): родство и «имя названо» на казахском, корейском, английском и украинском (ТР2 — и турецком) — для правила имён
// (kinNames, personNamed в multi.ts). Русские шаблоны живут в multi.ts, как были: этот модуль их не меняет и русских слов
// не задевает: multi.ts зовёт их только для предложения не по-русски (textLang, lang-words.ts) — так ru-путь остаётся байт в
// байт прежним (тест lang-kin.test.ts). «апа» (и мама, и старшая сестра) — не родство пункта, как и в русском. Чистые функции.
//
// Казахский: падежные и притяжательные формы («әкемнің», «анамыз», «атасы», «күйеуім») — по основе с перечнем окончаний,
// чтобы «аты» (имя) и «анау» (тот) не стали родством. Корейский: заглавных букв нет — имя берём только при явном «이름은 /
// 성함은» после слова родства («아버지 이름은 산일이고»), включая формы корё мар хангылем (아바이, 오마니, 할마니 …).

const KK_CASE = "(?:ның|нің|ды|ді|ны|ні|ға|ге|қа|ке|на|не|да|де|та|те|нда|нде|дан|ден|тан|тен|нан|нен|мен|бен|пен|ым|ім)?";
const KK_POSS = "(?:м|мыз|міз|ң|ңыз|ңіз|сы|сі|лары|лері|ларым|лерім|ымыз|ім|ым|й|йім|йім)?";
const kkWord = (stems: string) => new RegExp(`^(?:${stems})${KK_POSS}${KK_CASE}$`, "u");

/** Слова родства по пунктам правила имён: R3 мама, R4 папа, R5 бабушки и дедушки, L1 супруг(а). */
const KIN_OTHER: readonly [string, RegExp][] = [
  // kk
  ["R3", kkWord("ана|шеше|анашым")],
  ["R4", kkWord("әке|әкей|көке")],
  ["R5", kkWord("ата|әже|атай|апай|нағашы\\s*ата|нағашы\\s*әже")],
  ["L1", /^(?:күйеу|жұбай|зайып|әйел|келіншег|кемпір|шал)(?:ім|ым|м|імнің|ымның|імді|ымды|іме|ыма|іммен|ыммен|ім\p{L}{0,4}|ым\p{L}{0,4})$/u],
  // en (притяжательное 's — то же слово)
  ["R3", /^(?:mother|mom|mum|mommy|mummy|mama|ma)(?:'s)?$/u],
  ["R4", /^(?:father|dad|daddy|papa|pa)(?:'s)?$/u],
  ["R5", /^(?:grandmother|grandma|granny|nana|grandfather|grandpa|granddad|grandad|grandparents?)(?:'s)?$/u],
  ["L1", /^(?:husband|wife|spouse)(?:'s)?$/u],
  // uk
  ["R3", /^(?:мат(?:и|ір|ері|ір'ю|ір’ю)|матуся|матусі|матусю|неньк\p{L}*|мам\p{L}*)$/u],
  ["R4", /^(?:батьк[оаиуом]|батькові|батьком|тат[оаиуі]|татові|татом|татусь|татуся|татусю)$/u],
  ["R5", /^(?:бабус\p{L}*|бабц\p{L}*|бабуню|бабуня|дідус\p{L}*|дід|діда|дідові|дідом|діду)$/u],
  ["L1", /^(?:чоловік|чоловіка|чоловікові|чоловіком|дружин\p{L}*)$/u],
  // ko (слово с частицей: «아버지는», «어머니의»); 할아버지 — раньше 아버지 (якорь ^ не даёт им совпасть)
  ["R5", /^(?:외?할아버지|외?할아버님|외?할머니|외?할머님|할마니|할매|할아바이|할배|조부|조모)[가-힣]{0,3}$/u],
  ["R3", /^(?:어머니|어머님|엄마|모친|오마니|어마이)[가-힣]{0,3}$/u],
  ["R4", /^(?:아버지|아버님|아빠|부친|아바이|아바지)[가-힣]{0,3}$/u],
  ["L1", /^(?:남편|아내|부인|집사람|와이프|영감)[가-힣]{0,3}$/u],
];

// ── Турецкий (ТР2, #1540): только в предложении по-турецки (lang === "tr") — «anne», «nine», «dede» есть и в других
// языках (английское имя «Anne», число «nine»), там они не родство. Притяжательные и падежные формы — по основе с перечнем
// окончаний («annem», «annemin», «babası», «dedemden», «kocam»), чтобы «anahtar» не стал «ana».
const TR_POSS = "(?:m|mız|miz|n|nız|niz|sı|si|ları|leri|larım|lerim|larımız|lerimiz|cığım|ciğim)?";
const TR_CASE = "(?:ın|in|un|ün|nın|nin|a|e|ya|ye|na|ne|ı|i|yı|yi|nı|ni|da|de|nda|nde|dan|den|ndan|nden|la|le|yla|yle|dır|dir|ydı|ydi|dı|di)?";
const trWord = (stems: string) => new RegExp(`^(?:${stems})${TR_POSS}${TR_CASE}$`, "u");
/** Слово в нижнем регистре для турецких шаблонов: «İ».toLowerCase() даёт i + U+0307 — точку убираем. */
const trWordLow = (low: string) => low.replace(/[’ʼ]/g, "'").replace(/\u0307/gu, "").replace(/'.*$/u, "");
const KIN_TR: readonly [string, RegExp][] = [
  // бабушки и дедушки — раньше мамы и папы: «anneanne», «babaanne» начинаются с «anne» / «baba»
  ["R5", trWord("anneanne|babaanne|büyükanne|büyükbaba|nine|dede|nene")],
  ["R3", trWord("anne|ana|anneciğ|valide")],
  ["R4", trWord("baba|babacığ|peder")],
  ["L1", /^(?:eş|koca|karı)(?:im|ım|m|imin|ımın|min|ime|ıma|me|ma|imle|ımla|mle|mla|imi|ımı|mi|mı|i|ı|si|sı|sinin|sının|siyle|sıyla)$/u],
];
/** Другая родня по-турецки: abi, abla, kardeş, ağabey, amca, dayı, hala, teyze, oğul, kız, yeğen, kuzen, enişte, yenge. */
const OTHER_KIN_TR = trWord("abi|abla|kardeş|ağabey|amca|dayı|hala|teyze|oğul|oğlu|oğlum|kız|yeğen|kuzen|enişte|yenge|torun");

/** Пункт правила имён по слову родства на kk / ko / en / uk; `lang` "tr" — и по-турецки (слово — в нижнем регистре). Не родство — null. */
export function kinItemOther(low: string, lang?: string): string | null {
  if (lang === "tr") {
    const t = trWordLow(low);
    const tr = KIN_TR.find(([, re]) => re.test(t))?.[0];
    if (tr) return tr;
  }
  const w = low.replace(/[’ʼ]/g, "'");
  return KIN_OTHER.find(([, re]) => re.test(w))?.[0] ?? null;
}

/** Другая родня на kk / en / uk (брат, сестра, тётя…): имя после неё — не мамы и не папы, его она забирает себе. */
const OTHER_KIN = /^(?:brother|sister|aunt|uncle|son|daughter|cousin|niece|nephew)(?:'s)?$|^(?:аға|ағам|ағасы|іні|інім|апам|сіңлі|сіңлім|қарындас\p{L}*|бауыр\p{L}*|ұл\p{L}{0,4}|қыз\p{L}{0,4})$|^(?:брат\p{L}*|сестр\p{L}*|тітк\p{L}*|дядьк\p{L}*|дядь\p{L}*|син\p{L}{0,3}|доньк\p{L}*|доч\p{L}*)$/u;
export const otherKinWord = (low: string, lang?: string): boolean =>
  kinItemOther(low, lang) !== null || OTHER_KIN.test(low.replace(/[’ʼ]/g, "'")) || (lang === "tr" && OTHER_KIN_TR.test(trWordLow(low)));

/**
 * Слова с большой буквы на en / kk / uk, которые не имя: местоимения, служебные, национальности, месяцы и дни недели
 * (в английском они пишутся с большой буквы: «My father was a Soviet officer» — не имя).
 */
const NOT_NAMES_OTHER = new Set(
  (
    "i my me we our us he she his her him they their them it its the a an and but so then when where there this that these those " +
    "mr mrs ms miss sir name names called was were is are be been yes no not " +
    "soviet korean korea russian russia kazakh ukrainian german english communist party army war union god christmas easter " +
    "january february march april may june july august september october november december " +
    "monday tuesday wednesday thursday friday saturday sunday " +
    "мен біз сіз ол олар менің біздің оның сол бұл осы ал және бірақ иә жоқ аты есімі " +
    "ми ви він вона вони його її їх мій моя мої наш наша наші це той та ті але і й так ні там тут тоді потім коли де як що хто звали звуть ім'я"
  ).split(" "),
);
/** ТР2: турецкие слова с большой буквы, которые не имя: местоимения, служебные, народы, месяцы и дни недели, «adı». */
const NOT_NAMES_TR = new Set(
  (
    "ben biz sen siz o onlar benim bizim senin sizin onun onların bu şu bunlar orada burada ve ama fakat sonra önce o zaman " +
    "adı adını ismi isim evet hayır yok var bir hep çok en daha her ne nasıl neden kim " +
    "türk türkiye kazak kazakistan rus rusya kore koreli sovyet sovyetler alman ukraynalı allah tanrı bayram " +
    "ocak şubat mart nisan mayıs haziran temmuz ağustos eylül ekim kasım aralık " +
    "pazartesi salı çarşamba perşembe cuma cumartesi pazar"
  ).split(" "),
);
export const notNameOther = (low: string, lang?: string): boolean =>
  NOT_NAMES_OTHER.has(low.replace(/[’ʼ]/g, "'")) || (lang === "tr" && NOT_NAMES_TR.has(trWordLow(low)));

/**
 * ТР2: в турецком предлог места — суффикс через апостроф: слово с большой буквы и «'de / 'da / 'te / 'ta» (где),
 * «'den / 'dan / 'ten / 'tan» (откуда), «'deki» — место, а не имя («Uştobe'de», «Almatı'dan»).
 */
export const trPlaceWord = (word: string): boolean => /^\p{Lu}[\p{L}]*['’ʼ](?:d|t)(?:a|e)(?:n|ki)?$/u.test(word);
/** ТР2: имя без падежного суффикса после апострофа: «İr'di» → «İr», «Ayşe'nin» → «Ayşe». */
export const trBareName = (word: string): string => word.replace(/['’ʼ].*$/u, "");

/** Предлог места перед словом с большой буквы на en / uk: «in Ushtobe», «from Korea», «в Уштобе», «з Посьєта». */
const PLACE_PREP_OTHER = /(?:^|[^\p{L}'-])(?:in|from|at|to|near|into|of|у|з|із|зі|під|біля|до)\s+$/iu;
export const placePrepOther = (before: string): boolean => PLACE_PREP_OTHER.test(before);

// ── Корейский: «아버지 이름은 산일이고», «어머니 성함은 김영희였어요» ───────────────────────────────────────────────────────

const KO_NAME_MARK = /^(?:이름|성함|존함)(?:은|는|이|도)?$/u;
/** Окончания после имени: связка, соединительные и цитатные формы, вежливое «씨». */
const KO_NAME_TAIL = /(?:이었고|였고|이었어요|였어요|이었습니다|였습니다|이었다|였다|이에요|예요|입니다|이고|이며|이다|이라고|라고|이라는|라는|씨|님)$/u;

export function koName(token: string): string | null {
  let w = token.replace(/[^가-힣]/gu, "");
  for (let i = 0; i < 2 && KO_NAME_TAIL.test(w); i++) w = w.replace(KO_NAME_TAIL, "");
  return w.length >= 2 && w.length <= 4 ? w : null;
}

/**
 * Имена родни в корейской речи: слово родства, затем не дальше двух слов «이름은 / 성함은» и имя («아버지 이름은 산일이고» →
 * R4: 산일). Без явного «이름은» имя не берём: заглавных букв нет, и «아버지는 작업반장이었다» — не имя.
 */
export function koKinNames(text: string): Record<string, string[]> {
  const out: Record<string, string[]> = {};
  for (const sentence of text.split(/(?<=[.!?…])\s+/u)) {
    const toks = sentence.split(/[\s,]+/u).filter(Boolean);
    for (let i = 0; i < toks.length; i++) {
      const item = kinItemOther(toks[i]!.replace(/[^가-힣]/gu, ""));
      if (!item || !/[가-힣]/u.test(toks[i]!)) continue;
      for (let j = i + 1; j <= Math.min(i + 2, toks.length - 2); j++) {
        if (!KO_NAME_MARK.test(toks[j]!.replace(/[^가-힣]/gu, ""))) continue;
        const name = koName(toks[j + 1]!);
        if (name) out[item] = [...new Set([...(out[item] ?? []), name])];
        break;
      }
    }
  }
  return out;
}

/** «Не знаю / не помню / нет» — не имя. */
const KO_NOT_NAME = /(?:몰라|모르|기억|생각이\s*안|없어|없습|글쎄|아니|네)/u;

/**
 * [Л9a] #1428: ответ на наш вопрос «어머님 성함은 어떻게 되세요?» — имя без ИИ (у detectName — заглавные буквы, в хангыле
 * их нет). «이름은 / 성함은 X» — X; иначе короткий ответ (одно-два слова: «순옥이에요», «김 순옥») — он сам. Не корейский
 * текст, длинный рассказ или «몰라요» — null.
 */
export function koAnswerName(text: string): string | null {
  if (!/[가-힣]/u.test(text) || KO_NOT_NAME.test(text)) return null;
  const toks = text.split(/[\s,.!?…]+/u).filter((t) => /[가-힣]/u.test(t));
  const mark = toks.findIndex((t) => KO_NAME_MARK.test(t.replace(/[^가-힣]/gu, "")));
  if (mark >= 0) return mark + 1 < toks.length ? koName(toks[mark + 1]!) : null;
  if (toks.length === 0 || toks.length > 2) return null;
  return koName(toks.join(""));
}

/** В корейской речи названо имя («이름은 산일이고», «성함은 김영희») — для personNamed: заглавных букв в хангыле нет. */
export function koNamed(text: string): boolean {
  const toks = text.split(/[\s,.!?…]+/u).filter(Boolean);
  return toks.some((t, i) => KO_NAME_MARK.test(t.replace(/[^가-힣]/gu, "")) && i + 1 < toks.length && koName(toks[i + 1]!) !== null);
}
