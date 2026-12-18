"use client";
// #466 (флаги little_story / tales_v2): общая база сказок на экране — «Для кого сказка» (внуки из древа галочками, финал),
// «Язык сказки» (та же сказка на языках книги, картинки общие) с PDF A5 / A4, сказочные шрифты по языкам (те же, что в PDF)
// и «Сказка откроется, когда…» — порог «Сказки 2.0» с прогрессом.
// #532: «Подарок откроется, когда книга будет записана целиком» (сколько осталось — без давления), совет «Сказки 2.0»
// подождать конца книги и «Написать заново» со счётчиком одной перегенерации.
import Link from "next/link";
import { useState } from "react";
import type { TaleAccessView, TaleBaseView, TaleFontSet, TaleKind, TaleLang, TaleThreshold } from "@/lib/tale/types";
import { taleLook } from "./tale-look";

export const LANG_LABEL: Record<TaleLang, string> = { ru: "Русский", ko: "한국어", kk: "Қазақша", en: "English", uk: "Українська" };

/** Шрифты сказок (решение Данила 01.12): те же файлы public/fonts/tale, что встраиваются в PDF */
const FONTS: Record<TaleFontSet, { latin: [string, string]; ko: [string, string]; koScale: number }> = {
  little: { latin: ["TalePangolin", "Pangolin-Regular.ttf"], ko: ["TaleGaegu", "Gaegu-Regular.ttf"], koScale: 1.25 },
  tale2: { latin: ["TaleKurale", "Kurale-Regular.ttf"], ko: ["TaleGowunBatang", "GowunBatang-Regular.ttf"], koScale: 1 },
};

/** Семейство шрифтов текста на языке: первым — шрифт языка, вторым — другой письменности (как в PDF). */
export function taleFontFamily(set: TaleFontSet, lang: TaleLang): string {
  const f = FONTS[set];
  const order = lang === "ko" ? [f.ko[0], f.latin[0]] : [f.latin[0], f.ko[0]];
  return `${order.map((n) => `"${n}"`).join(", ")}, serif`;
}

/**
 * @font-face сказочных шрифтов. Корейский файл (≈ 1,5 МБ) браузер скачает, только когда на странице появится хангыль
 * (unicode-range), кириллический — сразу; пока грузится — текст виден запасным шрифтом (swap).
 */
export function TaleFontFaces({ set }: { set: TaleFontSet }) {
  const f = FONTS[set];
  const css =
    `@font-face{font-family:"${f.latin[0]}";src:url("/fonts/tale/${f.latin[1]}") format("truetype");font-display:swap;unicode-range:U+0000-052F,U+2000-206F,U+20A0-20CF;}` +
    `@font-face{font-family:"${f.ko[0]}";src:url("/fonts/tale/${f.ko[1]}") format("truetype");font-display:swap;unicode-range:U+1100-11FF,U+3130-318F,U+AC00-D7A3;size-adjust:${Math.round(f.koScale * 100)}%;}`;
  // текст стилей — только константы выше (ни одного значения от пользователя); так кавычки доходят до браузера как есть
  return <style dangerouslySetInnerHTML={{ __html: css }} />;
}

/** Посвящение en / uk (Л9b): [одному внуку, нескольким] */
const DEDICATION: Record<"en" | "uk", [string, string]> = { en: ["For you", "For my grandchildren"], uk: ["Для тебе", "Онукам"] }; // i18n-ok: украинский текст, не русский

/** Посвящение на обложке: только имена; по-корейски — хангылем из древа (#474), нет написания — кириллицей. */
export function dedication(names: readonly { name: string; nameKo?: string | null }[], lang: TaleLang): string {
  if (lang === "ko") return `사랑하는 손주들에게: ${names.map((g) => g.nameKo?.trim() || g.name).join(", ")}`;
  const list = names.map((g) => g.name);
  if (lang === "kk") return `Немерелерге: ${list.join(", ")}`;
  // Л9b (#1431): сказка у книги без русского — en / uk
  if (lang === "en" || lang === "uk") return `${DEDICATION[lang][list.length > 1 ? 1 : 0]}: ${list.join(", ")}`;
  return `${list.length > 1 ? "Внукам" : "Для тебя"}: ${list.join(", ")}`;
}

/** «Сказка 2.0»: порог не набран — «Сказка откроется, когда…» и прогресс по разделам и историям (TALES §4.3). */
export function TaleLocked({ token, threshold: t, complete = false, v3 }: { token: string; threshold: TaleThreshold; complete?: boolean; v3?: boolean }) {
  const s = taleLook(v3);
  const bar = (have: number, need: number, label: string) => (
    <div className="flex flex-col gap-1">
      <p className="text-ink-soft">
        {label}: {Math.min(have, need)} из {need}
      </p>
      <div className="h-2 overflow-hidden rounded-button bg-line" role="progressbar" aria-label={label} aria-valuemin={0} aria-valuemax={need} aria-valuenow={Math.min(have, need)}>
        <div className="h-full rounded-button bg-jade transition-all" style={{ width: `${Math.min(100, (have / Math.max(need, 1)) * 100)}%` }} />
      </div>
    </div>
  );
  return (
    <div className="flex flex-col gap-4" aria-live="polite">
      <p className={s.title}>
        Сказка откроется, когда в книге будет {t.needStories} историй из {t.needSections} разделов
      </p>
      <p className={s.muted}>Сказочнику нужен весь путь рассказчика — из двух-трёх историй получится пересказ, а не сказка.</p>
      {bar(t.stories, t.needStories, "Готовые истории")}
      {bar(t.sections, t.needSections, "Разделы книги с историями")}
      {complete ? null : <p className="text-ink-soft">{TALE2_ADVICE}</p>}
      <Link href={`/f/${token}`} className={s.lockedCta}>
        Записать ещё историю
      </Link>
    </div>
  );
}

type ForProps = {
  base: TaleBaseView;
  excluded: Set<string>;
  onToggle: (id: string) => void;
  finale: boolean;
  onFinale: (v: boolean) => void;
  disabled?: boolean;
  v3?: boolean;
};

/** Внуки из древа (по умолчанию все отмечены) и финал «эта девочка — твоя бабушка». */
export function TaleFor({ base, excluded, onToggle, finale, onFinale, disabled, v3 }: ForProps) {
  const s = taleLook(v3);
  const hero = base.elder === "дедушка" ? "этот мальчик — твой дедушка" : base.elder === "бабушка" ? "эта девочка — твоя бабушка" : "герой — твой дедушка или бабушка";
  return (
    <fieldset className="flex flex-col gap-3" disabled={disabled}>
      {base.grandchildren.length ? (
        <>
          <legend className="mb-1 text-ink-soft">Для кого сказка? Отметьте внуков — сказка обратится к ним по имени</legend>
          <div className="flex flex-wrap gap-2">
            {base.grandchildren.map((g) => (
              <label key={g.id} className={s.chip}>
                <input type="checkbox" checked={!excluded.has(g.id)} onChange={() => onToggle(g.id)} className={s.check} />
                {g.name}
              </label>
            ))}
          </div>
          <p className={s.note}>Внуки — из древа семьи, только имена. Нет кого-то? Добавьте в древо.</p>
        </>
      ) : null}
      <label className="flex min-h-12 items-center gap-3 text-ink-soft">
        <input type="checkbox" checked={finale} onChange={(e) => onFinale(e.target.checked)} className={s.check} />
        В конце сказать: «{hero}»
      </label>
    </fieldset>
  );
}

type LangProps = {
  token: string;
  kind: TaleKind;
  base: TaleBaseView;
  lang: TaleLang;
  onPick: (lang: TaleLang) => void;
  busy: TaleLang | null;
  v3?: boolean;
};

/** Выбор языка сказки и PDF (A5, A4) на выбранном языке — шрифтами этого продукта. */
export function TaleLangs({ token, kind, base, lang, onPick, busy, v3 }: LangProps) {
  const s = taleLook(v3);
  const pdf = (size: "A5" | "A4") => `/api/extras/tale/pdf?token=${encodeURIComponent(token)}&kind=${kind}&lang=${lang}&size=${size}`;
  return (
    <section className={s.langs} aria-label="Язык сказки">
      {base.langs.length > 1 ? (
        <div className="flex flex-wrap gap-2" role="group" aria-label="Язык сказки">
          {base.langs.map((l) => (
            <button
              key={l}
              type="button"
              lang={l}
              aria-pressed={l === lang}
              onClick={() => onPick(l)}
              disabled={busy !== null}
              className={s.lang(l === lang)}
            >
              {busy === l ? "Переводим…" : LANG_LABEL[l]}
            </button>
          ))}
        </div>
      ) : null}
      {base.fonts.length ? (
        <div className="flex flex-col gap-2">
          <div className="flex gap-2">
            <a href={pdf("A5")} className={`${s.secondary} flex-1`} target="_blank" rel="noopener">
              Скачать PDF · A5
            </a>
            <a href={pdf("A4")} className={`${s.secondary} flex-1`} target="_blank" rel="noopener">
              Скачать PDF · A4
            </a>
          </div>
          <p className={s.note}>PDF — на выбранном языке. Картинки одни на все языки — меняется только текст.</p>
        </div>
      ) : null}
    </section>
  );
}

/** #532: совет на странице «Сказки» (бывшая «Сказка 2.0»), пока книга не записана целиком (купить уже можно) */
export const TALE2_ADVICE = "Лучше всего сказка получается, когда книга записана целиком.";

/** #532: «Сказка 2.0» после порога, книга ещё не целиком — совет подождать; кнопка «Оформить» остаётся доступной. */
export function Tale2Advice({ token, leftText, v3 }: { token: string; leftText: string; v3?: boolean }) {
  const s = taleLook(v3);
  return (
    <div className={s.advice}>
      <p className={s.adviceTitle}>{TALE2_ADVICE}</p>
      <p className="text-ink-soft">
        Сейчас в книге {leftText}. Можно подождать, пока рассказчик закончит, — тогда сказочнику хватит всего пути. А можно оформить
        сказку уже сейчас.
      </p>
      <Link href={`/f/${token}`} className={s.textLink}>
        Посмотреть, что осталось в книге
      </Link>
    </div>
  );
}

/** #532: подарок «История для самых маленьких» — до книги целиком. Сколько осталось, без давления и без таймеров. */
export function GiftLocked({ book, v3 }: { book: TaleAccessView["book"]; v3?: boolean }) {
  const s = taleLook(v3);
  return (
    <div className="flex flex-col gap-3" aria-live="polite">
      <p className={s.title}>Подарок откроется, когда книга будет записана целиком</p>
      <p className="text-ink-soft">Сейчас {book.leftText}. Торопиться некуда — записывайте в своём темпе, подарок подождёт.</p>
      {book.sections.length ? (
        <ul className="flex flex-col gap-1 text-ink-soft">
          {book.sections.map((section) => (
            <li key={section.block} className="flex justify-between gap-3 border-b border-line py-2">
              <span>{section.ru}</span>
              <span className={s.muted}>{section.left === 1 ? "1 тема" : `${section.left} ${section.left < 5 ? "темы" : "тем"}`}</span>
            </li>
          ))}
        </ul>
      ) : null}
      <p className={s.note}>Тему, о которой рассказчик говорить не хочет, можно пропустить — книга всё равно будет записана целиком.</p>
    </div>
  );
}

/**
 * #532: «Написать заново» = новый текст и новые картинки; после первой сказки — один раз. Счётчик на странице, перед
 * перегенерацией — подтверждение (прежнюю версию не вернуть).
 */
export function TaleRewrite({ left, disabled, onRewrite, v3 }: { left: number; disabled?: boolean; onRewrite: () => void; v3?: boolean }) {
  const s = taleLook(v3);
  const [sure, setSure] = useState(false);
  if (left <= 0) {
    return <p className={s.final}>Сказку уже переписали один раз — эта версия окончательная.</p>;
  }
  return (
    <div className={s.frame}>
      <p className="text-ink-soft">
        Можно переписать ещё {left} {left === 1 ? "раз" : "раза"} — заново и текст, и картинки.
      </p>
      {sure ? (
        <>
          <p className="text-ink">Точно написать заново? Эта версия сказки не сохранится.</p>
          <div className="flex gap-2">
            <button type="button" onClick={() => setSure(false)} disabled={disabled} className={`${s.secondary} flex-1`}>
              Оставить как есть
            </button>
            <button
              type="button"
              onClick={() => {
                setSure(false);
                onRewrite();
              }}
              disabled={disabled}
              className={s.confirmYes}
            >
              Да, написать заново
            </button>
          </div>
        </>
      ) : (
        <button type="button" onClick={() => setSure(true)} disabled={disabled} className={s.secondary}>
          Написать заново
        </button>
      )}
    </div>
  );
}

/** #532: шапка страницы продукта — название сказочным шрифтом продукта (little — Pangolin, tale2 — Kurale). */
export function TaleHeading({ set, kicker, title, lead, ko }: { set: TaleFontSet; kicker: string; title: string; lead: string; ko?: string | null }) {
  return (
    <div className="flex flex-col gap-2">
      <TaleFontFaces set={set} />
      <p className="text-sm tracking-widest text-muted uppercase">{kicker}</p>
      <h1 className="text-4xl leading-tight text-ink" style={{ fontFamily: taleFontFamily(set, "ru") }}>
        {title}
      </h1>
      {ko ? (
        <p className="text-muted" lang="ko" style={{ fontFamily: taleFontFamily(set, "ko") }}>
          {ko}
        </p>
      ) : null}
      <p className="text-ink-soft">{lead}</p>
    </div>
  );
}

/**
 * #1227 (флаг design_v3): строки под названием в тёмной шапке v3 (FamilyScreen) — корейское название сказочным шрифтом и
 * вводный абзац. Компонент здесь, а не на странице: шрифты сказок живут в клиентском модуле.
 */
export function TaleLead({ set, ko, lead }: { set: TaleFontSet; ko?: string | null; lead: string }) {
  return (
    <>
      {ko ? (
        <span className="mb-2 block text-on-dark-muted" lang="ko" style={{ fontFamily: taleFontFamily(set, "ko") }}>
          {ko}
        </span>
      ) : null}
      {lead}
    </>
  );
}

/** Ссылки внизу страниц сказок (D1): «← Сказки и истории» (/f/<токен>/tales) и «К книге семьи». */
export function TaleBackLinks({ token, v3 }: { token: string; v3?: boolean }) {
  const t = encodeURIComponent(token);
  const { backMain: main, backQuiet: quiet } = taleLook(v3);
  return (
    <div className="flex flex-col gap-2">
      <Link href={`/f/${t}/tales`} className={main}>
        ← Сказки и истории
      </Link>
      <Link href={`/f/${t}`} className={quiet}>
        К книге семьи
      </Link>
    </div>
  );
}
