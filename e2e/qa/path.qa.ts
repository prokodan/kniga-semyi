// ВРЕМЕННО (чат Q, финальная проверка 05.12) — ветка qa/final-shots, в main не сливается.
// Сквозной путь семьи по приглашению в двух режимах — «новая v2» (v2new) и «новая v2+» (v2plus):
// /start?invite=… (RU + KR) → режим в карточке /admin/families (переключатель приглашения не трогаем) → приветствие →
// «Корни» → стена → демо-оплата → «Детство» (2 главы) → хаб / разделы RU и KR → «Решения» («Проверьте слово») → PDF RU+KR →
// «Сказки и истории» → допы. Сайт — со всеми флагами, как staging; аудио — фикстуры (WAV 8 с), ИИ — заглушка.
// iPhone (WebKit, 390×844, Slow 3G через route) и Pixel 7 (Chromium).
import { writeFileSync } from "node:fs";
import { expect, test, type Locator, type Page } from "@playwright/test";
import { modeLabs, type FamilyMode } from "@/lib/flags/presets";
import { adminLogin, agreeConsent, audioFile, startFormReady } from "../support";
import { E2E_ENV } from "../env";
import { DIR, db, dump, newFacts, shot, slow3g, smallTargets, step, type Facts } from "./qa-lib";

test.describe.configure({ mode: "parallel" });

const MODES: { mode: FamilyMode; label: string }[] = [
  { mode: "v2new", label: "новая v2" },
  { mode: "v2plus", label: "новая v2+" },
];

const esc = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
const modeButton = (row: Locator, label: string) => row.getByRole("group", { name: "Режим семьи" }).getByRole("button", { name: new RegExp(`^(✓ )?${esc(label)}$`) });

async function adminRow(page: Page, book: string): Promise<Locator> {
  await adminLogin(page, "/admin");
  await page.goto("/admin/families?source=family");
  const row = page.locator("li[data-family]").filter({ hasText: book });
  await expect(row).toBeVisible({ timeout: 60_000 });
  return row;
}

for (const { mode, label } of MODES) {
  test(`путь семьи по приглашению — ${label}`, async ({ page }) => {
    test.setTimeout(40 * 60_000);
    const iphone = test.info().project.name === "iphone";
    const facts: Facts = newFacts(test.info(), { mode, slow3g: iphone });
    const book = `QA финал ${label} ${test.info().project.name} ${Date.now().toString(36)}`;
    let token = "";
    let familyId = "";
    const h1 = page.getByRole("heading", { level: 1 });
    // админка — без замедления (это телефон команды на Wi-Fi); семья — Slow 3G на iPhone
    const throttle = async (on: boolean) => {
      if (!iphone) return;
      await page.unrouteAll({ behavior: "ignoreErrors" });
      if (on) await slow3g(page);
    };

    try {
      await step(
        page,
        facts,
        "1 приглашение: /start?invite (RU+KR) → «Книга создана»",
        async () => {
          await throttle(true);
          await page.goto(`/start?invite=${E2E_ENV.TEAM_INVITE_SECRET}&pack=koryo`, { timeout: 120_000 });
          await startFormReady(page);
          await expect(page.getByText("По приглашению команды")).toBeVisible();
          await page.getByLabel("Имя, как зовут в семье").fill("Дедушка Ким Виктор");
          await page.locator("label", { hasText: "Мужчина" }).click().catch(() => {});
          await page.getByPlaceholder("Например, 1950").fill("1940");
          await page.getByPlaceholder("Город или село").fill("Уштобе");
          await page.getByLabel("Как назовём книгу?").fill(book);
          facts.startSummary = (await page.getByTestId("start-summary").textContent().catch(() => ""))?.trim();
          await shot(page, facts, "01-start-invite");
          await agreeConsent(page);
          const t0 = Date.now();
          await page.getByRole("button", { name: "Создать книгу" }).click();
          await expect(page.getByRole("heading", { name: "Книга создана ✓" })).toBeVisible({ timeout: 120_000 });
          facts.createMs = Date.now() - t0;
          token = new URL(page.url()).pathname.split("/").pop()!;
          expect(token).toMatch(/^[0-9a-f]{64}$/);
          const { data } = await db().from("families").select("id, labs, book_langs").eq("access_token", token).single();
          familyId = data!.id;
          facts.labsAfterInvite = data!.labs;
          facts.bookLangs = data!.book_langs;
          if (!(data!.book_langs as string[]).includes("ko")) facts.problems.push(`книга без корейского: book_langs=${JSON.stringify(data!.book_langs)}`);
        },
        true,
      );

      await step(
        page,
        facts,
        `2 /admin/families: режим «${label}» в карточке семьи`,
        async () => {
          await throttle(false);
          const row = await adminRow(page, book);
          const t0 = Date.now();
          await expect(async () => {
            if (!/[?&](ok|err)=/.test(page.url())) await modeButton(row, label).click();
            await page.waitForURL(/[?&](ok|err)=/, { timeout: 10_000 });
          }).toPass({ timeout: 60_000 });
          facts.adminModeMs = Date.now() - t0;
          await expect(row.getByRole("group", { name: "Режим семьи" })).toHaveAttribute("data-mode", mode);
          const { data } = await db().from("families").select("labs").eq("id", familyId).single();
          facts.labs = data!.labs;
          expect([...(data!.labs as string[])].sort()).toEqual(modeLabs(mode, "family"));
          facts.flagsOn = ((await row.getAttribute("data-flags-on")) ?? "").split(" ").filter(Boolean).sort();
        },
        true,
      );

      // ── интервью: приветствие → «Корни» → стена → оплата → «Детство» ──
      const turns: { n: number; block: string; kind: string; text: string; ms: number }[] = [];
      let paid = false;
      let rootsDoneAt = 0;
      let childhoodDoneAt = 0;
      await step(
        page,
        facts,
        "3 приветствие рассказчика",
        async () => {
          await throttle(true);
          await page.goto(`/record/${token}`, { timeout: 120_000 });
          const hello = page.getByRole("heading", { level: 1, name: /^Здравствуйте/ });
          await expect(hello.or(page.getByRole("button", { name: /Начать запись/ })).first()).toBeVisible({ timeout: 120_000 });
          facts.welcome = await hello.isVisible();
          if (!facts.welcome) facts.problems.push("приветствие welcome_intro не показано");
          await shot(page, facts, "02-welcome");
          facts.welcomeSmall = await smallTargets(page, 48);
          if (facts.welcome) await page.getByRole("button", { name: "К первому вопросу" }).click();
          await expect(h1).toBeVisible({ timeout: 120_000 });
          await shot(page, facts, "03-first-question");
        },
        true,
      );

      const paywall = page.getByRole("heading", { name: /^Глава «Корни» записана/ });
      const finished = page.getByText(/^Спасибо, .+!$/);
      await step(
        page,
        facts,
        "4 интервью: «Корни» → стена → демо-оплата → «Детство» до конца",
        async () => {
          let prev = "";
          let t0 = Date.now();
          let afterPay = 0;
          for (let n = 1; n <= 70; n++) {
            await expect(h1.or(paywall).or(finished).first()).toBeVisible({ timeout: 180_000 });
            if (await finished.isVisible()) break;
            if (await paywall.isVisible()) {
              if (paid) throw new Error("стена оплаты второй раз");
              rootsDoneAt = rootsDoneAt || Date.now();
              await shot(page, facts, "04-paywall");
              facts.paywallText = (await page.locator('section[aria-labelledby="paywall-title"]').innerText().catch(() => "")).slice(0, 400);
              await page.getByRole("link", { name: "Выбрать книгу" }).first().click();
              await page.waitForURL(/\/checkout\/[0-9a-f]+/, { timeout: 120_000 });
              await shot(page, facts, "05-checkout", true);
              facts.checkoutSmall = await smallTargets(page, 48);
              const tPay = Date.now();
              await page.getByRole("button", { name: "Оплатить (демо)" }).click();
              await expect(page.getByRole("heading", { name: /Спасибо! Книга заказана \(демо\)/ })).toBeVisible({ timeout: 120_000 });
              facts.payMs = Date.now() - tPay;
              await shot(page, facts, "06-paid");
              await page.getByRole("link", { name: "Продолжить запись" }).click();
              await page.waitForURL(/\/record\//, { timeout: 120_000 });
              await expect(h1).toBeVisible({ timeout: 120_000 });
              paid = true;
              t0 = Date.now();
              continue;
            }
            const text = (await h1.textContent())!.trim();
            const followup = await page.getByText(/· уточнение/).isVisible();
            const block = ((await page.locator("section:has(h1) > p.text-sm").first().textContent().catch(() => "")) ?? "").split("·")[0]!.trim();
            turns.push({ n, block, kind: followup ? "followup" : "question", text, ms: Date.now() - t0 });
            if (text === prev) facts.problems.push(`#${n}: тот же вопрос второй раз подряд — «${text}»`);
            const alert = page.locator("main").getByRole("alert");
            if (await alert.count()) facts.problems.push(`#${n}: ошибка на экране — «${(await alert.first().textContent())?.trim()}»`);
            if (paid) {
              afterPay += 1;
              // вышли за «Детство» — вторая глава записана
              if (block && !/Детство/i.test(block) && afterPay > 1) {
                childhoodDoneAt = childhoodDoneAt || Date.now();
                await shot(page, facts, "07-third-section-question");
                break;
              }
              if (afterPay === 1) await shot(page, facts, "06b-childhood-question");
            }
            if (afterPay > 30) throw new Error("«Детство» не кончилось за 30 ответов");
            prev = text;
            t0 = Date.now();
            await page.locator('input[type="file"]').setInputFiles(audioFile(`otvet-${n}.wav`, 8));
            await page.getByRole("button", { name: "Отправить рассказ" }).click();
            await expect(page.getByText(/Спасибо! (Рассказ сохранён|Дополнение сохранено)\./)).toBeVisible({ timeout: 120_000 });
            const next = page.getByRole("button", { name: /^(Следующий вопрос|Дальше)$/ });
            await expect(finished.or(paywall).or(next).or(h1.filter({ hasNotText: text })).first()).toBeVisible({ timeout: 180_000 });
            if (await next.isVisible()) {
              if (!facts.chapterScreen) {
                facts.chapterScreen = (await page.locator("main").innerText()).slice(0, 500);
                await shot(page, facts, "04a-after-block");
              }
              await next.click();
            }
          }
          facts.turns = turns;
          facts.answers = turns.length;
          facts.rootsAnswers = turns.filter((t) => /Корни/.test(t.block)).length;
          facts.childhoodAnswers = turns.filter((t) => /Детство/.test(t.block)).length;
          facts.medianTurnMs = [...turns.map((t) => t.ms)].sort((a, b) => a - b)[Math.floor(turns.length / 2)];
          expect(paid, "стена оплаты после «Корней» была").toBe(true);
        },
      );

      // ── сборщик глав: в CI нет таймера (в проде / на staging — pg_cron раз в 5 мин, рассказ «отлёживается» 10 мин,
      // ASSEMBLE_DELAY_MS), поэтому шаги зовём сами, как e2e/admin.spec.ts. Меряем чистое время шагов.
      await step(page, facts, "4b сборщик: шаги /api/cron/assemble для «Корней» и «Детства»", async () => {
        const { data: tel } = await db().from("storytellers").select("id").eq("family_id", familyId).limit(1).single();
        const headers = { authorization: `Bearer ${E2E_ENV.CRON_SECRET}` };
        const out: Record<string, { units: string[]; ms: number }> = {};
        for (const block of ["roots", "childhood"]) {
          const units: string[] = [];
          const t0 = Date.now();
          let last: { unit?: string; status?: string; more?: boolean; note?: string } = { more: true };
          for (let i = 0; i < 15 && last.more; i++) {
            const r = await page.request.post("/api/cron/assemble", { headers, data: { family: familyId, storyteller: tel!.id, block }, timeout: 120_000 });
            if (!r.ok()) {
              units.push(`HTTP ${r.status()} ${(await r.text()).slice(0, 120)}`);
              break;
            }
            last = await r.json();
            units.push(`${last.unit}:${last.status}${last.note ? ` (${last.note})` : ""}`);
          }
          out[block] = { units, ms: Date.now() - t0 };
        }
        facts.assemble = out;
      });

      // ── хаб и две главы ──
      const chapterWait: Record<string, number | null> = { roots: null, childhood: null };
      await step(page, facts, "5 хаб: «Корни» и «Детство» — главами (ждём сборку)", async () => {
        await page.goto(`/f/${token}`, { timeout: 120_000 });
        facts.hubStatusesFirst = await page.locator("li[data-section]").evaluateAll((els) => els.map((e) => `${e.getAttribute("data-section")}:${e.getAttribute("data-status")}`));
        await shot(page, facts, "08a-hub-first", true);
        for (const [block, since] of [
          ["roots", rootsDoneAt],
          ["childhood", childhoodDoneAt],
        ] as const) {
          const t0 = Date.now();
          await expect(async () => {
            await page.goto(`/f/${token}`, { timeout: 120_000 });
            await expect(page.getByTestId("book-hub")).toBeVisible({ timeout: 30_000 });
            await expect(page.locator(`li[data-section="${block}"]`)).toHaveAttribute("data-status", "chapter", { timeout: 2_000 });
          }).toPass({ timeout: 2 * 60_000, intervals: [3000, 5000, 10_000] });
          chapterWait[block] = Date.now() - (since || t0);
        }
        facts.chapterWaitMs = chapterWait;
        facts.hubStatuses = await page.locator("li[data-section]").evaluateAll((els) => els.map((e) => `${e.getAttribute("data-section")}:${e.getAttribute("data-status")}`));
        await shot(page, facts, "08-hub", true);
        facts.hubSmall = await smallTargets(page, 48);
      });

      await step(page, facts, "6 раздел «Корни»: RU и 한국어 целиком", async () => {
        await page.goto(`/f/${token}/chapter/roots`, { timeout: 120_000 });
        await expect(page.getByTestId("section-page")).toHaveAttribute("data-status", "chapter");
        const ru = page.getByTestId("chapter-text-ru");
        await expect(ru).toBeVisible();
        facts.rootsRuScreen = (await ru.innerText()).slice(0, 300);
        await shot(page, facts, "09-roots-ru");
        await page.getByTestId("chapter-langs").getByRole("tab", { name: "한국어" }).click();
        const ko = page.getByTestId("chapter-text-ko");
        await expect(ko).toBeVisible();
        const koText = await ko.innerText();
        facts.rootsKoScreenChars = koText.length;
        facts.rootsKoScreen = koText.slice(0, 300);
        await shot(page, facts, "10-roots-ko");
        await page.goto(`/f/${token}/chapter/childhood`, { timeout: 120_000 });
        await expect(page.getByTestId("section-page")).toHaveAttribute("data-status", "chapter");
        await shot(page, facts, "11-childhood");
      });

      await step(page, facts, "7 база: главы, литературная запись, KR «Корни», распознавание", async () => {
        const d = db();
        const { data: ch } = await d.from("book_chapters").select("block, lang, status, text, scores, captions, checks, error, created_at, updated_at").eq("family_id", familyId);
        const { data: st } = await d.from("stories").select("id, block, status, created_at, updated_at, text_ru, transcript, transcript_live, asr_unsure, error").eq("family_id", familyId).order("created_at");
        const paras = (t: string | null) => (t ?? "").split(/\n{2,}/).filter((p) => p.trim()).length;
        facts.chapters = (ch ?? []).map((c) => {
          const s = (c.scores ?? {}) as { polish?: { stage?: string; applied?: boolean; issues?: unknown[] } };
          return { block: c.block, lang: c.lang, status: c.status, chars: (c.text ?? "").length, paragraphs: paras(c.text), captions: Array.isArray(c.captions) ? c.captions.length : null, polish: s.polish ? { stage: s.polish.stage, applied: s.polish.applied, issues: (s.polish.issues ?? []).length } : null, checks: JSON.stringify(c.checks ?? null).slice(0, 300), error: c.error, created_at: c.created_at, updated_at: c.updated_at };
        });
        const ruRoots = (ch ?? []).find((c) => c.block === "roots" && c.lang === "ru");
        const koRoots = (ch ?? []).find((c) => c.block === "roots" && c.lang === "ko");
        facts.krRoots = ruRoots && koRoots ? { ruParagraphs: paras(ruRoots.text), koParagraphs: paras(koRoots.text), ruChars: ruRoots.text.length, koChars: koRoots.text.length, koStatus: koRoots.status, same: paras(ruRoots.text) === paras(koRoots.text) } : { missing: !koRoots ? "ko" : "ru" };
        // время до главы по базе: последний рассказ блока → глава ready (updated_at)
        const last = (b: string) => Math.max(...(st ?? []).filter((s) => s.block === b).map((s) => Date.parse(s.created_at)));
        facts.chapterReadyAfterLastStorySec = Object.fromEntries(
          ["roots", "childhood"].map((b) => {
            const c = (ch ?? []).find((x) => x.block === b && x.lang === "ru" && x.status === "ready");
            return [b, c ? Math.round((Date.parse(c.updated_at) - last(b)) / 1000) : null];
          }),
        );
        facts.stories = (st ?? []).map((s) => ({ block: s.block, status: s.status, live: s.transcript_live != null, unsure: Array.isArray(s.asr_unsure) ? s.asr_unsure.length : s.asr_unsure, err: s.error ?? null }));
        facts.storiesFailed = (st ?? []).filter((s) => s.status !== "ready").length;
      });

      await step(page, facts, "8 «Решения» и «Проверьте слово» (asr_unsure подложен в один рассказ)", async () => {
        await page.goto(`/f/${token}/decisions`, { timeout: 120_000 });
        await expect(page.getByTestId("decisions-page")).toBeVisible();
        facts.decisionsBefore = (await page.getByTestId("decisions-page").innerText()).slice(0, 600);
        facts.wordChecksBefore = await page.getByTestId("word-check").count();
        await shot(page, facts, "12-decisions", true);
        // заглушка ИИ сомнений не даёт: кладём два «неуверенных» места книжной расшифровки, как в e2e word-check
        const d = db();
        const { data: s } = await d.from("stories").select("id, text_ru").eq("family_id", familyId).eq("status", "ready").not("text_ru", "is", null).limit(1).maybeSingle();
        if (!s) throw new Error("нет готового рассказа — некуда подложить сомнение");
        const word = ((s!.text_ru as string).match(/[А-ЯЁ][а-яё]{4,}/) ?? ["Уштобе"])[0];
        const sentence = ((s!.text_ru as string).split(/(?<=[.!?])\s+/).find((x) => x.includes(word)) ?? word).toLowerCase();
        await d.from("stories").update({ asr_unsure: [{ heard: word, suggestion: "", reason: "QA: расслышали неуверенно", sentence }] }).eq("id", s!.id);
        await page.reload();
        await expect(page.getByTestId("decisions-page")).toBeVisible();
        facts.wordChecksAfter = await page.getByTestId("word-check").count();
        if (facts.wordChecksAfter) await shot(page, facts, "13-word-check", true);
      });

      await step(page, facts, "9 PDF RU+KR", async () => {
        await page.goto(`/book/${token}`, { timeout: 120_000 });
        await shot(page, facts, "14-book");
        const t0 = Date.now();
        const res = await page.request.post(`/api/books/${familyId}/build?token=${token}`, { data: {}, timeout: 180_000 });
        expect(res.ok(), await res.text()).toBe(true);
        facts.pdfBuildMs = Date.now() - t0;
        facts.pdfStatus = (await res.json()).status;
        const pdf = await page.request.get(`/api/books/${familyId}/pdf?token=${token}`, { timeout: 120_000 });
        expect(pdf.status()).toBe(200);
        const body = await pdf.body();
        expect(body.subarray(0, 5).toString()).toBe("%PDF-");
        facts.pdfBytes = body.length;
        facts.pdfPages = (body.toString("latin1").match(/\/Type\s*\/Page[^s]/g) ?? []).length;
        writeFileSync(`${DIR}/${facts.project}-${mode}-book.pdf`, body);
      });

      await step(page, facts, "10 «Сказки и истории»", async () => {
        await page.goto(`/f/${token}`, { timeout: 120_000 });
        await page.getByTestId("tile-tales").click();
        await page.waitForURL(new RegExp(`/f/${token}/tales$`), { timeout: 120_000 });
        await expect(page.getByRole("heading", { level: 1, name: "Сказки и истории" })).toBeVisible();
        facts.tales = (await page.locator("main").innerText()).slice(0, 500);
        await shot(page, facts, "15-tales", true);
      });

      await step(page, facts, "11 допы", async () => {
        await page.goto(`/f/${token}`, { timeout: 120_000 });
        await page.getByTestId("tile-extras").click();
        await page.waitForURL(/\/extras\//, { timeout: 120_000 });
        const main = await page.locator("main").innerText();
        facts.extras = main.slice(0, 900);
        if (/Семейное древо[\s\S]{0,40}скоро/.test(main)) facts.problems.push("допы: «Семейное древо — скоро» при family_tree");
        await shot(page, facts, "16-extras", true);
        facts.extrasSmall = await smallTargets(page, 48);
      });
    } finally {
      dump(facts);
    }
  });
}
