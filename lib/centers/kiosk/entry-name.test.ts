// Ф0: вход киоска видит любой прохожий — до PIN ни вкладка, ни экран не называют центр; после PIN название на месте, как раньше.
// И с флагом centers_v1, и без него. Хранилище в памяти, PIN выдуман.
import { createElement, type ReactElement } from "react";
import { renderToReadableStream } from "react-dom/server.edge";
import { beforeEach, describe, expect, it, vi } from "vitest";

vi.mock("server-only", () => ({}));
const jar = new Map<string, string>();
vi.mock("next/headers", () => ({
  cookies: async () => ({
    get: (name: string) => (jar.has(name) ? { name, value: jar.get(name)! } : undefined),
    set: (name: string, value: string) => void jar.set(name, value),
    delete: (name: string) => void jar.delete(name),
  }),
  headers: async () => new Headers(),
}));
vi.mock("next/navigation", () => ({
  redirect: (to: string) => {
    throw new Error(`→ ${to}`);
  },
  notFound: () => {
    throw new Error("404");
  },
  usePathname: () => "/kiosk",
  useRouter: () => ({ push() {}, refresh() {}, replace() {} }),
  useSearchParams: () => new URLSearchParams(),
}));

import { KIOSK_COOKIE, makeKioskShowToken, makeKioskToken } from "@/app/api/kiosk/_lib/pin";
import { generateMetadata } from "@/app/kiosk/layout";
import KioskPinPage from "@/app/kiosk/page";
import { centerNameIn } from "../public-names";
import { kioskOrg } from "./tablet";

const PIN = "4321";
const ENV = { KIOSK_PIN: PIN, TOKEN_PEPPER: "entry-test-token-pepper-0123456789abcdef", AUTH_PEPPER: "entry-test-auth-pepper-0123456789abcdef", DATABASE_URL: "", SUPABASE_URL: "", NEXT_PUBLIC_SUPABASE_URL: "" };
const html = async (el: ReactElement) => {
  const stream = await renderToReadableStream(createElement(() => el));
  await stream.allReady;
  return new Response(stream).text();
};

beforeEach(() => {
  vi.unstubAllEnvs();
  for (const [k, v] of Object.entries(ENV)) vi.stubEnv(k, v);
  jar.clear();
});

describe.each(["none", "design_v3", "centers_v1,design_v3,i18n_v1"])("вход киоска, FLAGS_ON=%s", (flags) => {
  beforeEach(() => vi.stubEnv("FLAGS_ON", flags));

  it("до PIN: форма есть, названия центра нет", async () => {
    const page = await html(await KioskPinPage());
    expect(page).toContain("PIN волонтёра");
    expect(centerNameIn(page)).toBeNull();
    expect((await generateMetadata()).title).toBe("Киоск центра · Книга семьи");
    expect(await kioskOrg()).toMatchObject({ orgId: "aknc", inside: false });
  });

  it("чужая или старая cookie — всё ещё не внутри", async () => {
    jar.set(KIOSK_COOKIE, makeKioskToken("другой"));
    expect((await kioskOrg()).inside).toBe(false);
  });

  it("после PIN: «Киоск АКНЦ», как раньше", async () => {
    jar.set(KIOSK_COOKIE, makeKioskToken(PIN));
    expect(await kioskOrg()).toMatchObject({ orgId: "aknc", inside: true });
    expect((await generateMetadata()).title).toBe("Киоск АКНЦ · Книга семьи");
  });
});

it("«Показ» по общему PIN — тоже внутри", async () => {
  vi.stubEnv("FLAGS_ON", "centers_v1,design_v3");
  jar.set(KIOSK_COOKIE, makeKioskShowToken(PIN));
  expect((await kioskOrg()).inside).toBe(true);
});
