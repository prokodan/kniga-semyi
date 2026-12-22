// Р1в (#1688): слова родства для составного разбора (lib/tree/kin-phrase.ts) — «дочь брата», «әкемнің інісі», «my father's brother».
// Шаги пути от человека: P — к родителю, C — к ребёнку, S — к супругу, B — к брату / сестре; m / f / x — пол. «PxBm» — дядя.
// Чистые данные, без server-only. Одиночные слова («мать», «дед») при выключенном флаге читает прежний parseKin (./kinship.ts).

/** шаги | именительный падеж | родительный. Слово есть в обеих частях (корё мар, казахские в русской речи) — не склоняется. */
const CYR_ROWS = `
Pm | отец папа папаша папка батя батюшка тато татко батько батька аппади аппай абоди апади коке кока куке | отца папы папаши папки бати батюшки тата татка батька аппади аппай абоди апади коке кока куке
Pf | мать мама мамаша мамочка мамуля матушка мати мамо ненька омани оммани аммони амани омони амони омай апа | матери мамы мамаши мамочки мамули матушки мами матері неньки мамо омани оммани аммони амани омони амони омай апы
Px | родитель родители батьки | родителя родителей батьків
PxPm | дедушка дед дедуля дідусь дід дідо харабоджи харабай хальабай | дедушки деда дедули дідуся діда харабоджи харабай хальабай
PxPf | бабушка бабуля бабка бабуся хальмони халмони хальмэ хальмай хальмани | бабушки бабули бабки бабусі хальмони халмони хальмэ хальмай хальмани
PxPxPm | прадедушка прадед прадідусь прадід | прадедушки прадеда прадідуся прадіда
PxPxPf | прабабушка прабабка прабабуся | прабабушки прабабки прабабусі
PxPxPxPm | прапрадедушка прапрадед прапрадід | прапрадедушки прапрадеда прапрадіда
PxPxPxPf | прапрабабушка прапрабабка прапрабабуся | прапрабабушки прапрабабки прапрабабусі
Bm | брат братишка братик братец братья брати | брата братьев братів братишки братика братца
Bf | сестра сестренка сестричка сестры сестри | сестры сестер сестренки сестрички сестри
Cm | сын сынок сынишка син синок | сына сынка сынишки сина синка
Cf | дочь дочка доченька доня донька | дочери дочки доченьки доні доньки
Cx | ребенок дети дитя дитина діти | ребенка детей дитини дітей
CxCm | внук внучок онук | внука онука
CxCf | внучка онука онучка | внучки онуки онучки
CxCx | внуки онуки | внуков онуків
CxCxCm | правнук | правнука
CxCxCf | правнучка | правнучки
Sm | муж супруг мужем чоловік | мужа супруга чоловіка
Sf | жена супруга женой дружина | жены супруги дружини
SmPf | свекровь свекруха | свекрови свекрухи
SfPf | теща | тещи
SmPm | свекор свекр | свекра
SfPm | тесть | тестя
CmSf | невестка сноха невістка | невестки снохи невістки
CfSm | зять | зятя
SfBm | шурин | шурина
SmBm | деверь дівер | деверя дівера
SmBf | золовка зовиця | золовки зовиці
SfBf | свояченица | свояченицы
SfBfSm | свояк | свояка
BmSf | братова | братової
CxSxPm | сват | свата
CxSxPf | сватья | сватьи
PxBm | дядя дядька дядюшка дядько | дяди дядьки дядюшки дядька
PxBf | тетя тетка тетушка тітка тьотя | тети тетки тетушки тітки тьоті
BxCm | племянник племяш племінник небіж | племянника племяша племінника небожа
BxCx | племянники племінники | племянников племінників
BxCf | племянница племінниця небога | племянницы племінниці небоги
PxBxCm | кузен | кузена
PxBxCf | кузина | кузины
`;

/** Казахские основы: принадлежность и падеж — окончаниями («әкем», «әкесі», «әкемнің», «әкесінің»). */
const KK_ROWS = `
Pm | әке аке көке
Pf | ана шеше
PxPm | ата
PxPf | әже аже
Bm | аға іні
Bf | сіңлі қарындас әпке әпше
Cm | ұл
Cf | қыз
Cx | бала балалар
CxCx | немере
CxCxCx | шөбере
Sm | күйеу
Sf | әйел келіншек
Sx | жұбай
BmSf | жеңге
BfSm | жезде
SmPf | ене
CmSf | келін
SxBm | қайнаға қайынаға
SxBx | балдыз
CxSxPm | құда
CxSxPf | құдағи
`;

/** Два слова: «нағашы» — родня мамы, «қайын» — родня супруга, «немере» — двоюродные, «күйеу бала» — зять. */
export const KK_PAIRS: Readonly<Record<string, Readonly<Record<string, string>>>> = {
  нағашы: { ата: "PfPm", әже: "PfPf", аже: "PfPf", апа: "PfPf", аға: "PfBm", әпке: "PfBf" },
  қайын: { ата: "SxPm", ене: "SxPf", аға: "SxBm", іні: "SxBm", сіңлі: "SxBf", әпке: "SxBf", бике: "SxBf" },
  немере: { аға: "PxBxCm", іні: "PxBxCm", әпке: "PxBxCf", апа: "PxBxCf", сіңлі: "PxBxCf", қарындас: "PxBxCf" },
  күйеу: { бала: "CfSm" },
};

/** Русские и украинские слова, меняющие следующее слово родства: «двоюродный брат», «внучатый племянник». */
export const CYR_MODS: readonly (readonly [RegExp, Readonly<Record<string, string>>])[] = [
  [/^двою(?:родн|рідн)/u, { B: "PxBxC", PB: "PxPxBxC", BC: "PxBxCxC", PP: "PxPxB", CC: "BxCxC" }],
  [/^трою(?:родн|рідн)/u, { B: "PxPxBxCxC" }],
  [/^внучат/u, { BC: "BxCxC" }],
];

/** «Мамин брат», «сестрина дочь»: основа притяжательного прилагательного → чей. */
export const CYR_POSSESSIVE: readonly (readonly [string, string])[] = [
  ["мамин", "Pf"], ["материн", "Pf"], ["папин", "Pm"], ["отцов", "Pm"], ["татов", "Pm"], ["батьков", "Pm"],
  ["бабушкин", "PxPf"], ["бабкин", "PxPf"], ["бабулин", "PxPf"], ["бабусин", "PxPf"], ["дедушкин", "PxPm"], ["дедов", "PxPm"], ["дедулин", "PxPm"],
  ["сестрин", "Bf"], ["братов", "Bm"], ["братнин", "Bm"], ["женин", "Sf"], ["мужнин", "Sm"], ["мужин", "Sm"],
  ["тетин", "PxBf"], ["дядин", "PxBm"], ["дочкин", "Cf"], ["дочерин", "Cf"], ["доччин", "Cf"], ["сынов", "Cm"],
  ["свекровин", "SmPf"], ["тещин", "SfPf"],
];

/**
 * Родня, чьё место из одного слова не ясно: «крёстный», «отчим», «жиен» (ребёнок сестры или дочери), «yenge» (жена брата или
 * дяди). Не угадываем — уточнит семья.
 */
export const CYR_VAGUE =
  /^(?:отчим|мачех|пасын(?:ок|ка)|падчериц|вітчим|мачух|пасербиц|крестн|хрещен|хресн|кум(?:а|у|ы|и|ом)?$|кумов|назван|сводн|зведен|единокровн|единоутробн|молочн|родственни|родич|родн(?:я|и|ю)$|свойственни|потом(?:ок|ка|ки)$|пред(?:ок|ка|ки)$|бывш|колишн|жених|невест(?:а|ы|ой)$|наречен)/u;
export const KK_VAGUE = /^(?:жиен|бауыр|бөле|туыс|ағайын|өгей|жұрағат|абысын|бажа)(?:\p{L}{0,8})$/u;

const EN_ROWS = `
Pm | father dad daddy papa
Pf | mother mom mum mommy mummy mama
Px | parent parents
PxPm | grandfather grandpa granddad grandad
PxPf | grandmother grandma granny
PxPx | grandparent grandparents
PxPxPm | greatgrandfather greatgrandpa
PxPxPf | greatgrandmother greatgrandma
PxPxPxPm | greatgreatgrandfather
PxPxPxPf | greatgreatgrandmother
Bm | brother brothers
Bf | sister sisters
Bx | sibling siblings
Cm | son sons
Cf | daughter daughters
Cx | child kid children kids
CxCm | grandson
CxCf | granddaughter
CxCx | grandchild grandchildren grandkids
CxCxCm | greatgrandson
CxCxCf | greatgranddaughter
CxCxCx | greatgrandchild greatgrandchildren
Sm | husband
Sf | wife
Sx | spouse
PxBm | uncle
PxBf | aunt auntie aunty
PxPxBm | greatuncle granduncle
PxPxBf | greataunt grandaunt
BxCm | nephew
BxCf | niece
BxCxCm | grandnephew greatnephew
BxCxCf | grandniece greatniece
PxBxCx | cousin
PxPxBxCxCx | secondcousin
SxPm | fatherinlaw
SxPf | motherinlaw
CfSm | soninlaw
CmSf | daughterinlaw
`;
/** «brother-in-law» — и брат супруга, и муж сестры; step-, god-, half-, ex- — не та же родня. */
export const EN_VAGUE = /^(?:(?:brother|sister|cousin|uncle|aunt)inlaw|thirdcousin|(?:step|god|half|foster|ex)(?:father|mother|dad|mom|mum|parent|brother|sister|sibling|son|daughter|child|children|husband|wife)|fianc[eé]e?|relatives?|kin|ancestors?|descendants?)$/u;

/** Турецкие основы: своё родство — с «-m» («annem»), чужое — с окончанием 3-го лица («annemin babası»). */
const TR_ROWS = `
Pf | anne ana
Pm | baba
PfPf | anneanne
PmPf | babaanne
PxPf | büyükanne nine
PxPm | dede büyükbaba
Bx | kardeş
Bm | erkekkardeş abi ağabey
Bf | kızkardeş abla
Cm | oğul oğl
Cf | kız
Cx | çocuk çocuğ evlat evlad çocuklar
CxCx | torun
CxCm | erkektorun
CxCf | kıztorun
Sx | eş
Sm | koca
Sf | karı
PmBm | amca
PfBm | dayı
PmBf | hala
PfBf | teyze
BxCx | yeğen
BxCm | erkekyeğen
BxCf | kızyeğen
PxBxCx | kuzen
SxPf | kayınvalide kaynana kayınanne
SxPm | kayınpeder kaynata kayınbaba
CmSf | gelin
CfSm | damat damad
SmBf | görümce
SfBf | baldız
SxBm | kayınbirader kayınço
SfBfSm | bacanak bacanağ
SmBmSf | elti
CxSxPx | dünür
`;
export const TR_VAGUE = /^(?:yenge|enişte|üvey|akraba|süt|vaftiz|nişanlı)(?:\p{L}{0,6})$/u;

const KO_ROWS = `
Pf | 어머니 어머님 엄마 모친
Pm | 아버지 아버님 아빠 부친
PxPf | 할머니 할머님
PxPm | 할아버지 할아버님
PfPf | 외할머니 외할머님
PfPm | 외할아버지 외할아버님
PmPf | 친할머니
PmPm | 친할아버지
PxPxPf | 증조할머니 증조모
PxPxPm | 증조할아버지 증조부
PxPxPxPf | 고조할머니 고조모
PxPxPxPm | 고조할아버지 고조부
Bm | 형 형님 오빠 남동생 오라버니
Bf | 누나 누님 언니 여동생
Bx | 동생 형제 자매 남매
Cm | 아들
Cf | 딸
Cx | 자녀 자식 아이 아이들 애들 자녀들
CxCm | 손자
CxCf | 손녀
CxCx | 손주
CfCm | 외손자
CfCf | 외손녀
CxCxCm | 증손자
CxCxCf | 증손녀
Sm | 남편 신랑
Sf | 아내 부인 집사람 와이프 처
Sx | 배우자
PmBf | 고모
PfBf | 이모
PxBm | 삼촌
PmBm | 친삼촌 숙부 백부 작은아버지 큰아버지
PfBm | 외삼촌
PmBmSf | 숙모 백모 작은어머니 큰어머니
PfBmSf | 외숙모
PmBfSm | 고모부
PfBfSm | 이모부
BxCx | 조카
BxCm | 조카아들
BxCf | 조카딸
PxBxCx | 사촌
SmPf | 시어머니 시어머님 시모
SmPm | 시아버지 시아버님 시부
SfPf | 장모 장모님
SfPm | 장인 장인어른
CmSf | 며느리
CfSm | 사위
BmSf | 형수 제수 올케
BfSm | 매형 형부 매부 제부 매제 자형
SfBm | 처남
SfBf | 처제 처형
SmBm | 시동생 시숙 시아주버니
SmBf | 시누이 시누
CxSxPx | 사돈
`;
export const KO_VAGUE = /^(?:(?:새|의붓|양|수양)(?:어머니|아버지|엄마|아빠|아들|딸|형제|자매|동생|부모)|대부|대모|친척|동서|약혼자|약혼녀|조상|후손)$/u;

export interface Word {
  steps: string;
  /** может стоять главным словом («дочь …») */
  n: boolean;
  /** может отвечать на «чей» («… брата») */
  g: boolean;
}

const norm = (w: string) => w.replace(/ё/g, "е");

function table(rows: string): Map<string, Word[]> {
  const out = new Map<string, Word[]>();
  for (const row of rows.trim().split("\n")) {
    const [steps, nom, gen] = row.split("|").map((x) => x.trim());
    const add = (w: string, k: "n" | "g") => {
      const list = out.get(w) ?? [];
      const same = list.find((x) => x.steps === steps);
      if (same) same[k] = true;
      else list.push({ steps: steps!, n: k === "n", g: k === "g" });
      out.set(w, list);
    };
    for (const w of nom!.split(/\s+/)) add(norm(w), "n");
    for (const w of (gen ?? "").split(/\s+/).filter(Boolean)) add(norm(w), "g");
  }
  return out;
}

export const CYR = table(CYR_ROWS);
export const EN = table(EN_ROWS);
export const KO = table(KO_ROWS);
/** Основы — длинные раньше: «балалар» прежде «бала». */
const stems = (rows: string) => [...table(rows)].map(([w, [x]]) => [w, x!.steps] as const).sort((a, b) => b[0].length - a[0].length);
export const KK = stems(KK_ROWS);
export const TR = stems(TR_ROWS);
