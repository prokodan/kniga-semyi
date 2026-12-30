// Ц4: чистые правила экранов планшета — 15 минут чтения, книги пропадают без сети и после отзыва, язык, ключ книги, открытые планшету ручки.
import { describe, expect, it, vi } from "vitest";

vi.mock("server-only", () => ({}));

import { aliveNext } from "@/components/kiosk/center/useAlive";
import { cleanTabletCode, newVolunteerCode, volunteerCodeHmac } from "./codes";
import { kioskLangCookies, pickKioskLocale } from "./lang";
import { passFamily, tabletDraft, tabletPass, viaTablet } from "./pass";
import { READ_IDLE_MS, readIdle, readStep } from "./read";
import { relayFor } from "./relay";

it("15 минут без касаний — на полку, за минуту до этого — вопрос", () => {
  const min = 60_000;
  expect(READ_IDLE_MS).toBe(15 * min);
  expect([0, 13.9 * min, 14 * min, 14.9 * min, 15 * min].map((ms) => readStep(ms))).toEqual(["read", "read", "ask", "ask", "shelf"]);
  expect([undefined, "abc", "1", "4", "99999"].map(readIdle)).toEqual([READ_IDLE_MS, READ_IDLE_MS, READ_IDLE_MS, 4000, READ_IDLE_MS]);
  expect(readStep(3000, 4000)).toBe("ask");
});

it("ответ сервера решает, что на экране; нет сети дольше минуты — книг нет", () => {
  const start = { ids: new Set(["a", "b"]), at: 0 };
  const same = aliveNext(start, ["b", "a"], 20_000);
  expect(same.ids).toBe(start.ids); // состав тот же — показ не начинается заново
  expect([...aliveNext(same, ["a"], 40_000).ids]).toEqual(["a"]);
  expect(aliveNext(same, null, 79_000).offline).toBe(false);
  expect(aliveNext(same, null, 81_000).offline).toBe(true);
  expect(aliveNext(aliveNext(same, null, 81_000), ["a", "b"], 90_000).offline).toBe(false);
});

describe("язык", () => {
  it("только разрешённые центром; первый — по умолчанию; чужой выбор не проходит", () => {
    expect(pickKioskLocale(["kk", "ru", "xx"], ["ru", "kk", "ko"], null)).toEqual({ langs: ["kk", "ru"], locale: "kk" });
    expect(pickKioskLocale(["kk", "ru"], ["ru", "kk", "ko"], "ru").locale).toBe("ru");
    expect(pickKioskLocale(["kk", "ru"], ["ru", "kk", "ko"], "ko").locale).toBe("kk");
    expect(pickKioskLocale([], ["ru"], "ko")).toEqual({ langs: ["ru"], locale: "ru" });
    for (const c of kioskLangCookies(null)) expect(c).toContain("max-age=0");
  });

  it("#2096: выбор видят и экраны, и запрос, который заводит книгу (/api/kiosk/families)", () => {
    const paths = kioskLangCookies("ko").map((c) => /path=([^;]+)/.exec(c)![1]!);
    // правило браузера: cookie уходит на свой путь и всё, что под ним
    const sent = (url: string) => paths.filter((p) => url === p || url.startsWith(`${p}/`)).length;
    for (const url of ["/kiosk", "/kiosk/new", "/kiosk/session/x", "/api/kiosk/families"]) expect(sent(url), url).toBe(1);
    expect(sent("/f/x") + sent("/api/sessions") + sent("/center")).toBe(0);
    expect(kioskLangCookies("ko").every((c) => c.startsWith("ks_kiosk_lang=ko;"))).toBe(true);
  });
});

describe("ключ книги на планшете", () => {
  it("запросы записи идут через сервер планшета, у семьи — прежние адреса", () => {
    const t = tabletPass("book-1");
    expect(passFamily(t)).toBe("book-1");
    expect(viaTablet("/api/stories", t)).toBe("/api/kiosk/tablet/do/stories");
    expect(viaTablet("/api/stories", "f".repeat(64))).toBe("/api/stories");
    expect(tabletDraft("org", "book-1", "q")).not.toBe(tabletDraft("other", "book-1", "q"));
  });

  it("список ручек закрытый: ни книги целиком, ни ссылок, ни оплаты", () => {
    expect(relayFor("POST", "stories/abc/process")).toMatchObject({ id: "abc", process: true });
    for (const path of ["families", "families/abc", "links", "pay", "sessions/../families", "stories/abc", "book"]) expect(relayFor("POST", path), path).toBeNull();
    expect(relayFor("GET", "stories")).toBeNull();
    expect(relayFor("DELETE", "stories/abc/process")).toBeNull();
  });
});

it("коды: русская раскладка подходит, лёгких 4 цифр не выдаём, один код в двух центрах хранится по-разному", () => {
  for (const typed of ["АВСК 2345", "авск-2345", "abck2345"]) expect(cleanTabletCode(typed)).toBe("ABCK2345");
  expect(cleanTabletCode("ABCK234")).toBeNull();
  for (let i = 0; i < 200; i++) expect(newVolunteerCode()).not.toMatch(/^(\d)\1{3}$|1234|4321|0123/);
  expect(volunteerCodeHmac("k", "a", "4829")).not.toBe(volunteerCodeHmac("k", "b", "4829"));
});
