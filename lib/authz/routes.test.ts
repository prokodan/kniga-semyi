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
  ["семья: requireFamily / requireFamilyActor / requireFamilyDanger", /\brequireFamily(Actor|Danger)?\(/],
  ["центр: requireCenterApi", /\brequireCenterApi\(/],
  ["киоск: requireKioskApi", /\brequireKioskApi\(/],
  ["сотрудник: isAdmin / requireActor", /\b(isAdmin|requireActor)\(/],
];

/** Фоновые и служебные: общий секрет (system:<задача>, AUTH.md §7 — «без изменений»). */
const SYSTEM = /\bcronAuthorized\(/;

/** Токен семьи проверяет доменный слой (lib/interview, lib/pipeline, lib/voice, lib/db/access) — перенос в authz: А3-3/4. */
const DOMAIN: Record<string, string> = {
  "app/api/sessions/route.ts": "interview.startSession — токен семьи",
  "app/api/sessions/[id]/answer/route.ts": "interview.submitAnswer — токен семьи",
  "app/api/sessions/[id]/leave/route.ts": "interview — токен семьи",
  "app/api/sessions/[id]/line/route.ts": "interview.questionLine — токен семьи",
  "app/api/sessions/[id]/skip/route.ts": "interview — токен семьи",
  "app/api/stories/[id]/route.ts": "pipeline.view — токен семьи",
  "app/api/stories/[id]/edit/route.ts": "planDraftNames / saveDraft — токен семьи",
  "app/api/stories/[id]/process/route.ts": "pipeline.runStep — токен семьи или служебный токен",
  "app/api/stories/[id]/followup/route.ts": "familyRefByToken — токен семьи",
  "app/api/chapter-status/route.ts": "familyRefByToken — токен семьи",
  "app/api/voice/speak/route.ts": "voiceFamily — токен семьи",
  "app/api/voice/metric/route.ts": "voiceFamily — токен семьи",
  "app/api/voice/upcoming/route.ts": "voiceFamily — токен семьи",
  "app/api/welcome/route.ts": "getFamilyByToken — токен семьи (нет семьи — 404, а не 403)",
};

/** Свои секреты и подписи (не роль, а канал): вебхуки, бот, обмен расходами ИИ. */
const SECRET: Record<string, string> = {
  "app/api/ai/usage/route.ts": "x-ai-usage-secret = AI_USAGE_SECRET",
  "app/api/telegram/route.ts": "секрет вебхука Telegram",
  "app/api/telegram/notify/route.ts": "BOT_NOTIFY_SECRET из GitHub Actions",
  "app/api/payments/webhook/[provider]/route.ts": "подпись провайдера оплаты",
  "app/api/review/route.ts": "x-review-token — ссылка отзыва, своя таблица",
  "app/api/review/check/route.ts": "x-review-token — ссылка проверки, своя таблица",
  "app/api/media/[token]/route.ts": "А4-1: подписанная ссылка на файл (MEDIA_URL_SECRET, срок) — замена ссылки хранилища",
  "app/api/media/upload/[token]/route.ts": "А4-1: подписанная ссылка на загрузку (MEDIA_URL_SECRET, срок); право record — в /api/upload-url",
};

/** Без входа намеренно. */
const PUBLIC: Record<string, string> = {
  "app/api/health/route.ts": "живость; секретов и ПД в ответе нет",
  "app/api/families/route.ts": "создание книги — ссылка выдаётся здесь",
  "app/api/auth/code/route.ts": "запрос кода (S1б): лимиты почты и IP, Origin; для claim — токен ссылки",
  "app/api/auth/verify/route.ts": "проверка кода (S1б): challenge-cookie браузера",
  "app/api/auth/logout/route.ts": "выход: гасит свою сессию",
  "app/api/auth/logout-all/route.ts": "S1в: «Выйти везде» — только сессии своего аккаунта (вход по cookie ks_session, Origin)",
  "app/api/auth/sessions/[id]/route.ts": "S1в: выйти на одном устройстве — только сессия своего аккаунта (вход по cookie, Origin)",
  "app/api/auth/email-change/route.ts": "S1в: смена почты, шаг 1 — вход по cookie, два кода (прежний и новый адрес), лимиты почты и IP",
  "app/api/auth/email-change/confirm/route.ts": "S1в: смена почты, шаг 2 — вход по cookie, заявка привязана к сессии, 5 попыток",
  "app/api/center/login/route.ts": "вход по CENTER_PIN (лимит перебора)",
  "app/api/center/logout/route.ts": "выход",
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

  it("все ручки семьи с ресурсом в пути [token] и [familyId] — через authz", () => {
    const pathFamily = files.filter((f) => /\/(families\/\[token\]|books\/\[familyId\])\//.test(f));
    expect(pathFamily.length).toBeGreaterThan(0);
    for (const f of pathFamily) expect(classify(f, readFileSync(join(ROOT, f), "utf8")), f).toMatch(/^authz: семья/);
  });

  it("requireFamily везде с действием (read / record / edit / pay)", () => {
    const bare = files.filter((f) => /\brequireFamily\([^(),]*(\([^()]*\))?[^(),]*\)/.test(readFileSync(join(ROOT, f), "utf8")));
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

  it("ни одна не читает семью по ссылке мимо authz", () => {
    const bad = files.filter((f) => {
      const src = readFileSync(join(ROOT, f), "utf8");
      return /\bgetFamilyByToken\(/.test(src) || !/\b(familyForAction|requireFamily(Actor|Danger)?)\(/.test(src);
    });
    expect(bad).toEqual([]);
  });
});
