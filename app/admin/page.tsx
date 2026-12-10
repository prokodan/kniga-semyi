// /admin — пульт питча (I12): сброс демо-семьи одной кнопкой, режим сцены, ссылки демо, голоса демо.
// 2B: сброс, ссылки и голоса фикстуры «демо v1» — только на превью (staging) и локально. В проде (VERCEL_ENV=production) вместо
// них — демо прода «Пак» и «Хан» (lib/demo): ссылки на их карточки в /admin/families, без токенов.
// Вкладка «Семьи» (#201) — /admin/families: все семьи, главы, книга, цена.
// Вход по ADMIN_PIN — та же cookie, что у /admin/ai и /center.
import type { Metadata } from "next";
import Link from "next/link";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { Section, btnCls, btnGhostCls, inputCls, Notice } from "@/components/admin/ui";
import { DEMO_FAMILY, DEMO_KIOSK_FAMILY, DEMO_KIOSK_STORY, DEMO_STORAGE_PREFIX, DEMO_STORY_SEEDS, DEMO_STORYTELLER } from "@/fixtures/demo/family";
import { requestOrigin } from "@/lib/book/chapter";
import { PLAYABLE_SUFFIX } from "@/lib/book/playable";
import { BUCKETS, getDbOrNull } from "@/lib/db";
import { audioExt } from "@/lib/db/access";
import { getObjectStore } from "@/lib/db/storage";
import { PROD_DEMO, seedDemoBlocked } from "@/lib/demo";
import { env, getVercelEnv } from "@/lib/env";
import { flag } from "@/lib/flags";
import { playableCopyInBackground } from "@/lib/pipeline/audio-copy-run";
import { isStageMode, STAGE_TIMEOUT_MS } from "@/lib/stage";
import { DEMO_VOICE_KEYS, demoLinks, seedDemo } from "@/scripts/seed-demo";
import { clientIp, tryAdminPin } from "./ai/_lib/attempts";
import { pinMatches } from "./ai/_lib/pin";
import { endAdminSession, isAdmin, isAdminConfigured, startAdminSession } from "./ai/_lib/session";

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
  ...Object.fromEntries(DEMO_STORY_SEEDS.map((s) => [s.key, `Ким · «${s.edit.title}»`])),
  [DEMO_KIOSK_STORY.key]: `Киоск · «${DEMO_KIOSK_STORY.edit.title}»`,
  consent: "Ким · голосовое согласие",
};

// ---------------- server actions ----------------

async function login(fd: FormData) {
  "use server";
  const pin = String(fd.get("pin") ?? "");
  const r = await tryAdminPin(pin, clientIp(await headers()), (p) => pinMatches(env.adminPin(), p));
  if (!r.ok) back("err", r.message === "PIN не подошёл" ? "Неверный PIN." : r.message);
  await startAdminSession();
  redirect(PATH);
}

async function logout() {
  "use server";
  await endAdminSession();
  redirect(PATH);
}

async function resetDemo() {
  "use server";
  if (!(await isAdmin())) back("err", "Сессия истекла — введите PIN ещё раз.");
  const blocked = seedDemoBlocked();
  if (blocked) back("err", `Сброс демо здесь выключен: ${blocked}.`);
  let message: string;
  try {
    // Книгу собирает ручка /api/books (в её функции лежат шрифты PDF)
    const r = await seedDemo({ origin: await requestOrigin(), book: "http" });
    const voices = r.voices.missing.length ? ` Голосов ${r.voices.found} из ${r.voices.total}.` : "";
    const book = r.book.status === "ready" ? `книга ${r.book.pages ?? "?"} стр.` : `книга: ${r.book.status}${r.book.error ? ` (${r.book.error})` : ""}`;
    message = `Демо сброшено за ${(r.ms / 1000).toFixed(1)} с: ${r.chapters} глав, сказка, история киоска, ${book}.${voices}`;
  } catch (e) {
    console.error("[admin] сброс демо:", e);
    back("err", `Сброс не удался: ${e instanceof Error ? e.message : String(e)}`);
  }
  revalidatePath(PATH);
  back("ok", message);
}

async function uploadVoice(fd: FormData) {
  "use server";
  if (!(await isAdmin())) back("err", "Сессия истекла — введите PIN ещё раз.");
  if (seedDemoBlocked()) back("err", "Голоса фикстуры демо загружаются только на превью (staging) и локально.");
  const key = String(fd.get("key") ?? "");
  const file = fd.get("file");
  if (!(DEMO_VOICE_KEYS as readonly string[]).includes(key)) back("err", "Выберите, к какой главе голос.");
  if (fd.get("consent") !== "on") back("err", "Без согласия человека, чей это голос, загружать нельзя.");
  if (!(file instanceof File) || file.size === 0) back("err", "Выберите файл с записью.");
  if (file.size > MAX_VOICE_BYTES) back("err", "Файл больше 1 МБ — запишите покороче (до минуты).");
  const ext = audioExt(file.type || "audio/mp4");
  if (!ext) back("err", "Этот формат не подходит. Подойдут m4a, mp3, webm, ogg, wav.");
  const db = getDbOrNull();
  if (!db) back("err", "База не настроена.");

  try {
    const folder = DEMO_STORAGE_PREFIX;
    const store = getObjectStore(db);
    const old = await store.list(BUCKETS.audio, folder, { limit: 200 }).catch(() => []);
    // #348: и копию для iPhone `<key>.aac.m4a` (#325) — иначе плеер до ночи играл бы старый голос
    const stale = old
      .filter((f) => f.name.replace(/\.[a-z0-9]+$/i, "") === key || f.name === `${key}${PLAYABLE_SUFFIX}`)
      .map((f) => `${folder}/${f.name}`);
    if (stale.length) await store.delete(BUCKETS.audio, stale).catch(() => 0);
    const path = `${folder}/${key}.${ext}`;
    await store.put(BUCKETS.audio, path, Buffer.from(await file.arrayBuffer()), { contentType: file.type || "audio/mp4", upsert: true });
    // Сразу привязываем к демо, без сброса
    if (key === "consent") await db.from("storytellers").update({ consent_audio_url: path }).eq("id", DEMO_STORYTELLER.id);
    else {
      const storyId = key === DEMO_KIOSK_STORY.key ? DEMO_KIOSK_STORY.id : DEMO_STORY_SEEDS.find((s) => s.key === key)?.id;
      if (storyId) {
        await db.from("stories").update({ audio_url: path }).eq("id", storyId);
        playableCopyInBackground(storyId, path); // #347: webm / ogg → копия для iPhone сразу
      }
    }
  } catch (e) {
    back("err", `Голос не загрузился: ${e instanceof Error ? e.message : String(e)}`);
  }
  revalidatePath(PATH);
  back("ok", `Голос «${VOICE_LABEL[key] ?? key}» загружен и привязан к демо.`);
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
  const db = getDbOrNull();
  if (!db) return null;
  const [fam, stories, books, files, kiosk] = await Promise.all([
    db.from("families").select("id").eq("id", DEMO_FAMILY.id).maybeSingle(),
    db.from("stories").select("id, status, audio_url").eq("family_id", DEMO_FAMILY.id).is("parent_story_id", null),
    db.from("books").select("status, page_count").eq("family_id", DEMO_FAMILY.id).order("created_at", { ascending: false }).limit(1),
    getObjectStore(db).list(BUCKETS.audio, DEMO_STORAGE_PREFIX, { limit: 200 }).catch(() => []),
    db.from("stories").select("id").eq("id", DEMO_KIOSK_STORY.id).maybeSingle(),
  ]);
  const rows = (stories.data ?? []) as { status: string; audio_url: string | null }[];
  const b = (books.data?.[0] ?? null) as { status: string; page_count: number | null } | null;
  return {
    exists: Boolean(fam.data),
    chapters: rows.filter((r) => r.status === "ready").length,
    withVoice: rows.filter((r) => r.audio_url).length,
    book: b ? (b.status === "ready" ? `готова, ${b.page_count ?? "?"} стр.` : b.status) : "нет",
    voices: new Set(files.filter((f) => !f.isFolder).map((f) => f.name.replace(/\.[a-z0-9]+$/i, ""))),
    kiosk: Boolean(kiosk.data),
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
    return (
      <Shell>
        {err ? <Notice tone="err">{err}</Notice> : null}
        <form action={login} className="flex flex-col gap-3 rounded-card border border-line bg-paper p-5">
          <label className="flex flex-col gap-1">
            <span className="text-ink-soft">PIN администратора</span>
            <input className={inputCls} name="pin" type="password" inputMode="numeric" autoComplete="current-password" required autoFocus />
          </label>
          <button className={btnCls} type="submit">
            Войти
          </button>
        </form>
      </Shell>
    );
  }

  const origin = (env.prodUrl() ?? (await requestOrigin())).replace(/\/+$/, "");
  // 2B: в проде фикстуры демо v1 нет — её блоки не показываем и не читаем, только демо прода «Пак» и «Хан»
  const prodSite = getVercelEnv() === "production";
  let state: DemoState | null = null;
  let loadError: string | null = null;
  try {
    if (!prodSite) state = await loadState();
  } catch (e) {
    loadError = e instanceof Error ? e.message : String(e);
  }
  const stage = isStageMode();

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
      {loadError ? <Notice tone="err">Не удалось прочитать демо: {loadError}</Notice> : null}
      {!prodSite && !state && !loadError ? <Notice tone="info">База не настроена — сброс демо работает только с Supabase.</Notice> : null}

      {prodSite ? (
        <Section
          title="Демо прода"
          hint="Настоящие демо-книги (is_demo), их не пересоздают и не удаляют; имя и ссылки демо видны в «Семьи» без раскрытия. Фикстура демо — только на превью (staging): Actions → seed-demo."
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
            title="Демо-семья"
            hint={
              <>
                Вымышленный рассказчик {DEMO_STORYTELLER.name} — подписан как пример. Сброс пересоздаёт главы, уточнения, сказку, историю киоска и
                книгу; ссылки и QR остаются прежними. Фикстура для превью (staging) и тестов — в проде её нет (2B). Из терминала: <code>npm run seed:demo</code> на локальной базе, из GitHub: Actions → seed-demo (staging).
              </>
            }
          >
            {state ? (
              <ul className="flex flex-col gap-1 text-ink-soft">
                <li>Семья: {state.exists ? "есть" : "нет — нажмите «Сбросить демо»"}</li>
                <li>
                  Готовых глав: {state.chapters} из {DEMO_STORY_SEEDS.length}, с голосом: {state.withVoice}
                </li>
                <li>Книга: {state.book}</li>
                <li>История киоска: {state.kiosk ? "есть" : "нет"}</li>
              </ul>
            ) : null}
            <form action={resetDemo}>
              <button className={`${btnCls} w-full`} type="submit">
                Сбросить демо
              </button>
            </form>
          </Section>

          <Section title="Ссылки демо" hint="Открывать с телефона. Токен семьи фиксированный.">
            <ul className="flex flex-col gap-2">
              {demoLinks().map((l) => (
                <li key={l.path}>
                  <a href={`${origin}${l.path}`} className="flex min-h-12 items-center rounded-button border border-line bg-paper px-4 break-all">
                    {l.label}
                  </a>
                </li>
              ))}
            </ul>
            <p className="text-xs text-muted">Семья киоска: {DEMO_KIOSK_FAMILY.name}.</p>
          </Section>

          <Section
            title="Голоса демо"
            hint="Только запись человека, который согласился озвучить вымышленного рассказчика. Файл до 1 МБ (около минуты). Привязывается сразу и переживает сброс."
          >
            <ul className="grid grid-cols-1 gap-1 text-sm sm:grid-cols-2">
              {DEMO_VOICE_KEYS.map((k) => (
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
                {DEMO_VOICE_KEYS.map((k) => (
                  <option key={k} value={k}>
                    {VOICE_LABEL[k] ?? k}
                  </option>
                ))}
              </select>
              <input className={inputCls} name="file" type="file" accept="audio/*" required />
              <label className="flex min-h-12 items-center gap-3">
                <input type="checkbox" name="consent" required className="size-6" />
                <span>Человек, чей это голос, согласен, что запись звучит в демо как пример</span>
              </label>
              <button className={btnCls} type="submit">
                Загрузить голос
              </button>
            </form>
          </Section>
        </>
      )}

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
    </Shell>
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
