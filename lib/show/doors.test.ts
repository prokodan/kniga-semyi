// Ф3, сторож закрытого показа: каждый вход центров и Рода спрашивает общую проверку (lib/centers/shown.ts, lib/rod/shown.ts,
// права lib/authz, планшет).
// Новая страница, ручка, действие, письмо или задание без проверки — тест падает. Решение о показе живёт только в lib/show.
import { readdirSync, readFileSync, statSync } from "node:fs";
import { dirname, join, relative } from "node:path";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..", "..");

/** Код без комментариев: имя проверки в пояснении — не проверка. */
const code = (file: string): string =>
  readFileSync(join(ROOT, file), "utf8")
    .replace(/\/\*[\s\S]*?\*\//g, "")
    .replace(/(^|[^:"'`])\/\/.*$/gm, "$1");

function files(dir: string): string[] {
  return readdirSync(join(ROOT, dir)).flatMap((name) => {
    if (name === "node_modules" || name.startsWith(".")) return [];
    const p = join(ROOT, dir, name);
    if (statSync(p).isDirectory()) return files(relative(ROOT, p));
    return /\.tsx?$/.test(name) && !/\.(test|spec|d)\.tsx?$/.test(name) ? [relative(ROOT, p).split("\\").join("/")] : [];
  });
}
const SOURCES = ["app", "components", "lib"].flatMap(files);
/** Вход: страница, ручка, общая рамка раздела или файл действий. */
const ENTRY = /(^|\/)(page|route|layout|actions|[\w-]*[-_]actions?|[\w-]*[-_]act|act)\.tsx?$/;

// ——— страницы, ручки и действия ———

const CENTER_DIRS = ["app/center/", "app/kiosk/", "app/api/center/", "app/api/kiosk/", "app/take/", "app/gift/", "app/community/", "app/(centers)/", "app/account/center-access/", "app/account/enter/", "components/center/", "components/kiosk/center/"];
const CENTER_GATE =
  /\b(centersForMe|centerForMe|centerOpen|kioskByCenters|connectShown|checkTabletCode|cabinetShown|cabinetV3|requireOrg|orgVisit|requireTablet|kioskNow|kioskEntry|requireCenter|requireCenterApi|requireKiosk|requireKioskApi|centerPage|openLink|LinkPage)\b/;
/** Вход без проверки — только с причиной. */
const CENTER_FREE: Record<string, string> = {
  "app/api/center/login/route.ts": "общий PIN АКНЦ: открывает только АКНЦ, пока он не переведён (pinLoginOpen)",
  "app/api/kiosk/login/route.ts": "общий PIN киоска АКНЦ: то же правило",
  "app/api/kiosk/logout/route.ts": "выход: только стирает cookie",
};

describe("входы центров", () => {
  const entries = SOURCES.filter((f) => ENTRY.test(f) && CENTER_DIRS.some((d) => f.startsWith(d)));

  it("каждая страница, ручка и действие спрашивает проверку показа", () => {
    expect(entries.length).toBeGreaterThan(40); // разбор файлов работает
    const open = entries.filter((f) => !(f in CENTER_FREE) && !CENTER_GATE.test(code(f)));
    expect(open, "добавьте centersForMe / centerForMe / requireOrg / requireTablet или причину в CENTER_FREE").toEqual([]);
  });

  it("исключения не устарели", () => {
    for (const f of Object.keys(CENTER_FREE)) expect(entries, f).toContain(f);
  });
});

// ——— «включён ли флаг» — не проверка показа ———

/** centersOn() говорит только, есть ли таблицы центров. Кто его спрашивает и почему это не вход. */
const FLAG_ONLY: [RegExp, string][] = [
  [/^lib\/db\//, "хранилища: читать ли строки центров; права решены до них"],
  [/^lib\/authz\/server\.ts$/, "сами проверки прав: дальше спрашивают centerOpen и centerForMe"],
  [/^lib\/centers\/(shown|row|members|memory-rows|second-book|lock|title|support|events|print-price)\.ts$/, "данные центра; где решается доступ — рядом centerOpen, centerForMe или newRules"],
  [/^(lib\/centers\/moved\.ts|app\/kiosk\/moved\/route\.ts)$/, "#1819: куда уехал центр; открыт ли он там — решает centerOpen нового региона"],
  [/^lib\/centers\/kiosk\/(tablet|connect)\.ts$/, "проверки планшета: дальше спрашивают centerOpen"],
  [/^lib\/centers\/jobs\/[\w-]+\.ts$/, "фоновые задания: список с причинами ниже"],
  [/^lib\/community\/server\.ts$/, "скидка общины: дальше спрашивает centerOpen"],
  [/^lib\/payments\/server\.ts$/, "какие заказы уже связаны с центром"],
  [/^app\/admin\//, "админка: права сотрудников, чужих там нет"],
  [/^app\/api\/center\/(_lib\/session|login\/route)\.ts$/, "прежний вход АКНЦ"],
  [/^app\/api\/kiosk\/(_lib\/store|login\/route|tablet\/pair\/route)\.ts$/, "прежний киоск АКНЦ; подключение планшета проверяет сам код"],
  [/^app\/\(auth\)\/login\/page\.tsx$/, "куда вести после входа: /account/enter спрашивает centersForMe"],
  [/^app\/\(family\)\/start\/page\.tsx$/, "читает ссылку центра; можно ли по ней — решает entryLink"],
  [/^app\/api\/families\/route\.ts$/, "то же для ручки: чужая ссылка — отказ, а не обычная книга"],
];

describe("centersOn() не заменяет проверку", () => {
  it("спрашивают только места с причиной", () => {
    const users = SOURCES.filter((f) => /\bcentersOn\(\)/.test(code(f)));
    expect(users.length).toBeGreaterThan(20);
    expect(users.filter((f) => !FLAG_ONLY.some(([re]) => re.test(f)))).toEqual([]);
  });

  it("флаг centers_v1 напрямую читают только lib/centers/on.ts и правило меток книги АКНЦ", () => {
    expect(SOURCES.filter((f) => /\bflag\(\s*["']centers_v1["']/.test(code(f))).sort()).toEqual(["lib/centers/on.ts", "lib/source-flag.ts"]);
  });

  it("список показа читают только lib/show, проверки и его страница", () => {
    const users = SOURCES.filter((f) => /from "(@\/lib\/show|\.\.?(\/\.\.)*\/show)\/(server|state)"/.test(code(f)));
    expect(users.filter((f) => !/^(app\/admin\/show\/|lib\/show\/|lib\/centers\/(shown|old-cabinet)\.ts$|lib\/rod\/shown\.ts$)/.test(f))).toEqual([]);
  });
});

// ——— письма и фоновые задания ———

/** Кто отправляет письма центров и чем проверен получатель. */
const LETTERS: Record<string, RegExp> = {
  "lib/centers/apply.ts": /\bcenterMayMail\(/,
  "lib/centers/access-request.ts": /\bcenterMayMailOwner\(/,
  "lib/centers/mail-account.ts": /\bcenterMayMail\(/,
};
/** Адрес набрал человек, которому центры уже показаны (руководитель в кабинете): письмо со ссылкой, а ссылку проверяет сама страница. */
const TYPED: Record<string, string> = {
  "lib/centers/people.ts": "приглашение сотрудника",
  "lib/centers/handover.ts": "ссылка «забрать книгу» на адрес, который назвала семья",
  "lib/print/partner/invites.ts": "приглашение в типографию: письмо не о центре, вход закрыт флагом print_partners_v1, адрес набрал её руководитель или наша команда",
  "lib/print/settle/mail.ts": "письма типографии о её заказах: письмо не о центре, флаг print_partners_v1, адрес — аккаунт сотрудника типографии",
};

const JOBS: Record<string, string> = {
  "balance-check.ts": "сверка: только читает и пишет нам в бот",
  "charge.ts": "списывает уже начатые книги; письма проходят проверку получателя",
  "elders.ts": "удаляет старые имена и просроченные просьбы; письма проходят проверку получателя",
  "handover.ts": "гасит просроченные коды; письма проходят проверку получателя",
  "index.ts": "список заданий",
  "leave.ts": "только работающие центры (onlyOpen)",
  "night.ts": "только работающие центры (onlyOpen)",
};

describe("письма и задания центров", () => {
  it("письмо центра уходит только из известных мест", () => {
    const senders = SOURCES.filter((f) => !f.startsWith("lib/mail/") && /\bsendCenterMail\b/.test(code(f).replace(/type(of)? sendCenterMail/g, "")));
    const known = [...Object.keys(LETTERS), ...Object.keys(TYPED)];
    expect(senders.filter((f) => !known.includes(f))).toEqual([]);
    for (const [f, check] of Object.entries(LETTERS)) expect(code(f), f).toMatch(check);
  });

  it("новое задание — с решением, что оно делает с закрытым центром", () => {
    const jobs = files("lib/centers/jobs").map((f) => f.replace("lib/centers/jobs/", ""));
    expect(jobs.sort()).toEqual(Object.keys(JOBS).sort());
    for (const f of ["leave.ts", "night.ts"]) expect(code(`lib/centers/${f === "leave.ts" ? "leave.ts" : "jobs/night.ts"}`), f).toMatch(/\bonlyOpen\(/);
  });
});

// ——— Род ———

const ROD_DIRS = ["app/account/rod/", "app/rod/"];
/** bookOf, gate и press — общая рамка экранов и действий Рода; внутри них rodScreens (проверено ниже). */
const ROD_GATE = /\b(rodForMe|rodScreens|rodActor|rodShownTo|bookOf|gate|press)\(/;
/** Страницы вне папок Рода, где Род показывают или упоминают. */
const ROD_ELSEWHERE = [
  "app/account/page.tsx",
  "app/account/transfer/[secret]/page.tsx",
  "app/(family)/start/page.tsx",
  "app/(family)/f/[token]/tree/page.tsx",
  "app/(family)/f/[token]/tree/rod-actions.ts",
  "lib/account/rod-add.ts",
  "lib/authz/server.ts",
];
/** rodBuilt() говорит только, собран ли Род на этом сайте. Кто его спрашивает и почему это не вход. */
const ROD_BUILT: [RegExp, string][] = [
  [/^lib\/rod\/(shown|service|hints|requests)\.ts$/, "сами службы: дальше каждая спрашивает rodOpenNow или право владельца"],
  [/^lib\/tree\/rod-layer\.ts$/, "расчёт линии предка для служб; слой человеку — через rodActor и rodShownTo"],
  [/^lib\/payments\/rod\/server\.ts$/, "учёт оплат; скидку и зачёт решает rodOpenNow"],
  [/^app\/admin\//, "админка: права сотрудников, чужих там нет"],
  [/^app\/rod\/\[token\]\/(page|actions)\.tsx?$/, "ссылка: флаг выключен — 404, закрыта — «ссылка не работает» (rodScreens)"],
  [/^app\/\(family\)\/f\/\[token\]\/tree\/page\.tsx$/, "закрытие слоя в адресе; сам слой — rodForMe"],
];
/** Служба Рода без проверки «кто пришёл»: служебные шаги, которые обязаны идти у всех, и кто за проверкой уже стоит. */
const ROD_SERVICE: [RegExp, string][] = [
  [/^app\/account\/rod\//, "экраны и действия Рода: rodScreens"],
  [/^app\/\(family\)\/f\/\[token\]\/tree\/rod(-actions)?\.ts$/, "слой и карточка: rodForMe на странице, rodActor в действии"],
  [/^app\/account\/transfer\/\[secret\]\/page\.tsx$/, "строка о Роде при передаче книги: rodForMe"],
  [/^lib\/account\/rod-(add|view)\.ts$/, "плашка «добавить в Род»: rodForMe; вид приходит с экранов Рода"],
  [/^lib\/tree\/rod-layer\.ts$/, "слой: rodActor"],
  [/^lib\/rod\//, "сама служба"],
  [/^lib\/mail\/rod\/server\.ts$/, "письма: rodOpenNow для обеих семей"],
  [/^lib\/payments\/(service|rod\/testing)\.ts$/, "скидка и зачёт: rodOpenNow"],
  [/^lib\/(auth\/server|centers\/handover|jobs\/registry|jobs\/cabinet\/server|regions\/move\/(server|rod))\.ts$/, "служебное: книгу передали, удалили, перевезли, запрос устарел"],
  [/^lib\/db\/rod\//, "хранилище"],
];

describe("входы Рода", () => {
  const entries = SOURCES.filter((f) => ENTRY.test(f) && ROD_DIRS.some((d) => f.startsWith(d)));

  it("каждая страница и действие спрашивает проверку показа", () => {
    expect(entries.length).toBeGreaterThan(9);
    const open = [...entries, ...ROD_ELSEWHERE].filter((f) => !ROD_GATE.test(code(f)));
    expect(open, "добавьте rodForMe / rodScreens / rodActor").toEqual([]);
    for (const f of ["_lib/act.ts", "_lib/desk.ts"]) expect(code(`app/account/rod/${f}`), f).toMatch(/\bawait rodScreens\(\)/);
    expect(code("app/account/rod/_lib/server.ts")).toMatch(/\bawait rodForMe\(\)/);
  });

  it("флаги rod_v1 и rod_discount читает только lib/rod/shown.ts, обход ответа юриста — ещё задание писем", () => {
    expect(SOURCES.filter((f) => /\bflag\(\s*["']rod_(v1|discount)["']/.test(code(f)))).toEqual(["lib/rod/shown.ts"]);
    expect(SOURCES.filter((f) => /\bflagBeforeLegal\(/.test(code(f))).sort()).toEqual(["lib/flags/index.ts", "lib/jobs/registry.ts", "lib/rod/shown.ts"]);
  });

  it("rodBuilt() не заменяет проверку, службу Рода берут только места с причиной", () => {
    const only = (re: RegExp, known: [RegExp, string][]) => {
      const users = SOURCES.filter((f) => re.test(code(f)));
      expect(users.length).toBeGreaterThan(5);
      expect(users.filter((f) => !known.some(([k]) => k.test(f)))).toEqual([]);
    };
    only(/\brod(Discount)?Built\(\)/, ROD_BUILT);
    only(/["']@\/lib\/rod\/(service|hints)["']|\brodService\(/, ROD_SERVICE);
  });

  it("служба, подсказки, скидки и письма получают список: без него открыто всем", () => {
    for (const f of ["lib/rod/service.ts", "lib/rod/hints.ts", "lib/payments/rod/server.ts", "lib/mail/rod/server.ts"]) expect(code(f), f).toMatch(/\bopen: rodOpenNow\b/);
  });
});
