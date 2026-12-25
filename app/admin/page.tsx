// /admin — пульт питча (I12): сброс фикстуры одной кнопкой, режим сцены, ссылки и голоса фикстуры.
// 2B: сброс, ссылки и голоса фикстуры — только на превью (staging) и локально. В проде (VERCEL_ENV=production) вместо
// них — демо прода «Пак» и «Хан» (lib/demo): ссылки на их карточки в /admin/families, без токенов.
// Вкладка «Семьи» (#201) — /admin/families: все семьи, главы, книга, цена.
// Вход по ADMIN_PIN — та же cookie, что у /admin/ai и /center.
import type { Metadata } from "next";
import Link from "next/link";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { Section, btnCls, btnGhostCls, inputCls, Notice } from "@/components/admin/ui";
import { FIXTURE_FAMILY, FIXTURE_KIOSK_FAMILY, FIXTURE_KIOSK_STORY, FIXTURE_STORAGE_PREFIX, FIXTURE_STORY_SEEDS, FIXTURE_STORYTELLER } from "@/fixtures/sample/family";
import { requestOrigin } from "@/lib/book/chapter";
import { PLAYABLE_SUFFIX } from "@/lib/book/playable";
import { BUCKETS } from "@/lib/db";
import { adminDemo } from "@/lib/db/admin";
import { audioExt } from "@/lib/db/access";
import { objectStoreOrNull } from "@/lib/db/storage/server";
import { PROD_DEMO } from "@/lib/demo";
import { seedFixtureBlocked } from "@/lib/fixture";
import { env, getVercelEnv } from "@/lib/env";
import { centersOn } from "@/lib/centers/on";
import { flag } from "@/lib/flags";
import { currentPreview } from "@/lib/flags/preview";
import { PREVIEW_DAYS, previewSecret } from "@/lib/flags/preview-cookie";
import { turnPreviewOff, turnPreviewOn } from "@/app/_ui/preview-actions";
import { playableCopyInBackground } from "@/lib/pipeline/audio-copy-run";
import { isStageMode, STAGE_TIMEOUT_MS } from "@/lib/stage";
import { FIXTURE_VOICE_KEYS, fixtureLinks, seedFixture } from "@/scripts/seed-fixture";
import { clientIp, tryAdminPin } from "./ai/_lib/attempts";
import { pinMatches } from "./ai/_lib/pin";
import { endAdminSession, isAdmin, isAdminConfigured, startAdminSession } from "./ai/_lib/session";
import { allowed } from "@/lib/authz/server";
import { authService, clearSessionCookie, sessionToken } from "@/lib/auth/server";
import { accountWithoutStaff, currentStaff, pinFallbackOn, staffLoginOn, staffOn } from "@/lib/staff/server";
import { STAFF_ROLE_RU } from "@/lib/staff/types";
import { labLinks, labOnSite, labVisible, operationsLinks, superLinks, type MenuLink } from "./_lib/menu";

export const dynamic = "force-dynamic";
export const maxDuration = 60;
export const metadata: Metadata = { title: "Пульт питча · админка · Книга семьи", robots: { index: false, follow: false } };

const PATH = "/admin";
/** Лимит тела server action в Next по умолчанию — 1 МБ (≈ 1 минута m4a с телефона). */
const MAX_VOICE_BYTES = 1024 * 1024 - 16 * 1024;

type Search = Promise<Record<string, string | string[] | undefined>>;
const one = (v: string | string[] | undefined) => (Array.isArray(v) ? v[0] : v);

function back(kind: "ok" | "err", message: string): never {
  redirect(`${PATH}?${new URLSearchParams({ [kind]: message }).toString()}`);
}

const VOICE_LABEL: Record<string, string> = {
  ...Object.fromEntries(FIXTURE_STORY_SEEDS.map((s) => [s.key, `Ким · «${s.edit.title}»`])),
  [FIXTURE_KIOSK_STORY.key]: `Киоск · «${FIXTURE_KIOSK_STORY.edit.title}»`,
  consent: "Ким · голосовое согласие",
};

// ---------------- server actions ----------------

async function login(fd: FormData) {
  "use server";
  if (!pinFallbackOn()) back("err", "Вход по PIN выключен — войдите кодом на почту.");
  const pin = String(fd.get("pin") ?? "");
  const r = await tryAdminPin(pin, clientIp(await headers()), (p) => pinMatches(env.adminPin(), p));
  if (!r.ok) back("err", r.message === "PIN не подошёл" ? "Неверный PIN." : r.message);
  await startAdminSession();
  redirect(PATH);
}

async function logout() {
  "use server";
  await endAdminSession();
  // А5-1: сотрудник, вошедший кодом на почту, — выходим и из аккаунта (сессия ks_session)
  if (await currentStaff()) {
    const a = authService();
    if (a.ok) await a.service.logout(await sessionToken()).catch(() => undefined);
    await clearSessionCookie();
  }
  redirect(PATH);
}

async function resetDemo() {
  "use server";
  if (!(await isAdmin())) back("err", "Сессия истекла — введите PIN ещё раз.");
  const blocked = seedFixtureBlocked();
  if (blocked) back("err", `Сброс фикстуры здесь выключен: ${blocked}.`);
  let message: string;
  try {
    // Книгу собирает ручка /api/books (в её функции лежат шрифты PDF)
    const r = await seedFixture({ origin: await requestOrigin(), book: "http" });
    const voices = r.voices.missing.length ? ` Голосов ${r.voices.found} из ${r.voices.total}.` : "";
    const book = r.book.status === "ready" ? `книга ${r.book.pages ?? "?"} стр.` : `книга: ${r.book.status}${r.book.error ? ` (${r.book.error})` : ""}`;
    message = `Фикстура сброшена за ${(r.ms / 1000).toFixed(1)} с: ${r.chapters} глав, сказка, история киоска, ${book}.${voices}`;
  } catch (e) {
    console.error("[admin] сброс фикстуры:", e);
    back("err", `Сброс не удался: ${e instanceof Error ? e.message : String(e)}`);
  }
  revalidatePath(PATH);
  back("ok", message);
}

async function uploadVoice(fd: FormData) {
  "use server";
  if (!(await isAdmin())) back("err", "Сессия истекла — введите PIN ещё раз.");
  if (seedFixtureBlocked()) back("err", "Голоса фикстуры загружаются только на превью (staging) и локально.");
  const key = String(fd.get("key") ?? "");
  const file = fd.get("file");
  if (!(FIXTURE_VOICE_KEYS as readonly string[]).includes(key)) back("err", "Выберите, к какой главе голос.");
  if (fd.get("consent") !== "on") back("err", "Без согласия человека, чей это голос, загружать нельзя.");
  if (!(file instanceof File) || file.size === 0) back("err", "Выберите файл с записью.");
  if (file.size > MAX_VOICE_BYTES) back("err", "Файл больше 1 МБ — запишите покороче (до минуты).");
  const ext = audioExt(file.type || "audio/mp4");
  if (!ext) back("err", "Этот формат не подходит. Подойдут m4a, mp3, webm, ogg, wav.");
  const store = objectStoreOrNull();
  const demo = adminDemo();
  if (!store || !demo) back("err", "База не настроена.");

  try {
    const folder = FIXTURE_STORAGE_PREFIX;
    const old = await store.list(BUCKETS.audio, folder, { limit: 200 }).catch(() => []);
    // #348: и копию для iPhone `<key>.aac.m4a` (#325) — иначе плеер до ночи играл бы старый голос
    const stale = old
      .filter((f) => f.name.replace(/\.[a-z0-9]+$/i, "") === key || f.name === `${key}${PLAYABLE_SUFFIX}`)
      .map((f) => `${folder}/${f.name}`);
    if (stale.length) await store.delete(BUCKETS.audio, stale).catch(() => 0);
    const path = `${folder}/${key}.${ext}`;
    await store.put(BUCKETS.audio, path, Buffer.from(await file.arrayBuffer()), { contentType: file.type || "audio/mp4", upsert: true });
    // Сразу привязываем к демо, без сброса
    // как раньше: сбой привязки не меняет ответ «загружен» (ошибку только пишем в лог — без путей и содержимого)
    const logFail = (e: unknown) => console.error("[admin] привязка голоса:", e instanceof Error ? e.message : e);
    if (key === "consent") await demo.setConsentAudio(FIXTURE_STORYTELLER.id, path).catch(logFail);
    else {
      const storyId = key === FIXTURE_KIOSK_STORY.key ? FIXTURE_KIOSK_STORY.id : FIXTURE_STORY_SEEDS.find((s) => s.key === key)?.id;
      if (storyId) {
        await demo.setStoryAudio(storyId, path).catch(logFail);
        playableCopyInBackground(storyId, path); // #347: webm / ogg → копия для iPhone сразу
      }
    }
  } catch (e) {
    back("err", `Голос не загрузился: ${e instanceof Error ? e.message : String(e)}`);
  }
  revalidatePath(PATH);
  back("ok", `Голос «${VOICE_LABEL[key] ?? key}» загружен и привязан к фикстуре.`);
}

// ---------------- состояние демо ----------------

interface DemoState {
  exists: boolean;
  chapters: number;
  withVoice: number;
  book: string;
  voices: Set<string>;
  kiosk: boolean;
}

async function loadState(): Promise<DemoState | null> {
  const store = objectStoreOrNull();
  const demo = adminDemo();
  if (!store || !demo) return null;
  const [st, files] = await Promise.all([
    demo.demoState(FIXTURE_FAMILY.id, FIXTURE_KIOSK_STORY.id),
    store.list(BUCKETS.audio, FIXTURE_STORAGE_PREFIX, { limit: 200 }).catch(() => []),
  ]);
  const b = st.book;
  return {
    exists: st.familyExists,
    chapters: st.stories.filter((r) => r.status === "ready").length,
    withVoice: st.stories.filter((r) => r.audio_url).length,
    book: b ? (b.status === "ready" ? `готова, ${b.page_count ?? "?"} стр.` : b.status) : "нет",
    voices: new Set(files.filter((f) => !f.isFolder).map((f) => f.name.replace(/\.[a-z0-9]+$/i, ""))),
    kiosk: st.kioskStoryExists,
  };
}

// ---------------- страница ----------------

export default async function AdminPage({ searchParams }: { searchParams: Search }) {
  const sp = await searchParams;
  const ok = one(sp.ok);
  const err = one(sp.err);

  if (!isAdminConfigured()) {
    return (
      <Shell>
        <Notice tone="info">Админка выключена: задайте ADMIN_PIN в Vercel → Environment Variables и сделайте redeploy.</Notice>
      </Shell>
    );
  }

  if (!(await isAdmin())) {
    // А5-1 (staff_v1): сотрудник входит кодом на почту (тот же вход, что у семей); PIN — запасной (ADMIN_PIN_FALLBACK=off снимает)
    const staffLogin = staffLoginOn();
    const notStaff = staffLogin && (await accountWithoutStaff());
    return (
      <Shell>
        {err ? <Notice tone="err">{err}</Notice> : null}
        {notStaff ? <Notice tone="err">Вы вошли, но этой почты нет среди сотрудников. Попросите суперадмина добавить её в «Сотрудники».</Notice> : null}
        {staffLogin ? (
          <Link href="/login?next=/admin" className={btnCls} data-testid="admin-staff-login">
            Войти кодом на почту
          </Link>
        ) : null}
        {pinFallbackOn() && env.adminPin() ? (
          <form action={login} className="flex flex-col gap-3 rounded-card border border-line bg-paper p-5">
            <label className="flex flex-col gap-1">
              <span className="text-ink-soft">{staffLogin ? "Запасной вход: PIN администратора" : "PIN администратора"}</span>
              <input className={inputCls} name="pin" type="password" inputMode="numeric" autoComplete="current-password" required autoFocus={!staffLogin} />
            </label>
            <button className={staffLogin ? btnGhostCls : btnCls} type="submit">
              Войти
            </button>
          </form>
        ) : null}
      </Shell>
    );
  }

  const origin = (env.prodUrl() ?? (await requestOrigin())).replace(/\/+$/, "");
  // 2B: в проде фикстуры нет — её блоки не показываем и не читаем, только демо прода «Пак» и «Хан»
  const prodSite = getVercelEnv() === "production";
  let state: DemoState | null = null;
  let loadError: string | null = null;
  try {
    if (!prodSite) state = await loadState();
  } catch (e) {
    loadError = e instanceof Error ? e.message : String(e);
  }
  const stage = isStageMode();
  const preview = await currentPreview();
  // Ф2 (флаг accounts_v1): меню «Операции» / «Лаборатория»; «Лаборатория» — по праву lab и по умолчанию вне Production
  const split = flag("accounts_v1");
  // А5-1 (staff_v1): «Лаборатория» — по праву lab и в Production (ADMIN_LAB=off прячет); без staff_v1 — как в Ф2
  const canLab = await allowed("staff", { action: "lab" });
  const lab = split && (staffOn() ? labVisible(canLab, process.env.ADMIN_LAB) : labOnSite(getVercelEnv(), process.env.ADMIN_LAB) && canLab);
  const me = await currentStaff();
  const supers = staffOn()
    ? superLinks({
        staff: await allowed("staff", { action: "staff_manage" }),
        access: await allowed("staff", { action: "open_grant" }),
        platform: await allowed("staff", { action: "platform_manage" }),
      })
    : [];

  return (
    <Shell
      right={
        <form action={logout}>
          <button className={btnGhostCls} type="submit">
            Выйти
          </button>
        </form>
      }
    >
      {ok ? <Notice tone="ok">{ok}</Notice> : null}
      {err ? <Notice tone="err">{err}</Notice> : null}
      {staffOn() ? (
        <p className="text-sm text-ink-soft" data-testid="admin-who">
          {me ? `Вы вошли кодом на почту · роль: ${STAFF_ROLE_RU[me.row.role]}` : "Вы вошли по запасному PIN (суперадмин без личности в журнале)"}
        </p>
      ) : null}
      {loadError ? <Notice tone="err">Не удалось прочитать фикстуру: {loadError}</Notice> : null}
      {!prodSite && !state && !loadError ? <Notice tone="info">База не настроена — сброс фикстуры работает только с Supabase.</Notice> : null}

      {prodSite ? (
        <Section
          title="Демо прода"
          hint="Настоящие демо-книги (is_demo), их не пересоздают и не удаляют; имя и ссылки демо видны в «Семьи» без раскрытия. Фикстура — только на превью (staging): Actions → seed-fixture."
        >
          <ul className="flex flex-col gap-2">
            {PROD_DEMO.map((d) => (
              <li key={d.id}>
                <Link
                  href={`/admin/families?source=${d.source}#family-${d.id}`}
                  className="flex min-h-12 items-center rounded-button border border-line bg-paper px-4"
                >
                  {d.label} · {d.id.slice(0, 8)}
                </Link>
              </li>
            ))}
          </ul>
        </Section>
      ) : (
        <>
          <Section
            title="Фикстура: семья Ким"
            hint={
              <>
                Вымышленный рассказчик {FIXTURE_STORYTELLER.name} — подписан как пример. Сброс пересоздаёт главы, уточнения, сказку, историю киоска и
                книгу; ссылки и QR остаются прежними. Фикстура для превью (staging) и тестов — в проде её нет (2B). Из терминала: <code>npm run seed:fixture</code> на локальной базе, из GitHub: Actions → seed-fixture (staging).
              </>
            }
          >
            {state ? (
              <ul className="flex flex-col gap-1 text-ink-soft">
                <li>Семья: {state.exists ? "есть" : "нет — нажмите «Сбросить фикстуру»"}</li>
                <li>
                  Готовых глав: {state.chapters} из {FIXTURE_STORY_SEEDS.length}, с голосом: {state.withVoice}
                </li>
                <li>Книга: {state.book}</li>
                <li>История киоска: {state.kiosk ? "есть" : "нет"}</li>
              </ul>
            ) : null}
            <form action={resetDemo}>
              <button className={`${btnCls} w-full`} type="submit">
                Сбросить фикстуру
              </button>
            </form>
          </Section>

          <Section title="Ссылки фикстуры" hint="Открывать с телефона. Токен семьи фиксированный.">
            <ul className="flex flex-col gap-2">
              {fixtureLinks().map((l) => (
                <li key={l.path}>
                  <a href={`${origin}${l.path}`} className="flex min-h-12 items-center rounded-button border border-line bg-paper px-4 break-all">
                    {l.label}
                  </a>
                </li>
              ))}
            </ul>
            <p className="text-xs text-muted">Семья киоска: {FIXTURE_KIOSK_FAMILY.name}.</p>
          </Section>

          <Section
            title="Голоса фикстуры"
            hint="Только запись человека, который согласился озвучить вымышленного рассказчика. Файл до 1 МБ (около минуты). Привязывается сразу и переживает сброс."
          >
            <ul className="grid grid-cols-1 gap-1 text-sm sm:grid-cols-2">
              {FIXTURE_VOICE_KEYS.map((k) => (
                <li key={k} className={state?.voices.has(k) ? "text-success" : "text-muted"}>
                  {state?.voices.has(k) ? "✓" : "○"} {VOICE_LABEL[k] ?? k}
                </li>
              ))}
            </ul>
            <form action={uploadVoice} className="flex flex-col gap-3">
              <select name="key" className={inputCls} required defaultValue="">
                <option value="" disabled>
                  К какой главе голос
                </option>
                {FIXTURE_VOICE_KEYS.map((k) => (
                  <option key={k} value={k}>
                    {VOICE_LABEL[k] ?? k}
                  </option>
                ))}
              </select>
              <input className={inputCls} name="file" type="file" accept="audio/*" required />
              <label className="flex min-h-12 items-center gap-3">
                <input type="checkbox" name="consent" required className="size-6" />
                <span>Человек, чей это голос, согласен, что запись звучит в фикстуре как пример</span>
              </label>
              <button className={btnCls} type="submit">
                Загрузить голос
              </button>
            </form>
          </Section>
        </>
      )}

      <Section
        title={`Смотреть сайт в v3: ${preview ? "включено" : "выключено"}`}
        hint={`Новый дизайн увидите только вы и только в этом браузере, ${PREVIEW_DAYS} дней. Письма, PDF семей и другие устройства не меняются. Выключить можно здесь или кнопкой на плашке.`}
      >
        {previewSecret() ? (
          <form action={preview ? turnPreviewOff : turnPreviewOn}>
            <button className={`${preview ? btnGhostCls : btnCls} w-full`} type="submit" data-testid="admin-preview-toggle">
              {preview ? "Выключить предпросмотр" : "Смотреть сайт в v3"}
            </button>
          </form>
        ) : (
          <Notice tone="info">Не настроено: нет серверного секрета для подписи (AUTH_PEPPER или ключ базы).</Notice>
        )}
      </Section>

      <Section
        title={`Режим сцены: ${stage ? "включён" : "выключен"}`}
        hint={
          stage
            ? `Шаг ИИ фикстуры демо без ответа за ${STAGE_TIMEOUT_MS / 1000} с → заранее готовый результат (в логах Vercel «[stage]»). Настоящих семей и демо «Пак» / «Хан» не касается.`
            : "Наследие питча 27.11: готовые ответы есть только у фикстуры демо (staging, CI). На проде STAGE_MODE не нужен."
        }
      >
        <p className="text-sm text-muted">Демо прода «Пак» и «Хан» — обычные книги в базе: режим сцены им ответы не подставляет.</p>
      </Section>

      {/* Ф2 (флаг accounts_v1): меню — «Операции» и «Лаборатория» (по праву lab и по умолчанию вне Production); адреса прежние */}
      {split ? (
        <>
          <MenuSection title="Операции" hint="Семьи, заявки, печать, оплаты, удаление, журнал доступа, сообщения о проблемах." links={operationsLinks({ rod: flag("rod_v1"), centers: centersOn(), messages: await allowed("staff", { action: "service_manage" }) })} testId="admin-ops" />
          {supers.length ? (
            <MenuSection title="Суперадминка" hint="Сотрудники и роли, доступ к семье (break-glass), провайдеры, регион по стране." links={supers} testId="admin-super" />
          ) : null}
          {lab ? (
            <MenuSection
              title="Лаборатория"
              hint="Инструменты команды: главы сборщика, качество, носители, ИИ, голос, сказки. По умолчанию видна только на превью (staging)."
              links={labLinks({ quality: flag("quality_loop") })}
              testId="admin-lab"
            />
          ) : null}
        </>
      ) : (
        <>
        <Link href="/admin/families" className="flex min-h-12 items-center justify-center rounded-button border border-line bg-paper px-4">
          Семьи: главы, книги, цена →
        </Link>
        <Link href="/admin/ai" className="flex min-h-12 items-center justify-center rounded-button border border-line bg-paper px-4">
          ИИ: расход и провайдеры →
        </Link>
        <Link href="/admin/reviews" className="flex min-h-12 items-center justify-center rounded-button border border-line bg-paper px-4">
          Носители: ссылки на проверку перевода →
        </Link>
        {/* #572: голос вопросов интервью — выбор голоса, библиотека дублей, произношение имён (внутренний инструмент) */}
        <Link href="/admin/voice" className="flex min-h-12 items-center justify-center rounded-button border border-line bg-paper px-4">
          Голос вопросов: голос, дубли, произношение →
        </Link>
        {/* #447: главы сборщика и пробелы костяка */}
        <Link href="/admin/chapters" className="flex min-h-12 items-center justify-center rounded-button border border-line bg-paper px-4">
          Главы сборщика: проверки и пробелы →
        </Link>
        {/* #614: «Сказка 2.0» — план сказки и результат проверки кода; семье план не показываем */}
        <Link href="/admin/tales" className="flex min-h-12 items-center justify-center rounded-button border border-line bg-paper px-4">
          Сказки 2.0: план и проверка →
        </Link>
        {/* А2г: регионы данных — только просмотр (изменение — суперадминка А5 / А6) */}
        <Link href="/admin/regions" className="flex min-h-12 items-center justify-center rounded-button border border-line bg-paper px-4">
          Регионы данных: семьи по регионам, регион по стране →
        </Link>
        {/* #352: контур качества — только где включён флаг quality_loop (staging) */}
        {flag("quality_loop") ? (
          <Link href="/admin/quality" className="flex min-h-12 items-center justify-center rounded-button border border-line bg-paper px-4">
            Качество: банк проверок, прогоны →
          </Link>
        ) : null}
        </>
      )}
    </Shell>
  );
}

function MenuSection({ title, hint, links, testId }: { title: string; hint: string; links: readonly MenuLink[]; testId: string }) {
  return (
    <Section title={title} hint={hint}>
      <ul data-testid={testId} className="flex flex-col gap-2">
        {links.map((l) => (
          <li key={l.label}>
            <Link href={l.href} className="flex min-h-12 items-center rounded-button border border-line bg-paper px-4">
              {l.label}
            </Link>
          </li>
        ))}
      </ul>
    </Section>
  );
}

function Shell({ children, right }: { children: React.ReactNode; right?: React.ReactNode }) {
  return (
    <main className="mx-auto flex max-w-2xl flex-col gap-4 px-4 py-6 sm:px-6">
      <header className="flex min-h-14 items-center justify-between gap-3 border-b border-line pb-3">
        <div>
          <p className="text-xs tracking-widest text-muted uppercase">Книга семьи · админка</p>
          <h1 className="font-serif text-2xl">Пульт питча</h1>
        </div>
        {right}
      </header>
      {children}
    </main>
  );
}
