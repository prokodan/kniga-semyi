// Б3-2: общее для осмотра родни, аккаунта и плохих условий. Всё — в базе своего задания, семьи выдуманные.
import type { Page } from "@playwright/test";
import type { TreeSource } from "@/lib/tree/build";
import { db, fill, must } from "../rod-support";
import { emailHmac } from "../../lib/auth/core";
import { E2E_ENV, skipWelcome } from "../support";
import { expect, type Osm } from "./stand";

export { db, fill, must };
export type Kniga = { token: string; id: string; email: string; person: (name: string) => string };

/** Строки базы: упасть с понятным словом, если запрос не прошёл. */
export async function rows<T>(what: string, p: PromiseLike<{ data: unknown; error: { message: string } | null }>): Promise<T[]> {
  const { data, error } = await p;
  if (error) throw new Error(`база, ${what}: ${error.message}`);
  return (data ?? []) as T[];
}

/** Книга с владельцем, вошедшим по почте; src — готовые люди на древо. */
export async function vladelec(osm: Osm, o: { what: string; narrator?: string; page: Page; who?: string; src?: TreeSource; email?: string }): Promise<Kniga> {
  const email = o.email ?? osm.email(o.who ?? "vladelec");
  const b = await osm.start({ what: o.what, narrator: o.narrator ?? o.src?.storytellers[0]?.name, email, page: o.page });
  await skipWelcome(o.page, b.token);
  return { ...b, email, person: o.src ? await fill(b.id, o.src) : () => "" };
}

/** Ещё одна книга того же владельца: тот же запрос, что шлёт /start, когда человек уже вошёл. */
export async function eshche(osm: Osm, o: { what: string; narrator: string; page: Page; email: string; src?: TreeSource; region?: string }): Promise<Kniga> {
  const res = await o.page.request.post("/api/families", {
    multipart: { region: o.region ?? "KZ", name: osm.bookName(o.what), storytellerName: o.narrator, spoken: "ru", book: "ru", consent: "1" },
  });
  expect(res.status(), "вторая книга создана").toBe(201);
  const { familyId, token } = (await res.json()) as { familyId: string; token: string };
  await osm.book(token);
  await skipWelcome(o.page, token);
  return { token, id: familyId, email: o.email, person: o.src ? await fill(familyId, o.src) : () => "" };
}

const akk = async (email: string) => (await rows<{ id: string }>("аккаунт", db().from("accounts").select("id").eq("email_hmac", emailHmac(E2E_ENV.AUTH_PEPPER, email))))[0]!.id;
/** Участник книги напрямую в базе (приглашение кодом проверяет своя строка). Человек уже хотя бы раз вошёл. */
export const uchastnik = async (email: string, familyId: string, role: "co_owner" | "reader") =>
  must("участник", db().from("family_members").insert({ family_id: familyId, account_id: await akk(email), role }));
/** Вход был давно: действия со свежим кодом должны попросить его снова. */
export const davno = async (email: string) => must("старый вход", db().from("auth_sessions").update({ reauth_at: new Date(Date.now() - 11 * 60_000).toISOString() }).eq("account_id", await akk(email)));
export { akk };

/** Флаги одной семьи, как в /admin/families: "!имя" — выключить. */
export const flagi = (id: string, labs: string[]) => must("флаги семьи", db().from("families").update({ labs }).eq("id", id));

export const setiNet = (page: Page) => page.context().setOffline(true);
export const setEst = (page: Page) => page.context().setOffline(false);

/** Что человек видит глазами: текст, попавший в окно, без спрятанного. */
export async function vidno(page: Page, re: RegExp): Promise<string[]> {
  return page.evaluate((src) => {
    const r = new RegExp(src, "i");
    const out: string[] = [];
    const w = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
    for (let n = w.nextNode(); n; n = w.nextNode()) {
      const t = (n.nodeValue ?? "").trim();
      const el = n.parentElement;
      if (!t || !el || !r.test(t)) continue;
      const b = el.getBoundingClientRect();
      const x = Math.min(Math.max(b.left + b.width / 2, 1), innerWidth - 2);
      const y = b.top + b.height / 2;
      if (b.width < 2 || y < 0 || y > innerHeight) continue;
      const top = document.elementFromPoint(x, y);
      if (top && (el.contains(top) || top.contains(el))) out.push(t.slice(0, 160));
    }
    return out;
  }, re.source);
}

/** Английская ошибка браузера вместо слов сайта. */
export const ANGL = /failed to fetch|load failed|networkerror|network request|internet disconnected|fetch failed|unexpected token|is not valid json/i;
export const NET_SVYAZI = /нет связи|нет интернет|проверьте интернет|проверьте связь|связ(ь|и)/i;

/** Без сети нажали кнопку: сказано по-русски, видно в окне, по-английски ничего. */
export async function skazano(page: Page, osm: Osm) {
  await page.waitForTimeout(2_500);
  const eng = await vidno(page, ANGL);
  const ru = await vidno(page, NET_SVYAZI);
  osm.note(`на экране: ${[...eng, ...ru].slice(0, 3).join(" / ") || "ни слова о связи"}`);
  expect(eng, "английская ошибка браузера на экране").toEqual([]);
  expect(ru.length, "слова о связи видны в окне").toBeGreaterThan(0);
}
