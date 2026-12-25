// #355 (v2 Q4): вкладка «Изменения» — предложение с eval «до / после» по паре: таблица было / стало, «Одобрить»
// неактивна с причиной, «Отклонить» с причиной → предложение уходит в «Историю» с метриками и причиной;
// #388: «Правка неудачная → вернуть находки в новые» — находка снова new без ссылки на предложение.
// Строку quality_proposals кладём прямо в локальную базу e2e (как сделал бы workflow eval). В CI нет QUALITY_MERGE_TOKEN.
import { randomUUID } from "node:crypto";
import { createClient } from "@supabase/supabase-js";
import { expect, test } from "@playwright/test";
import { adminLogin } from "./support";

const ev = (meaning: number, register: number, golden: boolean) => ({
  v: 1,
  pair: "ru-kk",
  label: golden ? "PR #0" : "main",
  at: new Date().toISOString(),
  commit: null,
  head_sha: "e2e",
  mock: false,
  run_url: null,
  personas: ["serik"],
  chapters: 3,
  errors: 0,
  meaning,
  meaning_how: "back_facts",
  natural: null,
  register,
  names: 0,
  check_flags: register + 1,
  judge_major: null,
  judge_minor: null,
  facts_lost: 0,
  facts_distorted: 0,
  golden: golden ? { closer: 5, farther: 0, same: 1, total: 6, skipped: 0, facts_red: 0, method: "judge" } : null,
});

test("Изменения: было / стало, «Одобрить» неактивна с причиной, «Отклонить» → История", async ({ page }) => {
  test.setTimeout(90_000);
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
  test.skip(!url || !key, "нужна локальная база e2e (supabase start)");
  const db = createClient(url!, key!, { auth: { persistSession: false } });
  const id = randomUUID();
  const { error } = await db.from("quality_proposals").insert({
    id,
    pair: "ru-kk",
    branch: `quality/ru-kk-20990101-${Date.now()}`,
    summary: "e2e: обращение к внукам",
    components: ["prompt"],
    files: ["prompts/translate.kk.md"],
    status: "ready",
    trigger: "selftest",
    eval_before: ev(4.1, 3, false),
    eval_after: ev(4.4, 1, true),
  });
  expect(error?.message ?? null).toBeNull();
  const fid = randomUUID();
  const { error: fe } = await db.from("quality_findings").insert({
    id: fid,
    pair: "ru-kk",
    component: "prompt",
    summary: "e2e: к внукам — сендер",
    fingerprint: `e2e-${fid}`,
    status: "proposed",
    proposal_id: id,
  });
  expect(fe?.message ?? null).toBeNull();
  await db.from("quality_proposals").update({ findings: [fid] }).eq("id", id);

  await adminLogin(page, "/admin/quality/changes");
  await page.goto(`/admin/quality/changes?pair=ru-kk&id=${id}`);
  const card = page.locator(`#p-${id.slice(0, 8)}`);
  await expect(card.getByTestId("eval-table")).toBeVisible();
  await expect(card.locator('[data-metric="meaning"]')).toContainText("4.1");
  await expect(card.locator('[data-metric="meaning"]')).toContainText("4.4");
  await expect(card.locator('[data-metric="golden"]')).toContainText("лучше 5");
  await expect(card.getByTestId("approve")).toBeDisabled();
  await expect(card.getByTestId("approve-reason")).toContainText("PR ещё не открыт");

  await card.getByTestId("reject-reason").fill("e2e: проверка отклонения");
  await card.getByTestId("reject-reopen").click();
  // #465: подтверждение «Отклонить …?» — сначала отмена, потом «Да»
  await expect(card.getByTestId("reject-confirm")).toContainText("Отклонить предложение");
  await card.getByTestId("reject-no").click();
  await expect(card.getByTestId("reject-confirm")).toHaveCount(0);
  await card.getByTestId("reject-reopen").click();
  await card.getByTestId("reject-yes").click();
  await expect(page.getByText(/Отклонено/).first()).toBeVisible();
  await expect(page.getByText(/вернулись в новые/).first()).toBeVisible();
  const { data: f } = await db.from("quality_findings").select("status, proposal_id").eq("id", fid).single();
  expect(f).toEqual({ status: "new", proposal_id: null });

  const { data } = await db.from("quality_proposals").select("status, reject_reason").eq("id", id).single();
  expect(data).toEqual({ status: "rejected", reject_reason: "e2e: проверка отклонения" });

  await page.goto(`/admin/quality/changes?view=past&pair=ru-kk&id=${id}`);
  const row = page.locator(`#p-${id.slice(0, 8)}`);
  await expect(row.getByTestId("history-metrics")).toContainText("смысл 4.1 → 4.4");
  await expect(row).toContainText("e2e: проверка отклонения");
  await expect(row.getByTestId("eval-table")).toBeVisible();
});
