// А1б: Referrer-Policy — токен из URL семьи не уходит в Referer (next.config.ts → headers()).
import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { NOINDEX_ROUTES, securityHeaders, SERVICE_NOINDEX_ROUTES, TOKEN_ROUTES } from "./security-headers";

/** Как Next выбирает значение: последнее совпавшее правило с тем же заголовком побеждает. */
async function headerFor(path: string, name: string): Promise<string | undefined> {
  let value: string | undefined;
  for (const rule of await securityHeaders()) {
    const prefix = rule.source.replace("/:path*", "");
    if (rule.source === "/:path*" || path === prefix || path.startsWith(`${prefix}/`)) {
      for (const h of rule.headers) if (h.key === name) value = h.value;
    }
  }
  return value;
}
const policyFor = (path: string) => headerFor(path, "Referrer-Policy");

describe("Referrer-Policy", () => {
  it("страницы семьи, ручки и кабинеты со ссылками — same-origin (наружу Referer не уходит; Origin на свой POST — #1250)", async () => {
    for (const p of ["/f/abc", "/record/abc", "/book/abc", "/checkout/abc", "/extras/abc/tale", "/consent/abc", "/chapter/1", "/draft/1", "/api/books/1/pdf", "/kiosk/session/1", "/center/archive", "/admin/families"]) {
      expect(await policyFor(p), p).toBe("same-origin");
    }
  });

  it("остальные страницы — strict-origin-when-cross-origin (наружу только домен)", async () => {
    for (const p of ["/", "/start", "/legal/privacy"]) expect(await policyFor(p), p).toBe("strict-origin-when-cross-origin");
  });

  it("каждый маршрут с токеном в списке", () => {
    expect(TOKEN_ROUTES).toEqual(expect.arrayContaining(["/f/:path*", "/record/:path*", "/book/:path*", "/chapter/:path*"]));
  });
});

// #1258: referrer страницы (metadata) сильнее заголовка. С no-referrer форма без JavaScript или нажатая до гидрации уходит с
// `Origin: null`, и Next отбрасывает действие: кнопка «молчит». Наружу адрес страницы не уходит и с same-origin.
describe("страницы с формами не ставят no-referrer (#1258)", () => {
  /** Кабинет и ссылки центра: переводит свой чат, список только уменьшается. */
  const LATER = ["app/center/books/[id]/handover/page.tsx", "app/center/join/[token]/page.tsx", "components/center/link/LinkPage.tsx"];
  const pages = ["app", "components"].flatMap((dir) =>
    readdirSync(join(__dirname, "..", dir), { recursive: true, encoding: "utf8" })
      .filter((f) => /\.tsx$/.test(f))
      .map((f) => `${dir}/${f}`),
  );

  it("кабинет, вход, передача книги, проверка переводов — same-origin", () => {
    const bad = pages.filter((f) => /referrer: "no-referrer"/.test(readFileSync(join(__dirname, "..", f), "utf8")));
    // «Вы отписались» — страница без единой формы
    expect(bad.filter((f) => f !== "app/mail/unsubscribed/page.tsx").sort()).toEqual(LATER);
  });
});

// #992: X-Robots-Tag: noindex тем же списком, что «Disallow» в robots.txt (app/robots.ts).
describe("X-Robots-Tag (#992)", () => {
  it("страницы с токеном, ручки, кабинеты, вход и кабинет аккаунта — noindex, nofollow", async () => {
    for (const p of ["/f/abc", "/f/abc/tree", "/record/abc", "/book/abc", "/checkout/abc/pay", "/extras/abc/tale", "/consent/abc", "/chapter/1", "/draft/1", "/api/books/1/pdf", "/kiosk/session/1", "/center/archive", "/admin/families", "/review/x", "/listen/abc", "/account", "/account/claim/abc", "/login"]) {
      expect(await headerFor(p, "X-Robots-Tag"), p).toBe("noindex, nofollow");
    }
  });

  it("публичные страницы сайта и документы не закрываются", async () => {
    for (const p of ["/", "/pricing", "/centers", "/contacts", "/start", "/legal/privacy", "/legal/offer", "/faq", "/fabric"]) {
      expect(await headerFor(p, "X-Robots-Tag"), p).toBeUndefined();
    }
  });

  it("каждый маршрут с токеном и служебный — в списке noindex", () => {
    for (const r of [...TOKEN_ROUTES, ...SERVICE_NOINDEX_ROUTES]) expect(NOINDEX_ROUTES).toContain(r);
  });
});
