// /admin/mail-preview — все письма с тестовыми данными (чат Д1d, дизайн v3): светлая и тёмная тема, ru / en, текстовая версия.
// Только сотрудники (lib/authz, service_view). Ничего не отправляет, базу и семей не читает. Флаг design_v3 тут не нужен:
// это внутренний инструмент, письма семьям он не меняет.
import type { Metadata } from "next";
import { headers } from "next/headers";
import Link from "next/link";
import { redirect } from "next/navigation";
import { flag } from "@/lib/flags";
import { requireActor, STAFF_VIEW } from "@/lib/authz/server";
import { siteUrl } from "@/lib/hosting";
import type { MailTemplate } from "@/lib/mail/port";
import { renderV3, mailLang } from "@/lib/mail/v3/content";
import { CENTER_MAIL_KINDS, centerMailSample } from "@/lib/mail/centers";
import { sampleParams } from "@/lib/mail/v3/samples";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Письма · админка · Книга семьи", robots: { index: false, follow: false } };

type Search = Promise<Record<string, string | string[] | undefined>>;

const chip = "flex min-h-12 items-center rounded-button border border-line px-4 text-sm";

export default async function MailPreviewPage({ searchParams }: { searchParams: Search }) {
  try {
    await requireActor("staff", STAFF_VIEW);
  } catch {
    redirect("/admin");
  }
  const sp = await searchParams;
  const theme = sp.theme === "dark" ? "dark" : "light";
  const lang = mailLang(typeof sp.lang === "string" ? sp.lang : null); // Ф2 (#1198): шесть языков писем
  // Картинки — с этого же сайта: на локальном запуске адреса сайта в окружении нет.
  const h = await headers();
  const host = h.get("host") ?? "localhost:3000";
  const origin = siteUrl() ?? `${/^(localhost|127\.0\.0\.1)(:|$)/.test(host) ? "http" : "https"}://${host}`;
  const samples = sampleParams(origin);
  // Ц2: у писем центров один шаблон на все виды — показываем каждый вид отдельно (lib/mail/centers)
  const shown = [
    ...(Object.keys(samples) as MailTemplate[]).filter((t) => t !== "center_mail").map((t) => ({ key: t as string, mail: renderV3(t, samples[t], { origin, lang, theme }) })),
    ...CENTER_MAIL_KINDS.map((kind) => ({ key: `center_mail:${kind}`, mail: renderV3("center_mail", centerMailSample(`${origin}/center`, kind), { origin, lang, theme }) })),
  ];

  const choice = (name: "theme" | "lang", value: string, label: string) => {
    const q = new URLSearchParams({ theme, lang, [name]: value });
    const on = (name === "theme" ? theme : lang) === value;
    return (
      <Link href={`/admin/mail-preview?${q}`} className={`${chip} ${on ? "bg-ink text-paper" : "bg-paper"}`} aria-current={on ? "true" : undefined}>
        {label}
      </Link>
    );
  };

  return (
    <main className="mx-auto flex max-w-3xl flex-col gap-6 px-4 py-6">
      <Link href="/admin" className="text-sm underline">
        ← Админка
      </Link>
      <h1 className="font-serif text-2xl text-ink">Письма</h1>
      <p className="text-sm text-muted">
        Тестовые данные, ничего не отправляется. Семьи получают эти письма только при флаге design_v3 (здесь сейчас{" "}
        {flag("design_v3") ? "включён" : "выключен"}). Тёмная тема в почте зависит от приложения получателя.
      </p>
      <nav className="flex flex-wrap gap-2">
        {choice("theme", "light", "Светлая")}
        {choice("theme", "dark", "Тёмная")}
        {choice("lang", "ru", "Русский")}
        {choice("lang", "en", "English")}
        {choice("lang", "kk", "Қазақша")}
        {choice("lang", "ko", "한국어")}
        {choice("lang", "uk", "Українська")}
        {choice("lang", "tr", "Türkçe")}
      </nav>
      {shown.map(({ key: t, mail: m }) => {
        return (
          <section key={t} className="flex flex-col gap-2" data-mail-preview={t}>
            <h2 className="text-sm text-muted">
              {t}
            </h2>
            <p className="text-base text-ink">Тема: {m.subject}</p>
            <iframe title={t} srcDoc={m.html} sandbox="" className="h-[760px] w-full rounded-card border border-line" />
            <details>
              <summary className="min-h-12 cursor-pointer py-3 text-sm underline">Текстовая версия</summary>
              <pre className="whitespace-pre-wrap break-words rounded-card border border-line bg-paper p-4 text-sm">{m.text}</pre>
            </details>
          </section>
        );
      })}
    </main>
  );
}
