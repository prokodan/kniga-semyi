// /admin — «Сегодня» (3А): что ждёт ответа, со счётчиками и по правам. Меню из 8 разделов рисует layout. Здесь же вход и выход,
// «Смотреть сайт в v3» и тестовые инструменты (?view=tools, на проде их нет).
// Вход — кодом на почту (staff_v1) или запасным ADMIN_PIN: та же cookie, что у остальных страниц админки и /center.
import type { Metadata } from "next";
import Link from "next/link";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { Suspense } from "react";
import { ActionForm, SubmitButton } from "@/components/ui/form";
import { Section, btnCls, btnGhostCls, inputCls, Notice } from "@/components/admin/ui";
import { env, getVercelEnv } from "@/lib/env";
import { currentPreview } from "@/lib/flags/preview";
import { PREVIEW_DAYS, previewSecret } from "@/lib/flags/preview-cookie";
import { turnPreviewOff, turnPreviewOn } from "@/app/_ui/preview-actions";
import { clientIp, tryAdminPin } from "./ai/_lib/attempts";
import { pinMatches } from "./ai/_lib/pin";
import { endAdminSession, isAdmin, isAdminConfigured, isLab, startAdminSession } from "./ai/_lib/session";
import { authService, clearSessionCookie, sessionToken } from "@/lib/auth/server";
import { accountWithoutStaff, currentStaff, pinFallbackOn, staffLoginOn, staffOn } from "@/lib/staff/server";
import { STAFF_ROLE_RU } from "@/lib/staff/types";
import { navRights } from "./_lib/nav-server";
import { loadToday } from "./_lib/today";
import { Tools } from "./_ui/Tools";

export const dynamic = "force-dynamic";
export const maxDuration = 60;
export const metadata: Metadata = { title: "Сегодня · админка · Книга семьи", robots: { index: false, follow: false } };

const PATH = "/admin";

type Search = Promise<Record<string, string | string[] | undefined>>;
const one = (v: string | string[] | undefined) => (Array.isArray(v) ? v[0] : v);

function back(kind: "ok" | "err", message: string): never {
  redirect(`${PATH}?${new URLSearchParams({ [kind]: message }).toString()}`);
}

async function login(fd: FormData) {
  "use server";
  if (!pinFallbackOn()) back("err", "Вход по PIN выключен — войдите кодом на почту.");
  const pin = String(fd.get("pin") ?? "");
  const r = await tryAdminPin(pin, clientIp(await headers()), (p) => pinMatches(env.adminPin(), p));
  if (!r.ok) back("err", r.message === "PIN не подошёл" ? "Неверный PIN." : r.message);
  await startAdminSession();
  revalidatePath(PATH, "layout"); // меню в layout: без этого осталось бы «не вошёл»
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
  revalidatePath(PATH, "layout");
  redirect(PATH);
}

export default async function AdminPage({ searchParams }: { searchParams: Search }) {
  const sp = await searchParams;
  const ok = one(sp.ok);
  const err = one(sp.err);

  if (!isAdminConfigured()) {
    return (
      <Shell title="Вход в админку">
        <Notice tone="info">Админка выключена: задайте ADMIN_PIN в Vercel → Environment Variables и сделайте redeploy.</Notice>
      </Shell>
    );
  }

  if (!(await isAdmin())) {
    // А5-1 (staff_v1): сотрудник входит кодом на почту (тот же вход, что у семей); PIN — запасной (ADMIN_PIN_FALLBACK=off снимает)
    const staffLogin = staffLoginOn();
    const notStaff = staffLogin && (await accountWithoutStaff());
    return (
      <Shell title="Вход в админку">
        {err ? <Notice tone="err">{err}</Notice> : null}
        {notStaff ? <Notice tone="err">Вы вошли, но этой почты нет среди сотрудников. Попросите суперадмина добавить её в «Сотрудники».</Notice> : null}
        {staffLogin ? (
          <Link href="/login?next=/admin" className={btnCls} data-testid="admin-staff-login">
            Войти кодом на почту
          </Link>
        ) : null}
        {pinFallbackOn() && env.adminPin() ? (
          <ActionForm action={login} className="flex flex-col gap-3 rounded-card border border-line bg-paper p-5">
            <label className="flex flex-col gap-1">
              <span className="text-ink-soft">{staffLogin ? "Запасной вход: PIN администратора" : "PIN администратора"}</span>
              <input className={inputCls} name="pin" type="password" inputMode="numeric" autoComplete="current-password" required autoFocus={!staffLogin} />
            </label>
            <SubmitButton busy="open" className={staffLogin ? btnGhostCls : btnCls}>
              Войти
            </SubmitButton>
          </ActionForm>
        ) : null}
      </Shell>
    );
  }

  const messages = (
    <>
      {ok ? <Notice tone="ok">{ok}</Notice> : null}
      {err ? <Notice tone="err">{err}</Notice> : null}
    </>
  );
  if (one(sp.view) === "tools") {
    if (getVercelEnv() === "production" || !(await isLab())) redirect(PATH);
    return (
      <Shell title="Тестовые инструменты">
        {messages}
        <Tools />
      </Shell>
    );
  }

  const preview = await currentPreview();
  const me = await currentStaff();
  return (
    <Shell
      title="Сегодня"
      right={
        <ActionForm action={logout}>
          <SubmitButton busy="wait" className={btnGhostCls}>
            Выйти
          </SubmitButton>
        </ActionForm>
      }
    >
      {messages}
      {staffOn() ? (
        <p className="text-base text-ink-soft" data-testid="admin-who">
          {me ? `Вы вошли кодом на почту · роль: ${STAFF_ROLE_RU[me.row.role]}` : "Вы вошли по запасному PIN: в журналах действий вашего имени не будет"}
        </p>
      ) : null}

      <Suspense fallback={<p className="rounded-card bg-paper-deep p-5 text-center text-ink-soft">Считаем, что ждёт ответа…</p>}>
        <Today />
      </Suspense>

      <Section
        title={`Смотреть сайт в v3: ${preview ? "включено" : "выключено"}`}
        hint={`Новый дизайн увидите только вы и только в этом браузере, ${PREVIEW_DAYS} дней. Письма, PDF семей и другие устройства не меняются. Выключить можно здесь или кнопкой на плашке.`}
      >
        {previewSecret() ? (
          <ActionForm action={preview ? turnPreviewOff : turnPreviewOn}>
            <SubmitButton busy="wait" className={`${preview ? btnGhostCls : btnCls} w-full`} data-testid="admin-preview-toggle">
              {preview ? "Выключить предпросмотр" : "Смотреть сайт в v3"}
            </SubmitButton>
          </ActionForm>
        ) : (
          <Notice tone="info">Не настроено: нет серверного секрета для подписи (AUTH_PEPPER или ключ базы).</Notice>
        )}
      </Section>
    </Shell>
  );
}

async function Today() {
  const rows = await loadToday(await navRights());
  if (rows.length === 0) return <Notice tone="info">Откройте раздел в меню.</Notice>;
  const waits = rows.some((r) => r.count !== 0);
  return (
    <section className="flex flex-col gap-2" data-testid="admin-today">
      {waits ? null : <p className="rounded-card bg-paper-deep p-5 text-center text-ink-soft">Сейчас ничего не ждёт ответа.</p>}
      <ul className="flex flex-col gap-2">
        {rows.map((r) => (
          <li key={r.key}>
            <Link
              href={r.href}
              data-testid={`today-${r.key}`}
              data-count={r.count ?? "?"}
              className={`press flex min-h-14 items-center justify-between gap-3 rounded-card border border-line px-4 py-2 ${r.count === 0 ? "text-ink-soft" : "bg-paper font-semibold"}`}
            >
              <span>{r.label}</span>
              {r.count === null ? <span className="text-danger">не прочиталось</span> : <span className="text-xl tabular-nums">{r.count}</span>}
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}

function Shell({ title, children, right }: { title: string; children: React.ReactNode; right?: React.ReactNode }) {
  return (
    <main className="mx-auto flex max-w-2xl flex-col gap-4 px-4 py-6 sm:px-6">
      <header className="flex min-h-14 items-center justify-between gap-3 border-b border-line pb-3">
        <div>
          <p className="text-xs tracking-widest text-muted uppercase">Книга семьи · админка</p>
          <h1 className="font-serif text-2xl">{title}</h1>
        </div>
        {right}
      </header>
      {children}
    </main>
  );
}
