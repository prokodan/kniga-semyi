"use client";
// #466 (флаги little_story / tales_v2): общая база сказок на экране — «Для кого сказка» (внуки из древа галочками, финал)
// и «Язык сказки» (та же сказка на языках книги, картинки общие) с PDF обоими наборами шрифтов.
import type { TaleBaseView, TaleFontSet, TaleLang } from "@/lib/tale/types";

const secondary = "button flex min-h-12 items-center justify-center rounded-button border border-line px-5 py-3 text-ink disabled:opacity-60";

export const LANG_LABEL: Record<TaleLang, string> = { ru: "Русский", ko: "한국어", kk: "Қазақша" };
const FONT_LABEL: Record<TaleFontSet, string> = { little: "для самых маленьких", tale2: "«Сказка 2.0»" };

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
  base: TaleBaseView;
  lang: TaleLang;
  onPick: (lang: TaleLang) => void;
  busy: TaleLang | null;
};

/** Выбор языка сказки и PDF (A5, A4) — каждым набором шрифтов, доступным семье. */
export function TaleLangs({ token, base, lang, onPick, busy }: LangProps) {
  const pdf = (set: TaleFontSet, size: "A5" | "A4") =>
    `/api/extras/tale/pdf?token=${encodeURIComponent(token)}&lang=${lang}&fonts=${set}&size=${size}`;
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
          {base.fonts.map((set) => (
            <div key={set} className="flex gap-2">
              <a href={pdf(set, "A5")} className={`${secondary} flex-1`} target="_blank" rel="noopener">
                PDF {FONT_LABEL[set]} · A5
              </a>
              <a href={pdf(set, "A4")} className={secondary} target="_blank" rel="noopener" aria-label={`PDF ${FONT_LABEL[set]} · A4`}>
                A4
              </a>
            </div>
          ))}
          <p className="text-sm text-muted">Картинки одни на все языки — меняется только текст.</p>
        </div>
      ) : null}
    </section>
  );
}
