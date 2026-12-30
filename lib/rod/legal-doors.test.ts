// Р-контроль-2 (docs/v3/ROD.md §10.8, §10.9, §15.4): каждый вход в Род и в его деньги — в Production без письменного ответа юриста закрыт
// всем, кроме аккаунтов из списка закрытого показа (Ф3), даже если включены все флаги и нажато «Открыть Род всем»; с выключенными флагами
// закрыт и вне Production. Адрес базы здесь есть (подключаться к ней не нужно): иначе закрывало бы не правило, а то, что базы нет. Новый
// вход в Род — добавьте строку сюда.
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

vi.mock("server-only", () => ({}));
const box = vi.hoisted(() => ({ raw: null as string | null, me: null as string | null }));
vi.mock("@/lib/db/staff", async (orig) => ({ ...(await orig<typeof import("@/lib/db/staff")>()), platformStore: () => ({ getSetting: async () => box.raw }) }));
vi.mock("@/lib/auth/server", async (orig) => {
  const real = await orig<typeof import("@/lib/auth/server")>();
  // вошедший — без базы: любое обращение к его книгам — ошибка, то есть вход уже открыт
  const service = new Proxy({}, { get: () => async () => Promise.reject(new Error("нет базы")) });
  return { ...real, currentAccount: async () => (box.me ? { accountId: box.me, fresh: true, service } : null) };
});
vi.mock("next/headers", () => ({
  cookies: async () => ({ get: () => undefined, set: () => undefined }),
  headers: async () => new Headers({ host: "kniga.test", "x-forwarded-for": "10.0.0.9" }),
}));
vi.mock("next/navigation", () => ({
  redirect: (url: string) => {
    throw new Error(`REDIRECT:${url}`);
  },
  permanentRedirect: (url: string) => {
    throw new Error(`REDIRECT:${url}`);
  },
  notFound: () => {
    throw new Error("NOT_FOUND");
  },
}));

import { rodCardAction } from "@/app/(family)/f/[token]/tree/rod-actions";
import * as cabinet from "@/app/account/rod/actions";
import RodPage from "@/app/account/rod/page";
import * as onTree from "@/app/account/rod/tree-actions";
import AddPage from "@/app/account/rod/add/page";
import AnchorPage from "@/app/account/rod/anchor/page";
import ConfirmPage from "@/app/account/rod/confirm/page";
import ManagePage from "@/app/account/rod/manage/page";
import InvitePage from "@/app/account/rod/invite/page";
import { rodScreens } from "@/app/account/rod/_lib/server";
import AdminPage from "@/app/admin/rod-requests/page";
import * as byLink from "@/app/rod/[token]/actions";
import LinkPage from "@/app/rod/[token]/page";
import { jobDefs } from "@/lib/jobs/registry";
import { rodHook, rodMoney, rodScreenAll } from "@/lib/payments/rod/server";
import { hintService } from "@/lib/rod/hints";
import { personRequests } from "@/lib/rod/requests";
import { rodService } from "@/lib/rod/service";
import { rodOpenNow } from "@/lib/rod/shown";
import { CLOSED, type ShowRecord } from "@/lib/show/state";
import { rodLineOf } from "@/lib/tree/rod-layer";

const F = "11111111-1111-4111-8111-111111111111";
const query = Promise.resolve({});
const page = (p: () => Promise<unknown>) => () => p().then(() => "open", (e: unknown) => (e instanceof Error && e.message === "NOT_FOUND" ? null : "open"));
/** Ссылка-приглашение: закрыто — 404 или экран «ссылка не работает», один для всех чужих */
const LINK = "a".repeat(64);
const link = () =>
  LinkPage({ params: Promise.resolve({ token: LINK }), searchParams: query } as never).then(
    (x) => ((x as { props?: { testId?: string } }).props?.testId === "rod-gone" ? null : "open"),
    (e: unknown) => (e instanceof Error && e.message === "NOT_FOUND" ? null : "open"),
  );

/** Каждая кнопка Рода с верной с виду формой. Закрыто — сразу в кабинет, без слов о Роде; любой другой ответ или ошибка базы — уже открыто. */
const fields = () => {
  const fd = new FormData();
  for (const k of ["family", "rod", "person", "of", "own", "teller", "link", "claim", "hint", "request", "invite", "guest", "add"]) fd.set(k, F);
  for (const [k, v] of Object.entries({ token: "a".repeat(64), ok: "1", second: "1", kin: "брат", answer: "yes", mode: "all" })) fd.set(k, v);
  return fd;
};
const press = (act: (fd: FormData) => Promise<unknown>) => () => act(fields()).then(() => "open", (e: unknown) => (e instanceof Error && ["REDIRECT:/account", `REDIRECT:/rod/${LINK}`].includes(e.message) ? null : "open"));
const actions = Object.entries({ ...cabinet, ...onTree, ...byLink });

/** Кнопки карточки на древе всем отвечают одинаковым отказом; открыты — это видно по обращению к базе (её здесь нет, и это попадает в журнал) */
const card = async () => {
  vi.mocked(console.error).mockClear();
  const r = await rodCardAction("a".repeat(64), { op: "remove", to: [{ familyId: F, personId: F }] });
  return r.ok || vi.mocked(console.error).mock.calls.length > 0;
};

/** Под входами: таблицы, задания и страница сотрудников. Есть, пока Род включён на сайте; кого они обслуживают — решает rodOpenNow(). */
const UNDER: Record<string, () => unknown> = {
  "сервис Рода": () => rodService(),
  подсказки: () => hintService(),
  "просьбы «уберите меня»": () => personRequests(),
  "линия предка": () => rodLineOf(F, [F]).catch(() => "open"),
  "задание писем": () => jobDefs(() => null as never).find((j) => j.name === "rod.notify")?.enabled?.(),
  "скидка и зачёт": () => rodMoney(),
  "скидка и зачёт в заказе": () => rodHook(),
  "просьбы в админке": page(() => AdminPage({ searchParams: query } as never)),
};

/** Вход человека → что он отвечает. Закрыт — null, false или undefined. */
const DOORS: Record<string, () => unknown> = {
  "экраны Рода": () => rodScreens(),
  "кому открыт Род": () => rodOpenNow().then((o) => o.all || o.to(box.me)),
  "страница «Ваш Род»": page(() => RodPage({ searchParams: query } as never)),
  "страница приглашения": page(() => InvitePage({ searchParams: query } as never)),
  "управление Родом": page(() => ManagePage({ searchParams: query } as never)),
  "кто он вашей семье": page(() => AnchorPage({ searchParams: query } as never)),
  "второй шаг «Да, это наши»": page(() => ConfirmPage({ searchParams: query } as never)),
  "добавить свою книгу": page(() => AddPage({ searchParams: query } as never)),
  "ссылка-приглашение": link,
  "кнопки карточки на древе": card,
  ...Object.fromEntries(actions.map(([name, act]) => [`кнопка ${name}`, press(act)])),
};

/** Состояние /admin/show: переключатель Рода и список */
const show = (o: Partial<ShowRecord> = {}, ...accounts: string[]) => {
  box.raw = JSON.stringify({ v: 1, ...CLOSED, ...o, accounts: accounts.map((id) => ({ id, at: "2026-12-25T00:00:00.000Z", by: F })) });
};
const production = (answer: string) => {
  vi.stubEnv("VERCEL_ENV", "production");
  vi.stubEnv("ROD_LEGAL_OK", answer);
};

beforeEach(() => {
  box.raw = null;
  box.me = F;
  vi.stubEnv("DATABASE_URL", "postgres://nobody:nothing@127.0.0.1:1/none");
  vi.stubEnv("FAMILY_KEK", "a".repeat(64)); // без ключей семьи нет подсказок
  vi.stubEnv("MEDIA_URL_SECRET", "m".repeat(48));
  vi.stubEnv("FLAGS_ON", "*");
  vi.spyOn(console, "warn").mockImplementation(() => undefined);
  vi.spyOn(console, "error").mockImplementation(() => undefined);
});
afterEach(() => {
  vi.unstubAllEnvs();
  vi.restoreAllMocks();
});

describe.each(Object.entries(DOORS))("%s", (_name, door) => {
  it.each(["", "0", "false", "нет", "ok"])("Production, FLAGS_ON=*, «Открыть Род всем» нажато, ROD_LEGAL_OK=«%s» — закрыто", async (answer) => {
    production(answer);
    show({ rod: true });
    expect(Boolean(await door())).toBe(false);
  });

  it("контейнер вместо Vercel (APP_ENV=production) — тоже закрыто", async () => {
    vi.stubEnv("APP_ENV", "production");
    vi.stubEnv("ROD_LEGAL_OK", "");
    show({ rod: true });
    expect(Boolean(await door())).toBe(false);
  });

  it("юрист ответил, но никто не открывал: строки нет или список пуст — закрыто", async () => {
    production("1");
    expect(Boolean(await door())).toBe(false);
    show();
    expect(Boolean(await door())).toBe(false);
  });

  it("Ф3: аккаунт из списка — открыт и без ответа юриста; чужой и убранный из списка — закрыто сразу", async () => {
    production("");
    show({}, F);
    expect(Boolean(await door())).toBe(true);
    box.me = "22222222-2222-4222-8222-222222222222";
    expect(Boolean(await door())).toBe(false);
    box.me = null; // не вошёл
    expect(Boolean(await door())).toBe(false);
    box.me = F;
    show();
    expect(Boolean(await door())).toBe(false);
  });

  it("флаги выключены — закрыто и вне Production, даже если юрист ответил, а аккаунт в списке", async () => {
    vi.stubEnv("FLAGS_ON", "none");
    vi.stubEnv("ROD_LEGAL_OK", "1");
    show({ rod: true }, F);
    expect(Boolean(await door())).toBe(false);
  });

  it("сама проверка не пустая: ответ юриста, флаг и «Открыть всем» — открыто любому", async () => {
    production("1");
    show({ rod: true });
    expect(Boolean(await door())).toBe(true);
  });
});

describe.each(Object.entries(UNDER))("под входами: %s", (_name, door) => {
  it("флаг выключен — нет вовсе; включён в Production — есть (для списка), а кому открыто, решает общая проверка", async () => {
    production("");
    expect(Boolean(await door())).toBe(true);
    vi.stubEnv("FLAGS_ON", "none");
    vi.stubEnv("ROD_LEGAL_OK", "1");
    expect(Boolean(await door())).toBe(false);
  });
});

it("кнопки берём из самих файлов: новая попадёт в проверку сама", () => {
  expect(actions.length).toBeGreaterThanOrEqual(20);
});

it("цены: Production, список пуст, флаг выключен — экран оплаты о Роде не знает и базу не спрашивает", async () => {
  production("");
  vi.stubEnv("FLAGS_ON", "none");
  expect(await rodScreenAll(F)).toBeNull();
});
