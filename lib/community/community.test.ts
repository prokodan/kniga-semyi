// Л3 (#1185): приглашение центра и «Сообщить о проблеме» — чистая часть.
import { describe, expect, it } from "vitest";
import { startDefaultPacks, defaultsFor } from "@/lib/interview/start-choices";
import { matchCommunityCode, parseCommunityCodes } from "@/lib/payments/pricing";
import { deviceLabel, familyShort, feedbackBotText, parseFeedback } from "./feedback";
import { orgByRef, orgCommunityCode, orgInvitePath, orgInviteUrl, ORGS } from "./orgs";

describe("ссылка-приглашение центра", () => {
  it("АКНЦ: /start?center=akcc, Казахстан, корё-сарам → рассказ ru + корё мар, книга RU | KR", () => {
    const org = orgByRef("akcc")!;
    expect(org).toMatchObject({ ref: "akcc", title: "АКНЦ", country: "KZ" });
    expect(orgInvitePath(org)).toBe("/start?center=akcc");
    expect(orgInviteUrl("https://kniga.example/", org)).toBe("https://kniga.example/start?center=akcc");
    const packs = startDefaultPacks(org.pack);
    expect(packs).toEqual(["koryo"]);
    expect(defaultsFor(packs, false)).toEqual({ spoken: "ru,koryo", book: "ru,ko" });
  });

  it("код без регистра и с пробелами; «aknc» — тот же центр; чужое и пустое — null", () => {
    expect(orgByRef(" AKCC ")?.ref).toBe("akcc");
    expect(orgByRef("aknc")?.ref).toBe("akcc");
    expect(orgByRef("toString")).toBeNull();
    expect(orgByRef("other")).toBeNull();
    expect(orgByRef("")).toBeNull();
    expect(orgByRef(undefined)).toBeNull();
  });

  it("код общины центра из COMMUNITY_CODES — первый код своего центра, его же принимает оплата", () => {
    const org = ORGS.akcc!;
    expect(orgCommunityCode("akcc:АКНЦ,akcc:Hanin2026", org)).toBe("АКНЦ");
    expect(orgCommunityCode("other:X, akcc: Код ", org)).toBe("Код");
    expect(orgCommunityCode("", org)).toBeNull();
    expect(orgCommunityCode(undefined, org)).toBeNull();
    const code = orgCommunityCode("akcc:АКНЦ", org);
    expect(matchCommunityCode(parseCommunityCodes("akcc:АКНЦ"), code)).toEqual({ ref: "akcc", pct: 15 });
  });
});

describe("«Сообщить о проблеме»", () => {
  it("8 знаков id книги", () => {
    expect(familyShort("A1B2C3D4-0000-4000-8000-000000000000")).toBe("a1b2c3d4");
    expect(familyShort("не id")).toBeNull();
    expect(familyShort(null)).toBeNull();
  });

  it("форма: страница обязательна, вид по умолчанию «другое» (тогда нужен текст), текст обрезан и без управляющих символов", () => {
    expect(parseFeedback({ page: "book", kind: "open" })).toEqual({ page: "book", kind: "open", message: "" });
    expect(parseFeedback({ page: "admin", kind: "open" })).toBeNull();
    expect(parseFeedback({ page: "record" })).toBeNull();
    expect(parseFeedback({ page: "record", message: "  звук\u0000 пропал  " })).toEqual({ page: "record", kind: "other", message: "звук пропал" });
    expect(parseFeedback({ page: "cabinet", kind: "pay", message: "x".repeat(5000) })!.message).toHaveLength(1000);
    expect(parseFeedback(null)).toBeNull();
  });

  it("устройство коротко: iPhone Safari, Android Chrome, Яндекс; без полного User-Agent", () => {
    const iphone =
      "Mozilla/5.0 (iPhone; CPU iPhone OS 17_2 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.2 Mobile/15E148 Safari/604.1";
    const android = "Mozilla/5.0 (Linux; Android 14; Pixel 7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Mobile Safari/537.36";
    const yandex = "Mozilla/5.0 (Linux; Android 13) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/118.0 YaBrowser/23.11.1 Mobile Safari/537.36";
    expect(deviceLabel(iphone)).toBe("iPhone · iOS 17 · Safari 17");
    expect(deviceLabel(android)).toBe("Android 14 · Chrome 120");
    expect(deviceLabel(yandex)).toBe("Android 13 · Яндекс 23");
    expect(deviceLabel("")).toBe("неизвестно");
    expect(deviceLabel("x".repeat(2000)).length).toBeLessThanOrEqual(80);
  });

  it("строка в бот: короткий id, страница, вид, устройство — без текста семьи и токена", () => {
    const text = feedbackBotText({ family_short: "a1b2c3d4", page: "record", kind: "record", device: "iPhone · iOS 17 · Safari 17" }, "прод");
    expect(text).toContain("книга a1b2c3d4 · запись");
    expect(text).toContain("не записывается");
    expect(text).toContain("iPhone");
    expect(text).not.toMatch(/[0-9a-f]{8}-[0-9a-f]{4}/);
    expect(text).not.toMatch(/\/f\/|\/record\//);
  });
});
