// А1б: Referrer-Policy — токен из URL семьи не уходит в Referer (next.config.ts → headers()).
import { describe, expect, it } from "vitest";
import { securityHeaders, TOKEN_ROUTES } from "./security-headers";

/** Как Next выбирает значение: последнее совпавшее правило с тем же заголовком побеждает. */
async function policyFor(path: string): Promise<string | undefined> {
  let value: string | undefined;
  for (const rule of await securityHeaders()) {
    const prefix = rule.source.replace("/:path*", "");
    if (rule.source === "/:path*" || path === prefix || path.startsWith(`${prefix}/`)) {
      for (const h of rule.headers) if (h.key === "Referrer-Policy") value = h.value;
    }
  }
  return value;
}

describe("Referrer-Policy", () => {
  it("страницы семьи, ручки и кабинеты со ссылками — no-referrer", async () => {
    for (const p of ["/f/abc", "/record/abc", "/book/abc", "/checkout/abc", "/extras/abc/tale", "/consent/abc", "/chapter/1", "/draft/1", "/api/books/1/pdf", "/kiosk/session/1", "/center/archive", "/admin/families"]) {
      expect(await policyFor(p), p).toBe("no-referrer");
    }
  });

  it("остальные страницы — strict-origin-when-cross-origin (наружу только домен)", async () => {
    for (const p of ["/", "/start", "/legal/privacy"]) expect(await policyFor(p), p).toBe("strict-origin-when-cross-origin");
  });

  it("каждый маршрут с токеном в списке", () => {
    expect(TOKEN_ROUTES).toEqual(expect.arrayContaining(["/f/:path*", "/record/:path*", "/book/:path*", "/chapter/:path*"]));
  });
});
