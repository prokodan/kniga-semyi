// Запасные портретные картинки сказок (#475, docs/v2/TALES.md §4.5): акварельные SVG 1024×1536 в духе TALE_STYLE — без текста,
// герои и главное — в средней трети, верхняя четверть и нижняя треть — спокойный фон под название и текст страницы.
// Ставятся, когда художник недоступен (как fixtures/sample/tale-art.ts у квадратной сказки 1.0), и в заглушке ИИ (mock):
// e2e и снимки PDF видят страницу такой, какой её увидит семья. Только простые фигуры — их разбирает и PDF (tale-svg.tsx).
// Рисуются кодом, без сети и без ИИ; набор — 10 сцен одной сказки (степь, перелёт, зима, весна), по кругу.

const W = 1024;
const H = 1536;

interface Palette {
  sky: string;
  glow: string;
  sun: string;
  far: string;
  mid: string;
  near: string;
}

const DAWN: Palette = { sky: "#f6dcc0", glow: "#fbe9d2", sun: "#f2b574", far: "#d9c3a0", mid: "#cdb37c", near: "#b99a5e" };
const DAY: Palette = { sky: "#cfe3ea", glow: "#e6f1f1", sun: "#f6d98a", far: "#b9cfae", mid: "#a8c08e", near: "#8fae78" };
const DUSK: Palette = { sky: "#e8c9c4", glow: "#f4dfd2", sun: "#e98f6b", far: "#b7a4b4", mid: "#a58e8a", near: "#8c7a6a" };
const NIGHT: Palette = { sky: "#3c4a6b", glow: "#55648a", sun: "#f3ecd2", far: "#33405c", mid: "#2c3850", near: "#263044" };
const WINTER: Palette = { sky: "#dfe7ee", glow: "#eef3f6", sun: "#f5efe0", far: "#cfd9e2", mid: "#e6ecf0", near: "#f4f6f7" };
const SPRING: Palette = { sky: "#d6ebe2", glow: "#eaf5ee", sun: "#f7e39a", far: "#b5d6b0", mid: "#9fcb97", near: "#86b97f" };

function frame(body: string, sky: string): string {
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}">
<defs>
<filter id="wc" x="-10%" y="-10%" width="120%" height="120%">
<feTurbulence type="fractalNoise" baseFrequency="0.03" numOctaves="3" seed="11" result="n"/>
<feDisplacementMap in="SourceGraphic" in2="n" scale="16" result="d"/>
<feGaussianBlur in="d" stdDeviation="1.4"/>
</filter>
<filter id="paper"><feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves="2" seed="5"/><feColorMatrix values="0 0 0 0 0.45 0 0 0 0 0.36 0 0 0 0 0.25 0 0 0 0.07 0"/></filter>
</defs>
<rect width="${W}" height="${H}" fill="${sky}"/>
<g filter="url(#wc)" opacity="0.94">${body}</g>
<rect width="${W}" height="${H}" filter="url(#paper)"/>
</svg>`;
}

/** Небо, светило и три гряды холмов; низ — ровный луг / снег под текст. */
function land(p: Palette, sunX: number, sunY: number, sunR = 96): string {
  return `<rect width="${W}" height="620" fill="${p.glow}" opacity="0.55"/>
<circle cx="${sunX}" cy="${sunY}" r="${sunR * 1.7}" fill="${p.sun}" opacity="0.22"/>
<circle cx="${sunX}" cy="${sunY}" r="${sunR}" fill="${p.sun}" opacity="0.9"/>
<path d="M0 700 Q200 610 420 680 T820 650 T1024 690 L1024 1536 L0 1536 Z" fill="${p.far}"/>
<path d="M0 840 Q260 760 520 830 T1024 800 L1024 1536 L0 1536 Z" fill="${p.mid}"/>
<path d="M0 1010 Q300 950 600 1000 T1024 990 L1024 1536 L0 1536 Z" fill="${p.near}"/>`;
}

const cloud = (x: number, y: number, s = 1, o = 0.75) =>
  `<ellipse cx="${x}" cy="${y}" rx="${120 * s}" ry="${36 * s}" fill="#ffffff" opacity="${o}"/><ellipse cx="${x - 60 * s}" cy="${y + 14 * s}" rx="${80 * s}" ry="${28 * s}" fill="#ffffff" opacity="${o}"/><ellipse cx="${x + 70 * s}" cy="${y + 12 * s}" rx="${90 * s}" ry="${30 * s}" fill="#ffffff" opacity="${o}"/>`;

/** Журавлик: тело-капля, шея, красная шапочка, длинные ноги. dir = 1 смотрит вправо. */
function crane(x: number, y: number, s: number, dir: 1 | -1 = 1, scarf = "#5c7fa8"): string {
  const k = (n: number) => x + n * s * dir;
  const v = (n: number) => y + n * s;
  return `<path d="M${k(-70)} ${v(10)} Q${k(-20)} ${v(-60)} ${k(60)} ${v(-10)} Q${k(20)} ${v(60)} ${k(-70)} ${v(10)} Z" fill="#e9e6df"/>
<path d="M${k(-70)} ${v(10)} Q${k(-110)} ${v(-10)} ${k(-130)} ${v(30)} Q${k(-95)} ${v(30)} ${k(-70)} ${v(10)} Z" fill="#5d5a57"/>
<path d="M${k(48)} ${v(-12)} Q${k(70)} ${v(-90)} ${k(64)} ${v(-150)}" stroke="#e9e6df" stroke-width="${22 * s}" fill="none" stroke-linecap="round"/>
<circle cx="${k(64)}" cy="${v(-160)}" r="${26 * s}" fill="#efece6"/>
<circle cx="${k(60)}" cy="${v(-178)}" r="${13 * s}" fill="#c8523c"/>
<circle cx="${k(73)}" cy="${v(-163)}" r="${4 * s}" fill="#3b2e28"/>
<path d="M${k(86)} ${v(-160)} L${k(140)} ${v(-150)} L${k(86)} ${v(-146)} Z" fill="#d8a24a"/>
<path d="M${k(46)} ${v(-70)} Q${k(64)} ${v(-56)} ${k(84)} ${v(-72)}" stroke="${scarf}" stroke-width="${14 * s}" fill="none" stroke-linecap="round"/>
<path d="M${k(-10)} ${v(40)} L${k(-14)} ${v(150)} M${k(20)} ${v(40)} L${k(26)} ${v(150)}" stroke="#7a5a44" stroke-width="${7 * s}" fill="none" stroke-linecap="round"/>`;
}

/** Летящая птица вдали — галочка. */
const bird = (x: number, y: number, s = 1, c = "#5d5a57") =>
  `<path d="M${x - 46 * s} ${y} Q${x - 20 * s} ${y - 30 * s} ${x} ${y} Q${x + 20 * s} ${y - 30 * s} ${x + 46 * s} ${y}" stroke="${c}" stroke-width="${8 * s}" fill="none" stroke-linecap="round"/>`;

/** Сурок-сосед: бурый столбик с добрым лицом. */
function marmot(x: number, y: number, s: number): string {
  return `<path d="M${x - 60 * s} ${y + 150 * s} Q${x - 70 * s} ${y - 20 * s} ${x} ${y - 40 * s} Q${x + 70 * s} ${y - 20 * s} ${x + 60 * s} ${y + 150 * s} Z" fill="#a9825a"/>
<ellipse cx="${x}" cy="${y + 70 * s}" rx="${34 * s}" ry="${56 * s}" fill="#e2c9a1"/>
<circle cx="${x - 38 * s}" cy="${y - 44 * s}" r="${14 * s}" fill="#8f6c49"/><circle cx="${x + 38 * s}" cy="${y - 44 * s}" r="${14 * s}" fill="#8f6c49"/>
<circle cx="${x - 20 * s}" cy="${y}" r="${6 * s}" fill="#3b2e28"/><circle cx="${x + 20 * s}" cy="${y}" r="${6 * s}" fill="#3b2e28"/>
<ellipse cx="${x}" cy="${y + 18 * s}" rx="${10 * s}" ry="${7 * s}" fill="#6b4a36"/>
<path d="M${x - 16 * s} ${y + 32 * s} Q${x} ${y + 46 * s} ${x + 16 * s} ${y + 32 * s}" stroke="#6b4a36" stroke-width="${5 * s}" fill="none" stroke-linecap="round"/>`;
}

const tree = (x: number, y: number, s: number, crown = "#7fa56b") =>
  `<rect x="${x - 14 * s}" y="${y - 120 * s}" width="${28 * s}" height="${130 * s}" rx="${8 * s}" fill="#8a6a4e"/>
<circle cx="${x}" cy="${y - 190 * s}" r="${96 * s}" fill="${crown}"/><circle cx="${x - 70 * s}" cy="${y - 140 * s}" r="${64 * s}" fill="${crown}" opacity="0.9"/><circle cx="${x + 72 * s}" cy="${y - 146 * s}" r="${68 * s}" fill="${crown}" opacity="0.9"/>`;

const nest = (x: number, y: number, s: number) =>
  `<ellipse cx="${x}" cy="${y}" rx="${150 * s}" ry="${46 * s}" fill="#9a7a52"/><ellipse cx="${x}" cy="${y - 14 * s}" rx="${118 * s}" ry="${28 * s}" fill="#c9a877"/>`;

const pot = (x: number, y: number, s: number) =>
  `<ellipse cx="${x}" cy="${y}" rx="${80 * s}" ry="${24 * s}" fill="#5f5650"/><path d="M${x - 80 * s} ${y} Q${x - 70 * s} ${y + 90 * s} ${x} ${y + 96 * s} Q${x + 70 * s} ${y + 90 * s} ${x + 80 * s} ${y} Z" fill="#756a62"/>
<path d="M${x - 26 * s} ${y - 30 * s} q-18 -44 0 -84 M${x + 26 * s} ${y - 30 * s} q18 -44 0 -84" stroke="#ffffff" stroke-width="${9 * s}" fill="none" stroke-linecap="round" opacity="0.7"/>`;

const reeds = (x: number, y: number, n: number, c = "#7f9a63") =>
  Array.from({ length: n }, (_, i) => `<path d="M${x + i * 26} ${y} q${(i % 2 ? 1 : -1) * 14} -70 ${(i % 3) * 6} -${120 + (i % 4) * 22}" stroke="${c}" stroke-width="7" fill="none" stroke-linecap="round"/>`).join("");

const flowers = (y: number, c: string) =>
  Array.from({ length: 9 }, (_, i) => `<circle cx="${70 + i * 112 + (i % 2) * 30}" cy="${y + (i % 3) * 34}" r="11" fill="${c}" opacity="0.85"/>`).join("");

const stars = () =>
  Array.from({ length: 16 }, (_, i) => `<circle cx="${60 + ((i * 197) % 920)}" cy="${50 + ((i * 131) % 420)}" r="${3 + (i % 3)}" fill="#f6efd8" opacity="0.9"/>`).join("");

const snow = () =>
  Array.from({ length: 22 }, (_, i) => `<circle cx="${40 + ((i * 173) % 950)}" cy="${60 + ((i * 211) % 980)}" r="${4 + (i % 3) * 2}" fill="#ffffff" opacity="0.85"/>`).join("");

const river = (c = "#a9cbd6") =>
  `<path d="M-20 1080 Q260 1010 520 1080 T1044 1050 L1044 1190 Q760 1230 500 1180 T-20 1210 Z" fill="${c}" opacity="0.9"/>`;

const feather = (x: number, y: number, s: number) =>
  `<path d="M${x} ${y} Q${x + 60 * s} ${y - 90 * s} ${x + 20 * s} ${y - 190 * s} Q${x - 40 * s} ${y - 90 * s} ${x} ${y} Z" fill="#f1eee8"/><path d="M${x} ${y + 30 * s} L${x + 16 * s} ${y - 170 * s}" stroke="#8a7a6a" stroke-width="${5 * s}" fill="none" stroke-linecap="round"/>`;

/** 10 сцен: гнездо у родной реки → дорога → новая степь и соседи → зима и похлёбка → одно пёрышко на двоих → весна и большой стол. */
export const TALE_ART_PORTRAIT: readonly string[] = [
  // 0. Утро у родной реки: гнездо, журавлёнок и мама
  frame(`${land(DAWN, 760, 300)}${cloud(260, 210, 0.9)}${river("#bcd3d6")}${nest(500, 930, 1.1)}${crane(430, 820, 1.25, 1)}${crane(640, 860, 0.7, -1, "#c8523c")}${reeds(60, 1090, 5)}${reeds(820, 1100, 5)}`, DAWN.sky),
  // 1. Пора в дорогу: стая поднимается над холмами
  frame(`${land(DAY, 220, 260, 84)}${cloud(720, 240, 1)}${bird(380, 520, 1.5)}${bird(520, 470, 1.8)}${bird(670, 520, 1.5)}${bird(450, 600, 1.2)}${bird(600, 610, 1.2)}${crane(512, 900, 0.9, 1)}`, DAY.sky),
  // 2. Долгий путь: вечер, ветер, двое летят рядом
  frame(`${land(DUSK, 800, 420, 110)}${cloud(300, 300, 1.1, 0.5)}${cloud(700, 620, 0.8, 0.4)}${bird(430, 700, 2.4, "#4a4350")}${bird(610, 780, 1.8, "#4a4350")}`, DUSK.sky),
  // 3. Новая степь: добрые соседи-сурки встречают
  frame(`${land(DAY, 780, 280)}${cloud(280, 230, 1)}${marmot(300, 880, 1.15)}${marmot(450, 930, 0.8)}${crane(700, 880, 1.15, -1)}<ellipse cx="520" cy="1060" rx="60" ry="20" fill="#e7c38a"/><ellipse cx="520" cy="1046" rx="60" ry="20" fill="#efd19c"/>`, DAY.sky),
  // 4. Гнездо на новом месте: дерево и дом
  frame(`${land(SPRING, 240, 300, 88)}${cloud(730, 260, 0.9)}${tree(520, 960, 1.5)}${nest(520, 700, 0.55)}${crane(760, 930, 0.8, -1)}`, SPRING.sky),
  // 5. Зима: снег, тёплая похлёбка
  frame(`${land(WINTER, 760, 300, 80)}${snow()}${pot(512, 880, 1.3)}${crane(300, 880, 1, 1)}${crane(740, 900, 0.75, -1, "#c8523c")}`, WINTER.sky),
  // 6. Одно пёрышко на двоих
  frame(`${land(DAWN, 250, 320, 80)}${cloud(720, 240, 0.9)}${feather(512, 900, 1.6)}${crane(310, 900, 0.95, 1)}${crane(720, 900, 0.95, -1, "#c8523c")}`, DAWN.sky),
  // 7. Ночь: звёзды и умение ждать
  frame(`${land(NIGHT, 780, 290, 70)}${stars()}${nest(512, 960, 1.1)}${crane(470, 850, 1.1, 1)}`, NIGHT.sky),
  // 8. Весна: вся стая вместе
  frame(`${land(SPRING, 770, 280)}${cloud(260, 220, 1)}${flowers(1040, "#e9a3a0")}${crane(250, 900, 0.9, 1)}${crane(430, 930, 0.7, 1, "#c8523c")}${crane(640, 900, 1, -1)}${crane(820, 940, 0.65, -1, "#7fa56b")}`, SPRING.sky),
  // 9. Сегодня: большое дерево и те, кто слушает сказку
  frame(`${land(DUSK, 240, 330, 96)}${cloud(700, 250, 0.9, 0.5)}${tree(700, 980, 1.6, "#8fae78")}${crane(380, 900, 1.2, 1)}${crane(560, 950, 0.6, -1, "#c8523c")}${crane(250, 960, 0.55, 1, "#7fa56b")}`, DUSK.sky),
];

/** Обложка: герой под большим небом (верхняя треть — под название). */
export const TALE_COVER_PORTRAIT: string = frame(
  `${land(DAWN, 512, 560, 150)}${bird(300, 470, 1.2)}${bird(730, 430, 1.4)}${river("#bcd3d6")}${crane(512, 900, 1.6, 1)}${reeds(70, 1100, 6)}${reeds(800, 1100, 6)}`,
  DAWN.sky,
);

// ---------------- «История для самых маленьких»: люди ----------------

/** Простое доброе лицо: круг, точки-глаза, улыбка (как в fixtures/sample/tale-art.ts). */
function face(cx: number, cy: number, r: number, skin = "#f1c9a5"): string {
  return `<circle cx="${cx}" cy="${cy}" r="${r}" fill="${skin}"/>
<circle cx="${cx - r * 0.35}" cy="${cy - r * 0.1}" r="${r * 0.08}" fill="#4a3a30"/>
<circle cx="${cx + r * 0.35}" cy="${cy - r * 0.1}" r="${r * 0.08}" fill="#4a3a30"/>
<path d="M${cx - r * 0.3} ${cy + r * 0.3} Q${cx} ${cy + r * 0.55} ${cx + r * 0.3} ${cy + r * 0.3}" stroke="#a0523d" stroke-width="${r * 0.08}" fill="none" stroke-linecap="round"/>`;
}

function person(x: number, y: number, s: number, coat: string, hair = "#2f2622"): string {
  return `<path d="M${x - 78 * s} ${y + 230 * s} Q${x} ${y - 120 * s} ${x + 78 * s} ${y + 230 * s} Z" fill="${coat}"/>
<circle cx="${x}" cy="${y - 4 * s}" r="${52 * s}" fill="${hair}"/>
${face(x, y + 14 * s, 46 * s)}`;
}

const house = (x: number, y: number, s: number) =>
  `<rect x="${x - 150 * s}" y="${y - 150 * s}" width="${300 * s}" height="${160 * s}" fill="#e9dcc3"/>
<path d="M${x - 180 * s} ${y - 150 * s} L${x} ${y - 270 * s} L${x + 180 * s} ${y - 150 * s} Z" fill="#b9825c"/>
<rect x="${x - 40 * s}" y="${y - 90 * s}" width="${70 * s}" height="${100 * s}" rx="${8 * s}" fill="#8a6a4e"/>
<rect x="${x + 60 * s}" y="${y - 100 * s}" width="${60 * s}" height="${54 * s}" rx="${6 * s}" fill="#f6d98a"/>`;

/** 4 сцены демо-сказки «Мальчик, который умел ждать»: степь и соседи → зима и кукси → одна тетрадь на двоих → весенний стол. */
export const LITTLE_ART_PORTRAIT: readonly string[] = [
  frame(
    `${land(DAWN, 770, 300)}${cloud(260, 220, 0.9)}${house(240, 800, 0.8)}${person(430, 700, 1.05, "#7a8f6a")}${person(560, 760, 0.72, "#b8402f")}${person(330, 780, 0.66, "#6f7fa0")}${person(760, 700, 1.05, "#9a6b4a", "#3b2e28")}<ellipse cx="655" cy="900" rx="46" ry="18" fill="#e7c38a"/><ellipse cx="655" cy="886" rx="46" ry="18" fill="#efd19c"/>`,
    DAWN.sky,
  ),
  frame(
    `${land(WINTER, 250, 300, 76)}${snow()}${house(760, 820, 0.9)}${pot(512, 900, 1.15)}${person(300, 690, 1, "#7a8f6a")}${person(170, 800, 0.6, "#b8402f")}${person(690, 800, 0.6, "#6f7fa0")}${person(820, 830, 0.52, "#c98f6a")}`,
    WINTER.sky,
  ),
  frame(
    `${land(DAY, 780, 290, 84)}${cloud(280, 230, 1)}${tree(180, 960, 1.2)}<rect x="330" y="860" width="380" height="26" rx="10" fill="#9a7a52"/><rect x="430" y="820" width="180" height="44" rx="6" fill="#fbf7f0"/><path d="M520 820 L520 864" stroke="#c9bfb4" stroke-width="4" fill="none"/>${person(400, 640, 0.95, "#6f7fa0")}${person(640, 640, 0.95, "#b8402f")}`,
    DAY.sky,
  ),
  frame(
    `${land(SPRING, 250, 300, 90)}${cloud(720, 240, 0.9)}${flowers(1050, "#e9a3a0")}<ellipse cx="512" cy="900" rx="300" ry="50" fill="#b9825c"/><ellipse cx="512" cy="884" rx="300" ry="50" fill="#d9b27c"/><circle cx="400" cy="880" r="26" fill="#fbf7f0"/><circle cx="512" cy="872" r="32" fill="#f4e3c0"/><circle cx="630" cy="880" r="26" fill="#fbf7f0"/>${person(250, 640, 0.95, "#8a8f9a", "#b8b2aa")}${person(430, 620, 0.7, "#b8402f")}${person(600, 620, 0.7, "#6f7fa0")}${person(780, 640, 0.95, "#7a8f6a")}`,
    SPRING.sky,
  ),
];

/** Картинка набора по номеру страницы (по кругу). little — сцены с людьми («для самых маленьких»), иначе — сказочные. */
export function portraitArt(page: number, little = false): string {
  const set = little ? LITTLE_ART_PORTRAIT : TALE_ART_PORTRAIT;
  return set[((page % set.length) + set.length) % set.length]!;
}
