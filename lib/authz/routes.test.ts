// S1в, сторож AUTH.md §10 п. 1: у каждой ручки app/api/** есть проверка прав — через lib/authz (requireFamily, requireActor,
// проверки центра / киоска / админки) или явная запись в списках ниже с причиной. Новая ручка без проверки и без записи —
// тест падает. Цель А3-3/4 и S3a: список DOMAIN пустеет (токен семьи проверяет authz, а не lib/interview и lib/pipeline).
import { readdirSync, readFileSync, statSync } from "node:fs";
import { join, relative } from "node:path";
import { describe, expect, it } from "vitest";

const ROOT = join(__dirname, "..", "..");
const API = join(ROOT, "app", "api");

function routes(dir: string): string[] {
  return readdirSync(dir).flatMap((name) => {
    const p = join(dir, name);
    if (statSync(p).isDirectory()) return routes(p);
    return name === "route.ts" ? [relative(ROOT, p).split("\\").join("/")] : [];
  });
}

/** Проверка через lib/authz — видна по вызову. */
const AUTHZ: [string, RegExp][] = [
  ["семья: requireFamily / requireFamilyActor / requireFamilyDanger / requireFamilyLink", /\brequireFamily(Actor|Danger|Link)?\(/],
  ["родные: requireKinLink (В2a, только вопрос)", /\brequireKinLink\(/],
  ["центр: requireCenterApi", /\brequireCenterApi\(/],
  ["киоск: requireKioskApi", /\brequireKioskApi\(/],
  ["родной: requireVoiceLink (В2b, только «записать свой голос»)", /\brequireVoiceLink\(/],
  ["центр и планшет: requireOrg / requireTablet, команда: requireOrgsStaff (Ц2)", /\brequire(Org|Tablet|OrgsStaff)\(/],
  ["типография: requirePartner, команда: requirePrintStaff (П0)", /\brequire(Partner|PrintStaff)\(/],
  ["сотрудник: isAdmin / isLab / requireActor", /\b(isAdmin|isLab|requireActor)\(/],
];

/** Фоновые и служебные: общий секрет (system:<задача>, AUTH.md §7 — «без изменений»). */
const SYSTEM = /\bcronAuthorized\(/;

/**
 * Токен семьи проверяет доменный слой (lib/interview, lib/pipeline, lib/voice) — Т9 (#1016 п. 6): список пуст, все 14 ручек
 * идут через lib/authz (requireFamilyLink / requireFamilyActor). Новую ручку сюда не добавлять — добавить проверку.
 */
const DOMAIN: Record<string, string> = {};

/** Свои секреты и подписи (не роль, а канал): вебхуки, бот, обмен расходами ИИ. */
const SECRET: Record<string, string> = {
  "app/api/ai/usage/route.ts": "x-ai-usage-secret = AI_USAGE_SECRET",
  "app/api/telegram/route.ts": "секрет вебхука Telegram",
  "app/api/telegram/notify/route.ts": "BOT_NOTIFY_SECRET из GitHub Actions",
  "app/api/payments/webhook/[provider]/route.ts": "подпись провайдера оплаты",
  "app/api/payments/halyk/pay/route.ts": "S2c-0: запечатанная ссылка (AES-GCM ключом HALYK_CLIENT_SECRET, срок сутки) — страница оплаты Halyk по своему заказу",
  "app/api/payments/halyk/back/route.ts": "S2c-0: запечатанная ссылка возврата со страницы банка — только редирект на свой сайт",
  "app/api/review/route.ts": "x-review-token — ссылка отзыва, своя таблица",
  "app/api/review/check/route.ts": "x-review-token — ссылка проверки, своя таблица",
  "app/api/media/[token]/route.ts": "А4-1: подписанная ссылка на файл (MEDIA_URL_SECRET, срок) — замена ссылки хранилища",
  "app/api/media/upload/[token]/route.ts": "А4-1: подписанная ссылка на загрузку (MEDIA_URL_SECRET, срок); право record — в /api/upload-url",
  "app/api/regions/peer/route.ts": "А6-2 (#1114 п. 1, 4): запрос другого региона — HMAC общего секрета регионов (REGIONS_SECRET, домен peer1), срок 5 мин; только id, названия, роли и число книг",
  "app/api/voices/audio/[familyId]/[id]/route.ts": "В2b: голос родного по QR — подпись ссылки (LISTEN_SECRET, lib/book/qr, ключ voice:<семья>:<id>), как /listen",
  "app/api/regions/index/route.ts": "А2з (#1095): запись глобального индекса из региона — HMAC общего секрета регионов (REGIONS_SECRET), срок подписи 5 мин, идемпотентно",
};

/** Без входа намеренно. */
const PUBLIC: Record<string, string> = {
  "app/api/health/route.ts": "живость; секретов и ПД в ответе нет",
  "app/api/observability/client/route.ts": "Т11: ошибки браузера → Sentry; без SENTRY_DSN сразу 204; только Origin сайта, тело ≤ 8 КБ, лимит, всё обезличивается заново (lib/observability/scrub), токенов и данных семьи на входе нет",
  "app/api/families/route.ts": "создание книги — ссылка выдаётся здесь",
  "app/api/auth/verify/route.ts": "проверка кода (S1б): challenge-cookie браузера",
  "app/api/auth/handoff/route.ts": "А2ж (#1067): билет передачи входа с глобального хоста — AES-GCM, 60 с, одноразовый (новая сессия без last_seen_at), Origin",
  "app/api/auth/google/callback/route.ts": "S1г: возврат с Google — state и nonce из запечатанной cookie ks_google (10 мин, одноразовая), PKCE, id_token по JWKS Google; claim — id книги из той же cookie (ссылку проверил /api/auth/google/start через requireFamilyActor)",
  "app/api/auth/logout/route.ts": "выход: гасит свою сессию",
  "app/api/auth/logout-all/route.ts": "S1в: «Выйти везде» — только сессии своего аккаунта (вход по cookie ks_session, Origin)",
  "app/api/auth/sessions/[id]/route.ts": "S1в: выйти на одном устройстве — только сессия своего аккаунта (вход по cookie, Origin)",
  "app/api/auth/email-change/route.ts": "S1в: смена почты, шаг 1 — вход по cookie, два кода (прежний и новый адрес), лимиты почты и IP",
  "app/api/auth/email-change/confirm/route.ts": "S1в: смена почты, шаг 2 — вход по cookie, заявка привязана к сессии, 5 попыток",
  "app/api/mail/unsubscribe/route.ts": "S4 (#1167): «Отписаться от напоминаний» из письма — ссылка подписана HMAC (AUTH_PEPPER) и подходит только к своему аккаунту; меняет лишь флаг напоминаний, в ответе ни адреса, ни id",
  "app/api/center/login/route.ts": "вход по CENTER_PIN (лимит перебора)",
  "app/api/center/logout/route.ts": "выход",
  "app/api/kiosk/tablet/pair/route.ts": "Ц4: подключить планшет — он ещё ничей; одноразовый код из кабинета на 10 минут, 5 неверных с адреса — пауза; секрет уходит только в HttpOnly-cookie",
  "app/api/kiosk/login/route.ts": "вход по KIOSK_PIN (лимит перебора)",
  "app/api/kiosk/logout/route.ts": "выход",
};

function classify(file: string, src: string): string | null {
  for (const [name, re] of AUTHZ) if (re.test(src)) return `authz: ${name}`;
  if (SYSTEM.test(src)) return "system";
  if (DOMAIN[file]) return `domain: ${DOMAIN[file]}`;
  if (SECRET[file]) return `secret: ${SECRET[file]}`;
  if (PUBLIC[file]) return `public: ${PUBLIC[file]}`;
  return null;
}

describe("сторож: у каждой ручки app/api есть проверка прав (AUTH.md §10 п. 1)", () => {
  const files = routes(API);

  it("ручки найдены", () => {
    expect(files.length).toBeGreaterThan(50);
  });

  it("ни одной ручки без проверки и без записи с причиной", () => {
    const missing = files.filter((f) => classify(f, readFileSync(join(ROOT, f), "utf8")) === null);
    expect(missing, "новая ручка без requireFamily / requireActor: добавь проверку или запись в lib/authz/routes.test.ts").toEqual([]);
  });

  it("списки не устарели: каждая запись — существующая ручка", () => {
    const set = new Set(files);
    const stale = [...Object.keys(DOMAIN), ...Object.keys(SECRET), ...Object.keys(PUBLIC)].filter((f) => !set.has(f));
    expect(stale).toEqual([]);
  });

  it("Т9 (#1016 п. 6): ручки с токеном семьи (x-family-token / familyToken) — через authz, а не доменный слой", () => {
    expect(Object.keys(DOMAIN)).toEqual([]);
    const byToken = files.filter((f) => /x-family-token|\bfamilyToken\(/.test(readFileSync(join(ROOT, f), "utf8")));
    expect(byToken.length).toBeGreaterThan(10);
    const bad = byToken.filter((f) => !(classify(f, readFileSync(join(ROOT, f), "utf8")) ?? "").startsWith("authz: "));
    expect(bad, "ручка читает токен семьи без lib/authz").toEqual([]);
  });

  it("сторож ловит новую ручку без authz: ручка без проверки и без записи — не классифицируется", () => {
    const src = 'export async function GET(req: Request) { return Response.json(await interview.view(req.headers.get("x-family-token"))); }';
    expect(classify("app/api/new-thing/route.ts", src)).toBeNull();
    expect(classify("app/api/new-thing/route.ts", src.replace("return", 'await requireFamilyLink(t, "read"); return'))).toMatch(/^authz: семья/);
  });

  it("все ручки семьи с ресурсом в пути [token] и [familyId] — через authz", () => {
    const pathFamily = files.filter((f) => /\/(families\/\[token\]|books\/\[familyId\])\//.test(f));
    expect(pathFamily.length).toBeGreaterThan(0);
    for (const f of pathFamily) expect(classify(f, readFileSync(join(ROOT, f), "utf8")), f).toMatch(/^authz: семья/);
  });

  it("requireFamily везде с действием (read / record / edit / pay)", () => {
    const bare = files.filter((f) => /\brequireFamily\([^(),]*(\([^()]*\))?[^(),]*\)/.test(readFileSync(join(ROOT, f), "utf8")));
    expect(bare).toEqual([]);
  });

  it("Т9: requireFamilyLink / requireFamilyActor — всегда с действием", () => {
    const bare = files.filter((f) => /\brequireFamily(Link|Actor)\([^(),]*(\([^()]*\))?[^(),]*\)/.test(readFileSync(join(ROOT, f), "utf8")));
    expect(bare).toEqual([]);
  });
});

/** S3a: server actions семьи (app/(family)/**\/actions.ts) — право по ссылке тоже через lib/authz, не getFamilyByToken. */
function actionFiles(dir: string): string[] {
  return readdirSync(dir).flatMap((name) => {
    const p = join(dir, name);
    if (statSync(p).isDirectory()) return actionFiles(p);
    return /actions?\.ts$/.test(name) && !name.endsWith(".test.ts") ? [relative(ROOT, p).split("\\").join("/")] : [];
  });
}

describe("сторож S3a: server actions семьи — через lib/authz", () => {
  const files = actionFiles(join(ROOT, "app", "(family)")).filter((f) => readFileSync(join(ROOT, f), "utf8").includes('"use server"'));

  it("найдены", () => {
    expect(files.length).toBeGreaterThan(0);
  });

  // rodActor (Р5б) строже familyForAction: ссылки мало, нужен вошедший владелец или соавтор
  it("ни одна не читает семью по ссылке мимо authz", () => {
    const bad = files.filter((f) => {
      const src = readFileSync(join(ROOT, f), "utf8");
      return /\bgetFamilyByToken\(/.test(src) || !/\b(familyForAction|requireFamily(Actor|Danger)?|rodActor)\(/.test(src);
    });
    expect(bad).toEqual([]);
  });
});

/** Р3б (ROD.md §4, §15.4): имена из книги без доступа не должны уйти на экран — страницы и ручки берут слой только из family-layer. */
function sources(dir: string): string[] {
  return readdirSync(dir).flatMap((name) => {
    const p = join(dir, name);
    if (statSync(p).isDirectory()) return name === "node_modules" ? [] : sources(p);
    return /\.tsx?$/.test(name) && !/\.test\.tsx?$/.test(name) ? [relative(ROOT, p).split("\\").join("/")] : [];
  });
}
/** Значения (не типы) из сборки слоя и хранилища скрепок */
const RAW_LAYER = /import\s+(?!type\b)[^;]*from\s+["'](@\/lib\/(tree\/(layers|project|rod-tree)|db\/links)(\/[\w-]+)?|[./]+\/(tree\/(layers|project|rod-tree)|db\/links)(\/[\w-]+)?)["']/;

// «Как связаны книги» (Р3в): скрепки своих книг владельца — пометка «связано само» / «вы связали»
const OWNER_ONLY = new Set(["app/account/links/page.tsx"]);
const ASSEMBLY = /^import (?!type\b)[^;]*from "@\/lib\/tree\/layers"/m;

describe("сторож Р3б: слой «семья» — только через lib/tree/family-layer (там права)", () => {
  it("app и components не собирают древо семьи и не читают скрепки сами", () => {
    const files = [...sources(join(ROOT, "app")), ...sources(join(ROOT, "components"))];
    expect(files.length).toBeGreaterThan(100);
    expect(files.filter((f) => !OWNER_ONLY.has(f) && RAW_LAYER.test(readFileSync(join(ROOT, f), "utf8")))).toEqual([]);
    for (const f of OWNER_ONLY) {
      const src = readFileSync(join(ROOT, f), "utf8");
      expect(src, f).not.toMatch(ASSEMBLY); // сборку не берёт и он
      expect(src.match(/linkStore\(\)/g), f).toHaveLength(1);
      expect(src, f).toContain("linkStore()!.among(books.map("); // книги — из familyLinks: только свои
    }
  });

  it("сторож ловит прямой импорт сборки и пропускает импорт типов", () => {
    expect(RAW_LAYER.test('import { assembleFamily } from "@/lib/tree/layers";')).toBe(true);
    expect(RAW_LAYER.test('import { linkStore } from "@/lib/db/links";')).toBe(true);
    expect(RAW_LAYER.test('import type { FamilyCard } from "@/lib/tree/layers";')).toBe(false);
    expect(RAW_LAYER.test('import { familyLayer } from "@/lib/tree/family-layer";')).toBe(false);
  });

  it("Р5б: слой «Род» — только через lib/tree/rod-layer (там rod_read и правила показа): сборку и проекцию экран не берёт", () => {
    expect(RAW_LAYER.test('import { assembleRod } from "@/lib/tree/rod-tree";')).toBe(true);
    expect(RAW_LAYER.test('import { projectBook } from "@/lib/tree/project";')).toBe(true);
    expect(RAW_LAYER.test('import type { RodBranch } from "@/lib/tree/rod-tree";')).toBe(false);
    expect(RAW_LAYER.test('import { rodLayerByLink } from "@/lib/tree/rod-layer";')).toBe(false);
  });

  it("переключатель «показывать рассказчику древо семьи» — действие кабинета с правом владельца (settings)", () => {
    const src = readFileSync(join(ROOT, "app/account/books/[id]/actions.ts"), "utf8");
    const body = src.slice(src.indexOf("export async function narratorTreeAction"));
    expect(body.indexOf('gate(t, fd, "settings"')).toBeGreaterThan(0);
    expect(body.indexOf('gate(t, fd, "settings"')).toBeLessThan(body.indexOf("setNarratorTree("));
  });
});
