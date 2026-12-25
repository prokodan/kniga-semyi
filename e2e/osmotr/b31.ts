// Б3-1: общее для своих сценариев чата «Семья»: вымышленная книга одним запросом, готовые рассказы, читатель, микрофон с кусками.
import { createClient, type SupabaseClient } from "@supabase/supabase-js";
import type { Page } from "@playwright/test";
import { FIXTURE_STORY_SEEDS } from "@/fixtures/sample/family";
import { spineFor } from "@/content/questions/spine";
import { adminLogin, wav } from "../support";
import { expect, type Osm } from "./stand";
import { CHAT } from "./run";
import { DELIVERY } from "../delivery";

export type Family = { token: string; familyId: string; storytellerId: string; name: string };

export function db(): SupabaseClient {
  return createClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.SUPABASE_SERVICE_ROLE_KEY!, { auth: { persistSession: false } });
}
export async function must<T = unknown>(what: string, p: PromiseLike<{ data?: unknown; error: { message: string } | null }>): Promise<T> {
  const { data, error } = await p;
  if (error) throw new Error(`${what}: ${error.message}`);
  return data as T;
}

/** Книга той же ручкой, что форма /start, но без экрана. */
export async function newBook(osm: Osm, page: Page, o: { what: string; packs?: string; spoken?: string; book?: string; region?: string; narrator?: string; welcome?: boolean }): Promise<Family> {
  const name = osm.bookName(o.what);
  const res = await page.request.post("/api/families", {
    multipart: { region: o.region ?? "KZ", name, storytellerName: o.narrator ?? "Вымышленная Мария", packs: o.packs ?? "kz", spoken: o.spoken ?? "ru", book: o.book ?? "ru", consent: "1" },
  });
  expect(res.status(), `POST /api/families: ${await res.text()}`).toBe(201);
  const f = (await res.json()) as Family;
  osm.secret(f.token);
  if (!o.welcome) await page.request.post("/api/welcome", { headers: { "x-family-token": f.token }, data: { action: "done" } });
  return { ...f, name };
}

/** Готовые рассказы демо — прямо в местную базу стенда. */
/**
 * `own` — рассказ словами самой записи (расшифровка = текст). Без него тексты образца — пересказ: дословны 25–43 % фраз,
 * а проверка голоса требует 55 %, поэтому главу из них сборка отклоняет ВСЕГДА. Нужна собранная глава — ставить `own`.
 */
export async function readyStories(f: Family, n: number, o: { block?: string; status?: string; own?: boolean; extra?: Record<string, unknown> } = {}) {
  const seeds = o.block ? FIXTURE_STORY_SEEDS.filter((s) => s.block === o.block) : FIXTURE_STORY_SEEDS;
  return must<{ id: string }[]>(
    "рассказы",
    db()
      .from("stories")
      .insert(
        Array.from({ length: n }, (_, i) => {
          const s = seeds[i % seeds.length]!;
          return {
            family_id: f.familyId, storyteller_id: f.storytellerId, block: s.block, question_id: s.question_id, transcript: o.own ? s.edit.text_ru : s.transcript,
            text_ru: s.edit.text_ru, title: s.edit.title, quote: s.edit.quote, status: o.status ?? "ready", duration_sec: 120,
            created_at: new Date(Date.now() - (60 - i) * 60_000).toISOString(), ...o.extra,
          };
        }),
      )
      .select("id"),
  );
}

/** Все обязательные темы пропущены: книга «записана целиком». */
export async function wholeBook(f: Family, packs = ["general", "kz"]) {
  await must(
    "книга целиком",
    db()
      .from("stories")
      .insert(spineFor(packs).filter((i) => i.level === "must" && !i.newQuestion).map((i) => ({ family_id: f.familyId, storyteller_id: f.storytellerId, block: i.block, question_id: i.questions[0]!, transcript: "Не хочу об этом.", status: "skipped" }))),
  );
}

export type ChapterSeed = { block?: string; lang: string; title: string; text: string; epigraph?: string; scores?: Record<string, unknown>; story_order?: string[] };
export async function chapters(f: Family, list: ChapterSeed[]) {
  await must(
    "главы",
    db().from("book_chapters").insert(
      list.map((c) => ({ family_id: f.familyId, storyteller_id: f.storytellerId, source_hash: "osm-b31", checks: [], gaps: [], attempts: 1, error: null, block: c.block ?? "roots", status: "ready", story_order: c.story_order ?? [], captions: [], lang: c.lang, title: c.title, epigraph: c.epigraph ?? null, text: c.text, scores: c.scores ?? {} })),
    ),
  );
}

/** Флаги одной книге (как поле «Флаги» в /admin/families). */
export async function labs(f: Family, list: string[]) {
  await must("флаги книги", db().from("families").update({ labs: list }).eq("id", f.familyId));
}

/** Демо-оплата ручкой, которой платит экран. */
export async function pay(page: Page, f: Family, plan: string, key = crypto.randomUUID()) {
  const res = await page.request.post("/api/checkout", { headers: { "x-family-token": f.token }, data: { plan, extras: [], idempotencyKey: key, ...(plan.startsWith("print-") ? { delivery: DELIVERY } : {}) } });
  expect(res.ok(), await res.text()).toBe(true);
}

/** Рассказчик: ссылка книги без входа, у которой уже есть владелец (отдельной роли участника у рассказчика нет). */
export async function narrator(osm: Osm, f: Family): Promise<{ page: Page; token: string }> {
  const owner = await must<{ account_id: string }[]>("владелец", db().from("family_members").select("account_id").eq("family_id", f.familyId).eq("role", "owner"));
  if (!owner[0]) throw new Error("у книги нет владельца: заведите её вошедшим (signedIn)");
  return { page: await osm.person(), token: f.token };
}

/** Участник книги со входом по почте в своём окне. Возвращает окно и его личную ссылку на книгу. */
export async function member(osm: Osm, f: Family, role: "owner" | "editor" | "viewer"): Promise<{ page: Page; token: string; email: string }> {
  const page = await osm.person();
  const email = osm.email(role);
  await osm.login(email, page, "/account");
  const id = await accountId(page, email);
  await must(role, db().from("family_members").insert({ family_id: f.familyId, account_id: id, role }));
  await page.goto("/account");
  const row = page.getByTestId("account-books").locator("li", { hasText: f.name });
  await row.getByTestId("account-book-open").click();
  await expect(page).toHaveURL(/\/f\/[0-9a-f]{64}/);
  const token = /\/f\/([0-9a-f]{64})/.exec(page.url())![1]!;
  osm.secret(token);
  return { page, token, email };
}

/** Аккаунт вошедшего: почта в базе зашифрована, поэтому через книгу-метку, которую он создаёт сам. */
async function accountId(page: Page, email: string): Promise<string> {
  const name = `метка ${email}`;
  const res = await page.request.post("/api/families", { multipart: { region: "KZ", name, storytellerName: "Метка", packs: "kz", spoken: "ru", book: "ru", consent: "1" } });
  expect(res.status(), await res.text()).toBe(201);
  const { familyId } = (await res.json()) as { familyId: string };
  const rows = await must<{ account_id: string }[]>("аккаунт", db().from("family_members").select("account_id").eq("family_id", familyId));
  if (!rows[0]) throw new Error("книга вошедшего не привязалась к его аккаунту");
  await db().from("families").delete().eq("id", familyId);
  return rows[0].account_id;
}

/** Промокод −N % из админки: своё окно, чтобы вход команды не смешался с семьёй. */
export async function promoCode(osm: Osm, pct = 20): Promise<string> {
  const p = await osm.person();
  const code = `B31${Math.random().toString(36).slice(2, 9)}`.toUpperCase();
  await adminLogin(p, "/admin");
  await p.goto("/admin/promo");
  const form = p.getByTestId("promo-create");
  await form.locator('input[name="title"]').fill(`${CHAT} ${code}`);
  await form.locator('input[name="value"]').fill(String(pct));
  await form.locator('input[name="code"]').fill(code);
  await form.getByRole("button", { name: "Создать" }).click();
  await expect(p.getByTestId("promo-created")).toContainText("создана", { timeout: 20_000 });
  return code;
}

/** Микрофон-заглушка: куски раз в секунду, как настоящий MediaRecorder (из e2e/recorder.family.spec). */
export async function mic(page: Page, seconds = 10) {
  await page.addInitScript((b64: string) => {
    const bytes = Uint8Array.from(atob(b64), (c) => c.charCodeAt(0));
    const PARTS = 20;
    const size = Math.ceil(bytes.length / PARTS);
    class T {
      kind = "audio"; enabled = true; readyState = "live"; onended = null; onmute = null;
      stop() { this.readyState = "ended"; }
      addEventListener() {} removeEventListener() {}
      getSettings() { return {}; }
    }
    class S { t = [new T()]; getTracks() { return this.t; } getAudioTracks() { return this.t; } }
    class R {
      static isTypeSupported(m: string) { return /^audio\/(mp4|webm)/.test(m); }
      state = "inactive"; mimeType: string; part = 0; timer: ReturnType<typeof setInterval> | null = null;
      ondataavailable: ((e: { data: Blob }) => void) | null = null; onstop: (() => void) | null = null; onerror: (() => void) | null = null;
      stream: unknown;
      constructor(s: unknown, o?: { mimeType?: string }) { this.stream = s; this.mimeType = o?.mimeType ?? "audio/mp4"; }
      emit(all = false) {
        const end = all ? PARTS : Math.min(PARTS, this.part + 1);
        if (end <= this.part) return;
        const data = new Blob([bytes.slice(this.part * size, end * size)], { type: this.mimeType.split(";")[0] });
        this.part = end;
        this.ondataavailable?.({ data });
      }
      start(ms?: number) { this.state = "recording"; if (ms) this.timer = setInterval(() => this.state === "recording" && this.emit(), ms); }
      pause() { this.state = "paused"; }
      resume() { this.state = "recording"; }
      requestData() { this.emit(); }
      stop() {
        if (this.state === "inactive") return;
        this.state = "inactive";
        if (this.timer) clearInterval(this.timer);
        setTimeout(() => { this.emit(true); this.onstop?.(); }, 0);
      }
    }
    Object.defineProperty(navigator, "mediaDevices", { configurable: true, value: { getUserMedia: async () => new S(), enumerateDevices: async () => [] } });
    Object.defineProperty(window, "MediaRecorder", { configurable: true, writable: true, value: R });
  }, wav(seconds).toString("base64"));
}

/** Видимый текст главной части экрана — для сверок и заметок. */
export const seen = async (page: Page) => (await page.locator("body").innerText()).replace(/\s+/g, " ").trim();
export const ENGLISH = /Failed to fetch|Load failed|NetworkError|network connection was lost|TypeError|Internal Server Error/i;

/** Свой человек со входом по почте: книги, созданные через его окно, — его книги. */
export async function signedIn(osm: Osm, who = "owner"): Promise<Page> {
  const page = await osm.person();
  await osm.login(osm.email(who), page, "/account");
  return page;
}

export type Order = { id: string; number: number; status: string; amount_kzt: number; discount_kzt: number; refunded_kzt?: number };
export const orders = (f: Family) => must<Order[]>("заказы", db().from("orders").select("*").eq("family_id", f.familyId).order("created_at"));
/** Сумма на экране: пробелы между тысячами неразрывные. */
export const kzt = (n: number) => new RegExp(`(^|[^\\d])${String(n).replace(/(\d)(?=(\d{3})+$)/g, "$1\\s")}\\s₸`);

/** Промокод или подарок кампанией в админке, все поля по желанию. */
export async function campaign(osm: Osm, o: { gift?: string; pct?: number; maxUses?: number } = {}): Promise<string> {
  const p = await osm.person();
  const code = `B31${Math.random().toString(36).slice(2, 9)}`.toUpperCase();
  await adminLogin(p, "/admin");
  await p.goto("/admin/promo");
  const form = p.getByTestId("promo-create");
  if (o.gift) {
    await form.locator('input[name="kind"][value="gift"]').check();
    await form.locator('select[name="giftSku"]').selectOption(o.gift);
    await form.locator('input[name="confirm"]').check(); // 100 % — отдаём бесплатно
  } else await form.locator('input[name="value"]').fill(String(o.pct ?? 20));
  await form.locator('input[name="title"]').fill(`${CHAT} ${code}`);
  if (await form.locator('input[name="maxUses"]').isVisible().catch(() => false)) await form.locator('input[name="maxUses"]').fill(String(o.maxUses ?? 50));
  if (!o.gift && (await form.locator('input[name="code"]').isVisible().catch(() => false))) await form.locator('input[name="code"]').fill(code);
  await form.getByRole("button", { name: "Создать" }).click();
  const made = p.getByTestId("promo-created");
  await expect(made).toBeVisible({ timeout: 20_000 });
  const real = o.gift ? ((await p.getByTestId("promo-codes").locator("li").first().textContent().catch(() => "")) ?? "").trim() : code;
  await p.context().close();
  return real || code;
}

/** Команда: возврат заказа из /admin/families. amount — часть, net — «вычет проверил». Возвращает строку-итог. */
export async function refund(p: Page, order: Order, o: { amount?: number; net?: boolean; reason?: string; via?: Order } = {}): Promise<string> {
  p.setDefaultTimeout(20_000); // без предела пустая карточка держала бы сценарий до общего времени
  await adminLogin(p, "/admin");
  await p.goto("/admin/families?n=all");
  const box = p.locator("details").filter({ has: p.locator("summary", { hasText: o.amount ? `Вернуть часть заказа № ${(o.via ?? order).number}` : new RegExp(`^\\s*Вернуть заказ № ${(o.via ?? order).number}\\s*$`) }) }).last();
  // карточка семьи может быть свёрнута
  await box.evaluate((e) => {
    for (let x: Element | null = e; x; x = x.parentElement) if (x instanceof HTMLDetailsElement) x.open = true;
  });
  const form = box.locator("form");
  if (o.amount) await form.locator('input[name="amount"]').fill(String(o.amount));
  const reason = form.locator('select[name="reason"]');
  await reason.selectOption(o.reason ?? "family_request");
  if (o.net) await form.locator('input[name="net"]').check();
  // via: команда видит форму другого заказа семьи, номер подменяем — так проверяется отказ сервера
  // Остаток в форме — от чужого заказа (#1980): убираем, иначе сервер остановится раньше, на «Остаток изменился».
  if (o.via) await form.locator('input[name="order"]').evaluate((e, id) => { (e as HTMLInputElement).form?.querySelector('input[name="left"]')?.remove(); (e as HTMLInputElement).value = id; }, order.id);
  await Promise.all([p.waitForURL(/[?&](ok|err)=/, { timeout: 20_000 }), form.locator('button[type="submit"]').click()]);
  const u = new URL(p.url());
  return u.searchParams.get("ok") ?? `отказ: ${u.searchParams.get("err")}`;
}
