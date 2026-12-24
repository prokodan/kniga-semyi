// Ц5 (флаг centers_v1): личный планшет центра с открытым днём — для сценариев «Кому книга» и карточки книги. Подключение планшета и код
// волонтёра — экраны Ц4, у них свои спеки; здесь строки заводятся прямо в локальной базе e2e. Имена выдуманы.
import { randomBytes } from "node:crypto";
import type { APIRequestContext, BrowserContext } from "@playwright/test";
import { expect } from "@playwright/test";
import { hashToken } from "../lib/db/token-core";
import { db, must } from "./centers-support";
import { E2E_ENV } from "./support";

export async function pairTablet(context: BrowserContext, baseURL: string, org: string): Promise<{ tablet: string; volunteer: string }> {
  const secret = randomBytes(32).toString("hex");
  const name = `Волонтёр ${secret.slice(0, 5)}`;
  const { id: volunteer } = await must<{ id: string }>("волонтёр", db().from("kiosk_volunteers").insert({ name, org_id: org }).select("id").single());
  const { id: tablet } = await must<{ id: string }>("планшет", db().from("org_tablets").insert({ org_id: org, name: "Зал", mode: "work", token_hash: hashToken(secret, E2E_ENV.TOKEN_PEPPER) }).select("id").single());
  const { id: day } = await must<{ id: string }>("день", db().from("org_days").insert({ org_id: org, tablet_id: tablet, volunteer_id: volunteer, closes_at: new Date(Date.now() + 3_600_000).toISOString() }).select("id").single());
  await must("бесплатные книги", db().from("orgs").update({ billing: "free" }).eq("id", org)); // баланс центра — Ц7, здесь он не нужен
  await must("открыть день", db().from("org_tablets").update({ day_id: day }).eq("id", tablet));
  await context.addCookies([{ name: "ks_tablet", value: secret, url: baseURL, httpOnly: true }]);
  return { tablet, volunteer: name };
}

/** Книга с ответами рассказчика — той же ручкой, что зовёт планшет. */
export async function bookFromTablet(request: APIRequestContext, name: string, a: { plan: "now" | "later" | "center"; staff: boolean; screen: boolean }): Promise<string> {
  const res = await request.post("/api/kiosk/families", {
    multipart: { name, region: "kz", consent: "yes", plan: a.plan, showStaff: a.staff ? "yes" : "no", showScreen: a.screen ? "yes" : "no" },
  });
  expect(res.status(), await res.text()).toBe(201);
  return ((await res.json()) as { familyId: string }).familyId;
}
