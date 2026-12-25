// Две сказки на базе #466 (флаги little_story / tales_v2; в e2e FLAGS_ON не задан → все флаги включены). #532: две страницы.
// Две тестовые семьи пишутся прямо в локальную базу e2e (как синтетическое древо в tree-screens; в staging и прод не попадают):
//   • «Жақыпова Гүлнар Серікқызы», книга RU + KZ, пакет kz, внуки в древе (Әлихан, Алина, Тимур):
//     «История для самых маленьких» (/extras/<токен>/little-story) — подарок: пока книга не целиком — «Подарок откроется…»
//     и сколько осталось; «Сказка» (бывшая «Сказка 2.0», /extras/<токен>/tale2): 3 истории из 12 — «Сказка откроется,
//     когда…» и прогресс; ещё девять — порог набран; хаб → «Сказки и истории» → «Оформить сказку» (Ф2: экран «Тариф и
//     покупки») → «Оформить сказку · 6 900 ₸» (демо-оплата) → «Сказка оформлена (демо)» → «К сказке» → «Написать сказку» → 10 страниц,
//     обложка, мораль, «можно переписать ещё 1 раз». Книга целиком (остальные темы пропущены) → подарок открыт: внуки
//     галочками, посвящение только по именам, портрет на всю страницу, «Қазақша» — та же сказка, картинки те же;
//     «Написать заново» один раз — дальше «эта версия окончательная»;
//   • «Ким Анна Петровна», книга RU + KR, пакет koryo, внучка «Ким Алина» (name_ko 김알리나) — корейские PDF: посвящение
//     хангылем (#474).
// PDF обеих сказок (little: Pangolin + Gaegu, tale2: Kurale + Gowun Batang) на RU / KZ / KO → vitest
// (lib/book/pdf/tale.test.ts, TALE_PDF_IN) проверяет шрифт и буквы и рисует обложку и развороты → e2e-screens/tale/ (артефакт CI).
// Только проект iphone: обе семьи общие, второй браузер (pixel) переписывал бы их параллельно.
import { execFileSync } from "node:child_process";
import { mkdirSync, readdirSync, readFileSync, writeFileSync } from "node:fs";
import { expect, test } from "@playwright/test";
import { createClient, type SupabaseClient } from "@supabase/supabase-js";
import taleFixture from "@/fixtures/ai/tale.json";
import taleV2Fixture from "@/fixtures/ai/tale_v2.json";
import kkFixture from "@/fixtures/ai/translate.kk.json";
import { FIXTURE_STORY_SEEDS } from "@/fixtures/sample/family";
import { spineFor } from "@/content/questions/spine";

const DIR = "e2e-screens/tale";
/** Агенту без доступа к артефактам — снимки base64 в лог (только ветки z3/tale*) */
const LOG = (process.env.GITHUB_HEAD_REF ?? "").startsWith("z3/tale");

const id = (n: number) =>
  `00000000-0000-4000-8000-${(0x466000 + n).toString(16).padStart(12, "0")}`;
const KZ = { family: id(1), storyteller: id(2), token: "466a".repeat(16) };
const KO = { family: id(11), storyteller: id(12), token: "466b".repeat(16) };
const P = {
  gulnar: id(21),
  aizhan: id(22),
  alikhan: id(23),
  alina: id(24),
  timur: id(25),
  anna: id(31),
  olga: id(32),
  alinaKo: id(33),
};

let db: SupabaseClient;
const must = async (
  what: string,
  p: PromiseLike<{ error: { message: string } | null }>,
) => {
  const { error } = await p;
  if (error) throw new Error(`${what}: ${error.message}`);
};
/** Готовые истории демо: from…to по списку FIXTURE_STORY_SEEDS (у каждой свой раздел карты жизни) */
const stories = (
  family: string,
  storyteller: string,
  from: number,
  to: number,
) =>
  FIXTURE_STORY_SEEDS.slice(from, to).map((s, i) => ({
    family_id: family,
    storyteller_id: storyteller,
    block: s.block,
    question_id: s.question_id,
    transcript: s.transcript,
    text_ru: s.edit.text_ru,
    title: s.edit.title,
    quote: s.edit.quote,
    status: "ready",
    duration_sec: 120,
    created_at: new Date(Date.now() - (20 - from - i) * 60_000).toISOString(),
  }));

test.describe.configure({ mode: "serial" });

async function seed() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
  test.skip(!url || !key, "нужна локальная база e2e (supabase start)");
  db = createClient(url!, key!, { auth: { persistSession: false } });

  for (const f of [KZ, KO])
    await must(
      "удалить семью",
      db.from("families").delete().eq("id", f.family),
    );
  // #1564: заказы orders живут без внешнего ключа на семью (Р16 — переживают её удаление), а ключ идемпотентности
  // «Сказки» — семья + минута. Повтор Playwright в ту же минуту получал прошлый оплаченный заказ без права (права ушли
  // каскадом с семьёй) — `rights` 0. Тестовые семьи пересоздаются, поэтому их заказы чистим вместе с ними.
  await must(
    "удалить заказы тестовых семей",
    db.from("orders").delete().in("family_id", [KZ.family, KO.family]),
  );
  const person = (
    family: string,
    pid: string,
    name: string,
    gender: "f" | "m",
    birth: number,
    nameKo = "",
  ) => ({
    id: pid,
    family_id: family,
    kind: "person",
    name_ru: name,
    name_ko: nameKo,
    description: "",
    story_ids: [],
    source: "family",
    birth_year: birth,
    gender,
  });
  const parent = (family: string, from: string, to: string) => ({
    family_id: family,
    from_entity_id: from,
    to_entity_id: to,
    kind: "parent",
    source: "family",
  });
  // ---- RU + KZ, внуки в древе; 3 истории в 3 разделах (порог «Сказки 2.0» — 8 историй — не набран) ----
  await must(
    "семья KZ",
    db
      .from("families")
      .insert({
        id: KZ.family,
        name: "Сказка E2E · KZ",
        access_token: KZ.token,
        book_langs: ["ru", "kk"],
        culture_packs: ["general", "kz"],
      }),
  );
  await must(
    "рассказчица KZ",
    db
      .from("storytellers")
      .insert({
        id: KZ.storyteller,
        family_id: KZ.family,
        name: "Жақыпова Гүлнар Серікқызы",
        gender: "f",
        consent_at:
          "2026-11-20T10:00:00+05:00" /* #577: семья с записями — согласие уже было */,
      }),
  );
  await must(
    "люди KZ",
    db
      .from("family_entities")
      .insert([
        person(KZ.family, P.gulnar, "Жақыпова Гүлнар Серікқызы", "f", 1948),
        person(KZ.family, P.aizhan, "Айжан", "f", 1975),
        person(KZ.family, P.alikhan, "Нұрланов Әлихан Нұрланұлы", "m", 2012),
        person(KZ.family, P.alina, "Алина", "f", 2015),
        person(KZ.family, P.timur, "Тимур", "m", 2018),
      ]),
  );
  await must(
    "рассказчица на древе",
    db
      .from("storytellers")
      .update({ entity_id: P.gulnar })
      .eq("id", KZ.storyteller),
  );
  await must(
    "связи KZ",
    db
      .from("family_relations")
      .insert([
        parent(KZ.family, P.gulnar, P.aizhan),
        parent(KZ.family, P.aizhan, P.alikhan),
        parent(KZ.family, P.aizhan, P.alina),
        parent(KZ.family, P.aizhan, P.timur),
      ]),
  );
  await must(
    "главы KZ",
    db.from("stories").insert(stories(KZ.family, KZ.storyteller, 0, 3)),
  );
  // ---- RU + KR: 9 историй, внучка с корейским написанием имени (#474) ----
  await must(
    "семья KO",
    db
      .from("families")
      .insert({
        id: KO.family,
        name: "Сказка E2E · KO",
        access_token: KO.token,
        book_langs: ["ru", "ko"],
        culture_packs: ["general", "koryo"],
      }),
  );
  await must(
    "рассказчица KO",
    db
      .from("storytellers")
      .insert({
        id: KO.storyteller,
        family_id: KO.family,
        name: "Ким Анна Петровна",
        gender: "f",
        consent_at:
          "2026-11-20T10:00:00+05:00" /* #577: семья с записями — согласие уже было */,
      }),
  );
  await must(
    "люди KO",
    db
      .from("family_entities")
      .insert([
        person(KO.family, P.anna, "Ким Анна Петровна", "f", 1946, "김안나"),
        person(KO.family, P.olga, "Ольга", "f", 1972),
        person(KO.family, P.alinaKo, "Ким Алина", "f", 2016, "김알리나"),
      ]),
  );
  await must(
    "рассказчица KO на древе",
    db
      .from("storytellers")
      .update({ entity_id: P.anna })
      .eq("id", KO.storyteller),
  );
  await must(
    "связи KO",
    db
      .from("family_relations")
      .insert([
        parent(KO.family, P.anna, P.olga),
        parent(KO.family, P.olga, P.alinaKo),
      ]),
  );
  // 12 историй в 7 разделах (порог «Сказки 2.0» набран) и книга целиком (подарок открыт)
  await must(
    "главы KO",
    db
      .from("stories")
      .insert([
        ...stories(KO.family, KO.storyteller, 0, 7),
        ...stories(KO.family, KO.storyteller, 0, 5),
      ]),
  );
  await completeBook(KO.family, KO.storyteller, ["general", "koryo"]);
}

/**
 * #532: книга записана целиком — каждая обязательная тема костяка рассказана или осознанно пропущена. Тестовой семье хватает
 * пропусков (ответ-отказ, status skipped) по всем must-вопросам банка v1 (интервью шло без костяка).
 */
async function completeBook(
  family: string,
  storyteller: string,
  packs: string[],
) {
  const items = spineFor(packs).filter(
    (i) => i.level === "must" && !i.newQuestion,
  );
  await must(
    "книга целиком",
    db
      .from("stories")
      .insert(
        items.map((i) => ({
          family_id: family,
          storyteller_id: storyteller,
          block: i.block,
          question_id: i.questions[0]!,
          transcript: "Не хочу об этом.",
          status: "skipped",
        })),
      ),
  );
}

const shots: string[] = [];
test.afterAll(() => {
  if (!LOG) return;
  for (const f of shots)
    console.log(`SCREEN ${f} ${readFileSync(f).toString("base64")} END`);
});

test("две сказки — две страницы: подарок за книгу целиком, «Сказка» после покупки в допах, одна перегенерация, языки, PDF RU / KZ / KO", async ({
  page,
}) => {
  test.skip(
    test.info().project.name !== "iphone",
    "семьи общие — только один браузер",
  );
  test.setTimeout(300_000);
  await seed();
  mkdirSync(DIR, { recursive: true });
  const shot = async (name: string) => {
    await page.screenshot({
      path: `${DIR}/${name}.jpg`,
      type: "jpeg",
      quality: 60,
      fullPage: true,
    });
    shots.push(`${DIR}/${name}.jpg`);
  };
  const post = (data: Record<string, unknown>, token = KZ.token) =>
    page.request.post("/api/extras/tale", {
      headers: { "x-family-token": token },
      data,
    });

  await test.step("подарок до книги целиком: старая ссылка ведёт на свою страницу, «осталось …», сервер сказку не пишет", async () => {
    await page.goto(`/extras/${KZ.token}/tale`);
    await page.waitForURL(/\/little-story$/);
    await expect(
      page.getByRole("heading", {
        level: 1,
        name: "История для самых маленьких",
      }),
    ).toBeVisible();
    await expect(
      page.getByText("Подарок откроется, когда книга будет записана целиком"),
    ).toBeVisible();
    await expect(
      page.getByText(/Сейчас остал(ось|ись|ась) \d+ тем/),
    ).toBeVisible();
    await expect(
      page.getByRole("button", { name: "Написать сказку" }),
    ).toHaveCount(0);
    await shot("screen-00-gift-locked");
    const res = await post({ action: "write", kind: "little" });
    expect(res.status()).toBe(403);
    expect((await res.json()).message).toMatch(
      /^Подарок откроется, когда книга будет записана целиком/,
    );
    // на странице книги — «Подарок: история для самых маленьких» и сколько осталось
    await page.goto(`/f/${KZ.token}`);
    await expect(
      page.getByRole("link", {
        name: /Подарок: история для самых маленьких.*Откроется, когда книга будет записана целиком/,
      }),
    ).toBeVisible();
  });

  await test.step("D1 «Сказки и истории» (book_nav): хаб → плитка → две карточки «закрыта», «Что внутри» раскрывается", async () => {
    await page.goto(`/f/${KZ.token}`);
    const tile = page.getByTestId("tile-tales");
    await expect(tile).toContainText("Сказки и истории");
    await expect(tile).toContainText("малышам и постарше");
    await tile.click();
    await page.waitForURL(new RegExp(`/f/${KZ.token}/tales$`));
    await expect(
      page.getByRole("heading", { level: 1, name: "Сказки и истории" }),
    ).toBeVisible();
    await expect(page.getByText("동화와 이야기")).toBeVisible();
    const little = page.getByTestId("card-little");
    await expect(
      little.getByText("Малышам от 2–3 лет · подарок"),
    ).toBeVisible();
    await expect(little.getByText("закрыта")).toBeVisible();
    await expect(little.getByText(/\d из \d+ разделов/)).toBeVisible();
    await expect(
      little.getByRole("link", { name: "Продолжить запись" }),
    ).toHaveAttribute("href", `/record/${KZ.token}`);
    const tale = page.getByTestId("card-tale2");
    await expect(tale.getByText("Детям от 4–5 лет · 6 900 ₸")).toBeVisible();
    await expect(tale.getByText("закрыта")).toBeVisible();
    await expect(
      tale.getByRole("link", { name: "Оформить сказку" }),
    ).toHaveAttribute("href", `/checkout/${KZ.token}/plan#tale`);
    const inside = tale.getByRole("button", { name: "Что внутри" });
    await expect(inside).toHaveAttribute("aria-expanded", "false");
    await inside.click();
    await expect(inside).toHaveAttribute("aria-expanded", "true");
    await expect(
      tale.getByText("10 страниц с картинками во всю страницу"),
    ).toBeVisible();
    await expect(page.getByText(/2\.0/)).toHaveCount(0);
    await shot("screen-08-tales-locked");
  });

  await test.step("«Сказка»: 3 истории из 12 — «Сказка откроется, когда…» и прогресс; на экране покупок «Оформить» нет", async () => {
    await page.goto(`/extras/${KZ.token}/tale?kind=tale2`);
    await page.waitForURL(/\/tale2$/);
    await expect(
      page.getByRole("heading", { level: 1, name: "Сказка" }),
    ).toBeVisible();
    await expect(page.getByText(/Сказка 2\.0|5–10/)).toHaveCount(0);
    await expect(
      page.getByText(
        "Сказка откроется, когда в книге будет 12 историй из 4 разделов",
      ),
    ).toBeVisible();
    await expect(page.getByText("Готовые истории: 3 из 12")).toBeVisible();
    await expect(
      page.getByText("Разделы книги с историями: 3 из 4"),
    ).toBeVisible();
    await expect(page.getByRole("button", { name: /Оформить/ })).toHaveCount(0);
    await expect(
      page.getByRole("link", { name: "Записать ещё историю" }),
    ).toBeVisible();
    await expect(
      page.getByRole("link", { name: "← Сказки и истории" }),
    ).toHaveAttribute("href", `/f/${KZ.token}/tales`);
    await shot("screen-04-tale2-locked");
    // Ф2 (флаг payments_v2): сказку оформляют на экране «Тариф и покупки» — до порога «откроется после N историй, осталось K»
    await page.goto(`/checkout/${KZ.token}/plan`);
    await expect(
      page.locator("#tale").getByText("Откроется после 12 историй, осталось 9"),
    ).toBeVisible();
    await expect(page.getByRole("button", { name: /Оформить/ })).toHaveCount(0);
    // «Дополнения» — только купленное: сказки там нет
    await page.goto(`/extras/${KZ.token}`);
    await expect(page.locator("#tale")).toHaveCount(0);
    // сервер тоже не продаёт и не пишет сказку до порога
    for (const action of ["buy", "write"]) {
      const res = await post({ action, kind: "tale2" });
      expect(res.status(), action).toBe(409);
      expect((await res.json()).message).toMatch(/^Сказка откроется, когда/);
    }
  });

  await test.step("порог набран: хаб → Сказки и истории → Оформить сказку → оплата → К сказке → Написать сказку → 10 страниц", async () => {
    await must(
      "главы KZ, ещё девять",
      db
        .from("stories")
        .insert([
          ...stories(KZ.family, KZ.storyteller, 3, 7),
          ...stories(KZ.family, KZ.storyteller, 0, 5),
        ]),
    );
    // на странице сказки до покупки — не «Оформить», а «Оформить сказку →» (экран «Тариф и покупки»); без покупки сказка не пишется
    await page.goto(`/extras/${KZ.token}/tale2`);
    await expect(page.getByText(/Сказка откроется/)).toHaveCount(0);
    await expect(
      page.getByText(
        "Лучше всего сказка получается, когда книга записана целиком.",
      ),
    ).toBeVisible();
    await expect(page.getByRole("button", { name: /Оформить/ })).toHaveCount(0);
    await expect(
      page.getByRole("link", { name: "Оформить сказку →" }),
    ).toHaveAttribute("href", `/checkout/${KZ.token}/plan#tale`);
    const write = await post({ action: "write", kind: "tale2" });
    expect(write.status()).toBe(403); // не куплена — ни одного вызова ИИ

    await page.goto(`/f/${KZ.token}`);
    await page.getByTestId("tile-tales").click();
    await page.waitForURL(new RegExp(`/f/${KZ.token}/tales$`));
    await page
      .getByTestId("card-tale2")
      .getByRole("link", { name: "Оформить сказку" })
      .click();
    await page.waitForURL(new RegExp(`/checkout/${KZ.token}/plan#tale$`));
    const card = page.locator("#tale");
    await expect(card.getByText("Сказка", { exact: true })).toBeVisible();
    await expect(page.getByText(/Сказка 2\.0/)).toHaveCount(0);
    const buy = card.getByRole("button", { name: "Оформить сказку · 6 900 ₸" });
    await expect(buy).toBeVisible();
    expect((await buy.boundingBox())!.height).toBeGreaterThanOrEqual(48);
    await shot("screen-05a-extras-buy");
    await buy.click();
    await page.waitForURL(new RegExp(`/extras/${KZ.token}\\?tale=ok`));
    await expect(page.getByTestId("tale-bought")).toContainText(
      "Сказка оформлена (демо).",
    );
    await expect(card.getByText("оформлено")).toBeVisible();
    await shot("screen-05b-extras-bought");
    await page.getByRole("link", { name: "К сказке →" }).click();
    await page.waitForURL(/\/tale2$/);
    await expect(page.getByText("Оформлено · детям от 4–5 лет")).toBeVisible();
    for (const name of ["Әлихан", "Алина", "Тимур"])
      await expect(page.getByRole("checkbox", { name })).toBeChecked();
    await page.getByRole("button", { name: "Написать сказку" }).click();
    await expect(
      page.getByRole("heading", { level: 2, name: taleV2Fixture.title }),
    ).toBeVisible({ timeout: 60_000 });
    await expect(page.getByText("Внукам: Әлихан, Алина, Тимур")).toBeVisible();
    await expect(page.getByAltText("Обложка сказки")).toBeVisible({
      timeout: 60_000,
    });
    await expect(page.getByText(/Рисуем картинки/)).toHaveCount(0, {
      timeout: 90_000,
    }); // 10 страниц + обложка
    await shot("screen-05-tale2-cover");
    await page.getByRole("button", { name: "Следующая страница" }).click();
    await expect(
      page.getByAltText("Картинка к странице 1", { exact: true }),
    ).toBeVisible();
    await expect(page.getByText("1 / 10")).toBeVisible();
    await expect(page.getByText(taleV2Fixture.pages[0]!.text)).toBeVisible();
    await expect(
      page.getByRole("button", { name: "Перерисовать" }),
    ).toHaveCount(0); // отдельного «Перерисовать» нет
    await shot("screen-06-tale2-page");
    await expect(
      page.getByText(taleV2Fixture.moral, { exact: true }),
    ).toHaveCount(1); // последняя страница книжки — мораль
    await expect(
      page.getByText(
        "Можно переписать ещё 1 раз — заново и текст, и картинки.",
      ),
    ).toBeVisible();
    await expect(
      page.getByRole("link", { name: "Скачать PDF · A5" }),
    ).toHaveAttribute("href", /kind=tale2&lang=ru&size=A5/);
    // «Сказки и истории»: сказка оформлена — «Открыть сказку»
    await page.getByRole("link", { name: "← Сказки и истории" }).click();
    await page.waitForURL(new RegExp(`/f/${KZ.token}/tales$`));
    const tale = page.getByTestId("card-tale2");
    await expect(tale.getByText("оформлена")).toBeVisible();
    await expect(
      tale.getByRole("link", { name: "Открыть сказку" }),
    ).toHaveAttribute("href", `/extras/${KZ.token}/tale2`);
    await shot("screen-09-tales-tale-open");
    // повторная покупка — без второго заказа
    const again = await post({ action: "buy", kind: "tale2" });
    expect(again.status()).toBe(200);
    // S1а (флаг payments_v2 — в e2e включён): покупка — заказ orders, право — entitlements
    const { data: paidOrders, error: ordersErr } = await db.from("orders").select("items").eq("family_id", KZ.family).eq("status", "paid");
    expect(ordersErr).toBeNull();
    const taleOrders = (paidOrders ?? []).filter((o) => (o.items as { sku: string }[]).some((l) => l.sku === "extra.tale2"));
    expect(taleOrders).toHaveLength(1);
    const { count: rights } = await db
      .from("entitlements")
      .select("id", { count: "exact", head: true })
      .eq("family_id", KZ.family)
      .eq("sku", "extra.tale2")
      .is("revoked_at", null);
    expect(rights).toBe(1);
  });

  await test.step("книга целиком → подарок открыт: внуки из древа галочками, по умолчанию все; финал включён", async () => {
    await completeBook(KZ.family, KZ.storyteller, ["general", "kz"]);
    await page.goto(`/f/${KZ.token}`);
    await page
      .getByRole("link", {
        name: /Подарок: история для самых маленьких.*подарок ждёт вас/,
      })
      .click();
    await page.waitForURL(/\/little-story$/);
    await expect(page.getByText(/Подарок откроется/)).toHaveCount(0);
    for (const name of ["Әлихан", "Алина", "Тимур"])
      await expect(page.getByRole("checkbox", { name })).toBeChecked();
    await expect(page.getByText("Нұрланұлы")).toHaveCount(0); // только имена
    await expect(
      page.getByRole("checkbox", { name: /эта девочка — твоя бабушка/ }),
    ).toBeChecked();
    await expect(
      page.getByLabel(
        "Для кого сказка? Имя внука или внучки (можно пропустить)",
      ),
    ).toHaveCount(0);
    await page.getByRole("checkbox", { name: "Тимур" }).uncheck();
    await shot("screen-01-choose");
  });

  await test.step("«Написать сказку» → обложка на всю страницу: название и посвящение Әлихан и Алина, без Тимура", async () => {
    await page.getByRole("button", { name: "Написать сказку" }).click();
    await expect(
      page.getByRole("heading", { level: 2, name: taleFixture.title }),
    ).toBeVisible({ timeout: 60_000 });
    await expect(page.getByText("Внукам: Әлихан, Алина")).toBeVisible();
    await expect(
      page.getByRole("checkbox", { name: "Тимур" }),
    ).not.toBeChecked();
    await expect(page.getByAltText("Обложка сказки")).toBeVisible({
      timeout: 30_000,
    });
    await shot("screen-02-little-cover");
  });

  await test.step("страница — картинка-портрет и текст поверх; «Қазақша» — та же сказка, картинки не перерисовываются", async () => {
    await page.getByRole("button", { name: "Следующая страница" }).click();
    const img = page.getByAltText("Картинка к странице 1", { exact: true });
    await expect(img).toBeVisible({ timeout: 30_000 });
    const box = await img.boundingBox();
    expect(box!.height / box!.width).toBeGreaterThan(1.4); // портрет 2:3, не квадрат
    await expect(page.getByText(taleFixture.pages[0]!.text)).toBeVisible();
    const before = await img.getAttribute("src");
    await page.getByRole("button", { name: "Қазақша" }).click();
    await expect(
      page.getByText(kkFixture.text.slice(0, 40)).first(),
    ).toBeVisible({ timeout: 30_000 });
    await expect(page.getByRole("button", { name: "Қазақша" })).toHaveAttribute(
      "aria-pressed",
      "true",
    );
    expect(await img.getAttribute("src")).toBe(before);
    await shot("screen-03-little-kk");
    await expect(
      page.getByRole("link", { name: "Скачать PDF · A5" }),
    ).toHaveAttribute("href", /kind=little&lang=kk&size=A5/);
    await expect(
      page.getByRole("link", { name: "Скачать PDF · A4" }),
    ).toBeVisible();
  });

  await test.step("«Написать заново» — один раз, с подтверждением; дальше «эта версия окончательная», сервер — 409", async () => {
    await expect(
      page.getByText(
        "Можно переписать ещё 1 раз — заново и текст, и картинки.",
      ),
    ).toBeVisible();
    await page.getByRole("button", { name: "Написать заново" }).click();
    await expect(
      page.getByText("Точно написать заново? Эта версия сказки не сохранится."),
    ).toBeVisible();
    // #1999: нажали дважды — второе нажатие не уводит по ссылке, которая встала под палец
    const here = page.url();
    await page.getByRole("button", { name: "Да, написать заново" }).dblclick();
    await page.waitForTimeout(1500);
    expect(page.url(), "второе нажатие увело со страницы сказки").toBe(here);
    await expect(
      page.getByText(
        "Сказку уже переписали один раз — эта версия окончательная.",
      ),
    ).toBeVisible({ timeout: 60_000 });
    await expect(
      page.getByRole("heading", { level: 2, name: taleFixture.title }),
    ).toBeVisible();
    await expect(
      page.getByRole("button", { name: "Написать заново" }),
    ).toHaveCount(0);
    await shot("screen-07-little-final");
    const res = await post({ action: "write", kind: "little", again: true });
    expect(res.status()).toBe(409);
    // «Сказка 2.0» на месте, её попытка не тронута
    const t2 = await (
      await page.request.get(`/api/extras/tale?token=${KZ.token}&kind=tale2`)
    ).json();
    expect(t2.access).toMatchObject({
      open: true,
      source: "purchase",
      rewritesLeft: 1,
    });
  });

  await test.step("корейская семья: подарок открыт, «Сказка 2.0» куплена — обе сказки написаны, картинки на месте", async () => {
    expect(
      (await post({ action: "buy", kind: "tale2" }, KO.token)).status(),
    ).toBe(200);
    for (const kind of ["little", "tale2"] as const) {
      let res = await post({ action: "write", kind }, KO.token);
      expect(res.status(), kind).toBe(200);
      let view = await res.json();
      // #614: «Сказка 2.0» пишется по шагам задания (сюжет → текст), каждый шаг — свой запрос: после первого сказка
      // «пишется», страниц ещё нет, следующий шаг ждёт (resume) — шлём write ещё раз, как это делает страница
      if (kind === "tale2") {
        expect(view).toMatchObject({
          status: "writing",
          resume: true,
          pages: [],
        });
        expect(JSON.stringify(view)).not.toContain("obstacles"); // семье план не показываем
      }
      for (
        let step = 0;
        step < 4 && view.status === "writing" && view.resume;
        step++
      ) {
        res = await post({ action: "write", kind }, KO.token);
        expect(res.status(), `${kind}, шаг ${step + 2}`).toBe(200);
        view = await res.json();
      }
      expect(view.status, kind).toBe("ready");
      expect(view.pages).toHaveLength(kind === "tale2" ? 10 : 4);
      // картинки первых страниц и обложки — для снимков (заглушка mock, SVG-портрет)
      for (const p of kind === "tale2" ? [100, 0, 1, 2, 3] : [0, 1, 2, 3]) {
        const img = await post(
          { action: "illustrate", kind, page: p },
          KO.token,
        );
        expect(img.status(), `${kind} ${p}`).toBe(200);
      }
    }
  });

  const pdfs: string[] = [];
  await test.step("PDF: little / tale2 × RU / KZ / KO; A4; чужой язык и выключенный продукт — 404", async () => {
    for (const kind of ["little", "tale2"] as const) {
      for (const [lang, token] of [
        ["ru", KZ.token],
        ["kk", KZ.token],
        ["ko", KO.token],
      ] as const) {
        const res = await page.request.get(
          `/api/extras/tale/pdf?token=${token}&kind=${kind}&lang=${lang}`,
          { timeout: 60_000 },
        );
        expect(res.status(), `${kind}-${lang}`).toBe(200);
        expect(res.headers()["content-type"]).toContain("application/pdf");
        const file = `${DIR}/${kind}-${lang}.pdf`;
        writeFileSync(file, await res.body());
        pdfs.push(`${kind}-${lang}=${file}`);
      }
    }
    const a4 = await page.request.get(
      `/api/extras/tale/pdf?token=${KO.token}&kind=tale2&lang=ru&size=A4`,
      { timeout: 60_000 },
    );
    expect(a4.status()).toBe(200);
    expect(a4.headers()["content-disposition"]).toContain("skazka-a4.pdf");
    // язык не из книги семьи: 404
    const bad = await page.request.get(
      `/api/extras/tale/pdf?token=${KO.token}&kind=tale2&lang=kk`,
    );
    expect(bad.status()).toBe(404);
  });

  await test.step("шрифты и буквы в PDF, корейское посвящение хангылем, снимки обложки и разворотов", async () => {
    execFileSync("npx", ["vitest", "run", "lib/book/pdf/tale.test.ts"], {
      stdio: "inherit",
      timeout: 180_000,
      env: {
        ...process.env,
        TALE_PDF_OUT: DIR,
        TALE_PDF_IN: pdfs.join(","),
        TALE_PDF_KO_NAME: "알리나",
        AI_MODE: "mock",
      },
    });
    const sheets = readdirSync(DIR).filter((f) =>
      /^site-sheet-(little|tale2)-(ru|kk|ko)\.png$/.test(f),
    );
    expect(sheets.length).toBeGreaterThanOrEqual(6);
    for (const f of sheets) shots.push(`${DIR}/${f}`);
  });
});
