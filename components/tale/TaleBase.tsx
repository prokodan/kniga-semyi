"use client";
// #466 (флаги little_story / tales_v2): общая база сказок на экране — «Для кого сказка» (внуки из древа галочками, финал),
// «Язык сказки» (та же сказка на языках книги, картинки общие) с PDF A5 / A4, сказочные шрифты по языкам (те же, что в PDF)
// и «Сказка откроется, когда…» — порог «Сказки 2.0» с прогрессом.
import Link from "next/link";
import type { TaleBaseView, TaleFontSet, TaleKind, TaleLang, TaleThreshold } from "@/lib/tale/types";

const secondary = "button flex min-h-12 items-center justify-center rounded-button border border-line px-5 py-3 text-ink disabled:opacity-60";

export const LANG_LABEL: Record<TaleLang, string> = { ru: "Русский", ko: "한국어", kk: "Қазақша" };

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

/** Посвящение на обложке: только имена; по-корейски — хангылем из древа (#474), нет написания — кириллицей. */
export function dedication(names: readonly { name: string; nameKo?: string | null }[], lang: TaleLang): string {
  if (lang === "ko") return `사랑하는 손주들에게: ${names.map((g) => g.nameKo?.trim() || g.name).join(", ")}`;
  const list = names.map((g) => g.name);
  if (lang === "kk") return `Немерелерге: ${list.join(", ")}`;
  return `${list.length > 1 ? "Внукам" : "Для тебя"}: ${list.join(", ")}`;
}

/** «Сказка 2.0»: порог не набран — «Сказка откроется, когда…» и прогресс по разделам и историям (TALES §4.3). */
export function TaleLocked({ token, threshold: t }: { token: string; threshold: TaleThreshold }) {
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
  const what = [
    t.sections < t.needSections ? `истории из ${t.needSections} разделов книги` : null,
    t.stories < t.needStories ? `не меньше ${t.needStories} историй` : null,
  ].filter(Boolean);
  return (
    <div className="flex flex-col gap-4" aria-live="polite">
      <p className="font-serif text-2xl leading-snug">Сказка откроется, когда будут записаны {what.join(" и ")}</p>
      <p className="text-muted">Сказочнику нужен весь путь рассказчика — из одной-двух историй получится пересказ, а не сказка.</p>
      {bar(t.sections, t.needSections, "Разделы книги с историями")}
      {t.needStories > t.needSections || t.stories < t.needStories ? bar(t.stories, t.needStories, "Готовые истории") : null}
      <Link href={`/f/${token}`} className="button flex min-h-12 items-center justify-center rounded-button bg-seal px-6 py-4 text-elder font-semibold text-paper active:bg-seal-dark">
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
};

/** Внуки из древа (по умолчанию все отмечены) и финал «эта девочка — твоя бабушка». */
export function TaleFor({ base, excluded, onToggle, finale, onFinale, disabled }: ForProps) {
  const hero = base.elder === "дедушка" ? "этот мальчик — твой дедушка" : base.elder === "бабушка" ? "эта девочка — твоя бабушка" : "герой — твой дедушка или бабушка";
  return (
    <fieldset className="flex flex-col gap-3" disabled={disabled}>
      {base.grandchildren.length ? (
        <>
          <legend className="mb-1 text-ink-soft">Для кого сказка? Отметьте внуков — сказка обратится к ним по имени</legend>
          <div className="flex flex-wrap gap-2">
            {base.grandchildren.map((g) => (
              <label key={g.id} className="flex min-h-12 items-center gap-3 rounded-button border border-line bg-paper px-4 text-elder">
                <input type="checkbox" checked={!excluded.has(g.id)} onChange={() => onToggle(g.id)} className="h-5 w-5 accent-seal" />
                {g.name}
              </label>
            ))}
          </div>
          <p className="text-sm text-muted">Внуки — из древа семьи, только имена. Нет кого-то? Добавьте в древо.</p>
        </>
      ) : null}
      <label className="flex min-h-12 items-center gap-3 text-ink-soft">
        <input type="checkbox" checked={finale} onChange={(e) => onFinale(e.target.checked)} className="h-5 w-5 accent-seal" />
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
};

/** Выбор языка сказки и PDF (A5, A4) на выбранном языке — шрифтами этого продукта. */
export function TaleLangs({ token, kind, base, lang, onPick, busy }: LangProps) {
  const pdf = (size: "A5" | "A4") => `/api/extras/tale/pdf?token=${encodeURIComponent(token)}&kind=${kind}&lang=${lang}&size=${size}`;
  return (
    <section className="flex flex-col gap-3 rounded-card bg-paper-deep p-4" aria-label="Язык сказки">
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
              className={`${secondary} ${l === lang ? "border-seal bg-paper text-seal" : ""}`}
            >
              {busy === l ? "Переводим…" : LANG_LABEL[l]}
            </button>
          ))}
        </div>
      ) : null}
      {base.fonts.length ? (
        <div className="flex flex-col gap-2">
          <div className="flex gap-2">
            <a href={pdf("A5")} className={`${secondary} flex-1`} target="_blank" rel="noopener">
              Скачать PDF · A5
            </a>
            <a href={pdf("A4")} className={`${secondary} flex-1`} target="_blank" rel="noopener">
              Скачать PDF · A4
            </a>
          </div>
          <p className="text-sm text-muted">PDF — на выбранном языке. Картинки одни на все языки — меняется только текст.</p>
        </div>
      ) : null}
    </section>
  );
}
