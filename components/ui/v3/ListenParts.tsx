// Д3c (флаг design_v3): серверные части страницы голоса — эмблема, рассказчик, название, отрывок, подвал. Без скриптов;
// стили — Listen.module.css (почему не утилиты — там же). Ссылок своих страница не придумывает (§0.3).
import type { ReactNode } from "react";
import s from "./Listen.module.css";
import type { BookLang } from "@/lib/types";
import { fill } from "@/lib/i18n/fill";
import { LISTEN } from "@/lib/i18n/listen-dict";
import { LOCALES, type Locale } from "@/lib/i18n/locales";
import { translate, type Key, type Vars } from "@/lib/i18n/translate";

/**
 * Л8b (A-08, #1401): подписи страницы голоса — на основном языке книги (читатель пришёл по QR: язык — книга, не cookie
 * интерфейса). Без языка — ru, как раньше.
 */
export function listenT(lang: BookLang | null | undefined = "ru"): (key: Key, vars?: Vars) => string {
  const l: Locale = (LOCALES as readonly string[]).includes(lang ?? "") ? (lang as Locale) : "ru";
  return (key, vars) => {
    const own = LISTEN[l][key]; // П3 № 6: в браузере словарь — только языка страницы, а подписи голоса нужны на языке книги
    return own === undefined ? translate(l, key, vars) : fill(own, vars, l);
  };
}

export function ListenScreen({ tagline, lang, book = "ru", children }: { tagline: string | null; lang: string | null; book?: BookLang; children: ReactNode }) {
  return (
    <main className={s.screen} data-testid="listen-v3">
      <div className={s.brand}>
        {/* eslint-disable-next-line @next/next/no-img-element -- SVG из public/brand: без скриптов next/image */}
        <img src="/brand/kniga-semyi-emblem-simple-light.svg" alt="" width={56} height={56} />
        <p className={s.eyebrow}>
          {listenT(book)("brand")}
          {tagline ? (
            <>
              {" · "}
              <span lang={lang ?? undefined}>{tagline}</span>
            </>
          ) : null}
        </p>
      </div>
      {children}
    </main>
  );
}

export function ListenPerson({ photo, name, nameKo, meta }: { photo: string | null; name: string; nameKo: string | null; meta: string }) {
  return (
    <div className={s.person}>
      {photo ? (
        // eslint-disable-next-line @next/next/no-img-element -- подписанная ссылка Storage
        <img src={photo} alt={name} width={88} height={88} className={s.photo} />
      ) : (
        <div aria-hidden className={`${s.photo} ${s.initial}`}>
          {name.slice(0, 1)}
        </div>
      )}
      <h1 className={s.name}>{name}</h1>
      {nameKo && (
        <p className={s.alt} lang="ko">
          {nameKo}
        </p>
      )}
      {meta && <p className={s.sub}>{meta}</p>}
    </div>
  );
}

export function ListenHeading({ kicker, title, level = "h2", children }: { kicker?: string; title: ReactNode; level?: "h1" | "h2"; children?: ReactNode }) {
  const Tag = level;
  return (
    <div className={s.heading}>
      {kicker && <p className={s.eyebrow}>{kicker}</p>}
      {title && <Tag className={s.title}>{title}</Tag>}
      {children}
    </div>
  );
}

/** Строка под названием: то же название на втором языке книги или название главы. */
export function ListenAlt({ lang, children }: { lang?: string; children: ReactNode }) {
  return (
    <p className={s.alt} lang={lang}>
      {children}
    </p>
  );
}

export function ListenQuotes({ children }: { children: ReactNode }) {
  return <div className={s.quotes}>{children}</div>;
}

export function ListenQuote({ text, lang }: { text: string | null; lang: BookLang }) {
  if (!text) return null;
  const clean = text.replace(/^[«"“„]+|[»"”]+$/g, "").trim();
  return (
    <blockquote lang={lang} className={s.quote}>
      «{clean}»
    </blockquote>
  );
}

export function ListenEmpty({ children }: { children: ReactNode }) {
  return <p className={s.card}>{children}</p>;
}

export function ListenFooter({ second, lang, book = "ru" }: { second: string | null; lang: string | null; book?: BookLang }) {
  return (
    <footer className={s.footer}>
      {listenT(book)("listen.footer")}
      {second && (
        <>
          <br />
          <span lang={lang ?? undefined}>{second}</span>
        </>
      )}
    </footer>
  );
}
