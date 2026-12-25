"use client";
// Л1c (флаг start_v3, вместе с design_v3): карточка «Как будет устроена книга» вместо трёх вопросов блока «Языки и
// традиции». Три строки — язык рассказа (▶ образец голоса), книга для внуков (1–2 языка), традиции в вопросах — у каждой
// «Изменить» открывает лист снизу (components/lang/LangSheet). Язык рассказа всегда назван отдельно от традиций.
//
// Контракт формы тот же: скрытые поля packs (несколько; пусто — general) / spoken / book уходят в POST /api/families, как
// у прежних галочек и радио. Радио в листах — со своими именами и вне формы (form="start-sheet"): в запрос и черновик не идут.
// Компактно: карточка ≤ трети экрана на 390 px; смена значения строки — плавная (crossfade), prefers-reduced-motion — без.
import { useEffect, useRef, useState } from "react";
import { LangSheet } from "@/components/lang/LangSheet";
import { useSamplePlayer } from "@/components/lang/sample-player";
import { BookLangsSheet } from "@/components/lang/BookLangsSheet";
import { langOwnName } from "@/lib/book/display";
import type { BookLang } from "@/lib/types";
import { ENTRY_V3 } from "@/app/_ui/entry-v3";
import {
  bookChoicesV3,
  questionVoiceLang,
  ROOTS_TITLE,
  spokenChoicesV3,
  startAskLine,
  startSummaryParts,
  startVoiceNote,
  packHint,
  traditionChoices,
  traditionsShort,
  ASK_LANG_KEY,
  type SpokenOn,
} from "@/lib/interview/start-choices";
import { useT } from "@/lib/i18n/client";
import { phrase } from "@/lib/i18n/phrases";

type Sheet = "spoken" | "book" | "packs" | null;

export interface BookSetupProps {
  packs: string[];
  spoken: string;
  book: string;
  onPacks: (packs: string[]) => void;
  onSpoken: (id: string) => void;
  onBook: (id: string) => void;
  kkOn: boolean;
  spokenKkOn: SpokenOn;
  /** ▶ образцы голоса по языку вопросов (готовые клипы библиотеки, все языки со слоем голоса); нет — подпись вместо ▶ */
  voice: Partial<Record<string, string>>;
  /** «Подобрали по вашей ссылке — проверьте» над карточкой */
  picked: boolean;
  /** общая ссылка из Казахстана на русском: строка «Казахская семья? Добавьте традиции» */
  suggestKz: boolean;
  /** А5: страна рассказчика — Турция: строка «Семья из Турции? Добавьте традиции» (и при рассказе по-турецки) */
  country: string | null;
  /** цена «Ещё язык можно добавить позже», уже форматированная */
  addLangPrice: string;
  /** Л2c (флаг book_any_lang): лист «Книга для внуков» — любые 1–2 языка из реестра; нет — прежние варианты */
  anyLangs?: BookLang[];
  /** П1 (флаг start_short): сначала одна строка «Подобрали так, верно?», карточка — по «Изменить» */
  short?: boolean;
}

/** Плавная смена значения: новый текст проявляется (@starting-style), при reduced-motion — сразу. */
const fade = "transition-opacity duration-[180ms] ease-out starting:opacity-0 motion-reduce:transition-none";
const changeBtn = "inline-flex min-h-12 shrink-0 items-center rounded-full px-2 text-body-v3 font-semibold text-copper underline-offset-4 hover:underline";
const playBtn = "flex size-12 shrink-0 items-center justify-center rounded-full border border-line bg-paper text-walnut";

export function BookSetupCard(p: BookSetupProps) {
  const { locale, t } = useT();
  const [sheet, setSheet] = useState<Sheet>(null);
  const [folded, setFolded] = useState(Boolean(p.short));
  const cardTitle = useRef<HTMLHeadingElement>(null);
  const unfolded = Boolean(p.short) && !folded;
  // «Изменить» исчезла вместе со строкой — фокус на заголовок карточки, чтобы экранный диктор не потерял место
  useEffect(() => {
    if (unfolded) cardTitle.current?.focus();
  }, [unfolded]);
  // один плеер образцов на карточку и листы; Л3a (баг ▶): «играет» — по id варианта, а не по адресу клипа (общий клип у ru-вариантов)
  const player = useSamplePlayer();

  // Х2: подпись под языком без образца — startVoiceNote (у языка с голосом её нет); А2-доп: образцы — у всех языков с голосом
  const sampleFor = (spoken: string): string | undefined => p.voice[questionVoiceLang(spoken)];
  const parts = startSummaryParts(p.spoken, p.book);
  const spokenText = phrase(locale, parts.spoken);
  // Л2c: книга на любом языке — языки на них самих: «Қазақша | English»
  // прежние варианты (ru,ko / ru,kk / ru) — прежней фразой («русский и казахский»)
  const bookText = p.anyLangs && parts.book === p.book ? p.book.split(",").map((l) => langOwnName(l as BookLang)).join(" | ") : phrase(locale, parts.book);
  const packsText = p.packs.length ? phrase(locale, traditionsShort(p.packs)) : t("start.v3.packs.none");
  const sample = sampleFor(p.spoken);
  const voiceNote = startVoiceNote(p.spoken);
  const hint = packHint({ packs: p.packs, spoken: p.spoken, country: p.country, on: p.spokenKkOn, suggestKz: p.suggestKz });

  const play = (url: string, testId: string) => {
    const on = player.isOn(testId);
    return (
      <button
        type="button"
        onClick={() => player.toggle(testId, url)}
        className={playBtn}
        aria-label={t(on ? "start.v3.stop" : "start.v3.play")}
        aria-pressed={on}
        data-testid={testId}
      >
        <span aria-hidden>{on ? "■" : "▶"}</span>
      </button>
    );
  };

  // строка карточки — одной фразой «Подпись: значение» (так короче: ≤ трети экрана на 390 px), справа «Изменить»
  const row = (r: { label: string; value: string; what: Exclude<Sheet, null>; testId: string; lead?: React.ReactNode; tail?: React.ReactNode }) => (
    <li className="flex items-center gap-1 py-1" data-testid={r.testId}>
      {r.lead}
      <p className="min-w-0 flex-1 text-body-v3 leading-snug text-ink-soft">
        {r.label}:{" "}
        <span key={`v-${r.value}`} className={`${fade} inline font-semibold text-walnut`} data-testid={`${r.testId}-value`}>
          {r.value}
        </span>
        {r.tail}
      </p>
      <button
        type="button"
        onClick={() => setSheet(r.what)}
        className={changeBtn}
        aria-label={t("start.v3.changeOf", { what: r.label })}
        data-testid={`${r.testId}-change`}
      >
        {t("start.v3.change")}
      </button>
    </li>
  );

  const radio = (name: string, id: string, checked: boolean, onChange: () => void, children: React.ReactNode, testId?: string) => (
    <label key={id} className={ENTRY_V3.option} data-testid={testId}>
      <input type="radio" form="start-sheet" name={name} value={id} checked={checked} onChange={onChange} className={ENTRY_V3.mark} />
      <span className="flex min-w-0 flex-col">{children}</span>
    </label>
  );

  // А2-доп (20.12): «Что изменится» — по реестру языков (голос есть — «звучат и показываются по-…», нет — «текстом по-…»)
  const askText = (spoken: string) => {
    const a = startAskLine(spoken);
    return "lang" in a ? t(a.key, { lang: t(ASK_LANG_KEY[a.lang]) }) : t(a.key);
  };

  return (
    <>
      {/* поля формы — те же, что у прежних галочек и радио (контракт POST /api/families) */}
      {(p.packs.length ? p.packs : ["general"]).map((id) => (
        <input key={id} type="hidden" name="packs" value={id} />
      ))}
      <input type="hidden" name="spoken" value={p.spoken} />
      <input type="hidden" name="book" value={p.book} />

      {folded ? (
        <div className="flex items-start gap-2 rounded-2xl border border-line bg-paper py-2 pr-1 pl-4" data-testid="start-fit">
          <p className="min-w-0 flex-1 py-1.5 text-body-v3 leading-snug text-ink-soft">
            <span className="block font-semibold text-walnut">{t("start.short.fit")}</span>
            <span data-testid="start-fit-value">
              {t("start.summary", { spoken: spokenText, book: bookText })} · {t("start.short.packs", { packs: packsText })}
            </span>
          </p>
          <button type="button" onClick={() => setFolded(false)} className={changeBtn} aria-label={t("start.v3.changeOf", { what: t("start.block.langs") })} data-testid="start-fit-change">
            {t("start.v3.change")}
          </button>
        </div>
      ) : (
        <>
          {p.picked && (
            <p className="flex items-start gap-2 px-1 text-body-v3 font-semibold text-walnut" data-testid="start-picked">
              <span aria-hidden className="mt-2.5 size-2 shrink-0 rounded-full bg-copper" />
              {t("start.v3.picked")}
            </p>
          )}
          <section className="flex flex-col rounded-card-v3 border border-line bg-linen px-4 pt-3 pb-1" aria-labelledby="start-card-title" data-testid="start-card">
            <h3 id="start-card-title" ref={cardTitle} {...(unfolded ? { tabIndex: -1 } : {})} className="font-display text-xl font-bold text-walnut">
              {t("start.v3.card")}
            </h3>
            <ul className="flex flex-col divide-y divide-line" aria-live="polite">
              {row({
                label: t("start.v3.spoken.row"),
                value: spokenText,
                what: "spoken",
                testId: "start-row-spoken",
                lead: sample ? play(sample, "start-voice-play") : undefined,
                // Х2: у языка с голосом вопросов подписи нет (голос — на экране записи)
                tail: sample || !voiceNote ? undefined : (
                  <span className="text-muted" data-testid="start-voice-soon">
                    {" · "}
                    {t(voiceNote)}
                  </span>
                ),
              })}
              {row({ label: t("start.v3.book.row"), value: bookText, what: "book", testId: "start-row-book" })}
              {row({ label: t("start.v3.packs.row"), value: packsText, what: "packs", testId: "start-row-packs" })}
            </ul>
          </section>
        </>
      )}
      {hint && (
        <button type="button" onClick={() => setSheet("packs")} className={`${ENTRY_V3.link} self-start`} data-testid={`start-${hint.pack}-hint`}>
          {t(hint.key)}
        </button>
      )}

      <LangSheet
        open={sheet === "spoken"}
        onClose={() => setSheet(null)}
        title={t("start.v3.sheet.spoken")}
        doneLabel={t("start.v3.sheet.done")}
        closeLabel={t("start.v3.sheet.close")}
        testId="sheet-spoken"
      >
        <div className="flex flex-col gap-2" role="radiogroup" aria-label={t("start.v3.sheet.spoken")}>
          {spokenChoicesV3(p.spokenKkOn).map((c) => {
            const url = sampleFor(c.id);
            return (
              <div key={c.id} className="flex items-center gap-2">
                <div className="min-w-0 flex-1">{radio("sheet-spoken", c.id, p.spoken === c.id, () => p.onSpoken(c.id), phrase(locale, c.label))}</div>
                {url ? (
                  play(url, `sheet-play-${c.id}`)
                ) : (
                  <span className="w-16 shrink-0 text-center text-body-v3 leading-tight text-muted">{startVoiceNote(c.id) ? t(startVoiceNote(c.id)!) : null}</span>
                )}
              </div>
            );
          })}
        </div>
        <div className={ENTRY_V3.inset} data-testid="sheet-spoken-changes">
          <p className="font-semibold">{t("start.v3.changes")}</p>
          <p key={`ask-${p.spoken}`} className={`${fade} text-body-v3`}>
            {askText(p.spoken)}
          </p>
          <p key={`chapter-${p.book}`} className={`${fade} text-body-v3`}>
            {t("start.v3.changes.chapter", { book: bookText })}
          </p>
        </div>
      </LangSheet>

      {p.anyLangs ? (
        <LangSheet open={sheet === "book"} onClose={() => setSheet(null)} title={t("bookAny.sheet.title")} doneLabel={t("start.v3.sheet.done")} closeLabel={t("start.v3.sheet.close")} testId="sheet-book">
          <BookLangsSheet langs={p.anyLangs} value={p.book} onChange={p.onBook} price={p.addLangPrice} />
        </LangSheet>
      ) : (
        <LangSheet
          open={sheet === "book"}
          onClose={() => setSheet(null)}
          title={t("start.v3.sheet.book")}
          lead={t("start.v3.sheet.bookLead")}
          doneLabel={t("start.v3.sheet.done")}
          closeLabel={t("start.v3.sheet.close")}
          testId="sheet-book"
        >
          <div className="flex flex-col gap-2" role="radiogroup" aria-label={t("start.v3.sheet.book")}>
            {bookChoicesV3(p.kkOn).map((c) =>
              radio(
                "sheet-book",
                c.id,
                p.book === c.id,
                () => p.onBook(c.id),
                <>
                  <span>{phrase(locale, c.label)}</span>
                  <span className="font-display text-lg text-ink-soft" aria-label={t("start.v3.roots")} data-testid={`sheet-roots-${c.id}`}>
                    {c.id.split(",").map((l, i) => (
                      <span key={l} lang={l}>
                        {i > 0 && <span aria-hidden> · </span>}
                        {ROOTS_TITLE[l] ?? ""}
                      </span>
                    ))}
                  </span>
                </>,
                `sheet-book-${c.id}`,
              ),
            )}
          </div>
          <p className="text-body-v3 text-ink-soft" data-testid="sheet-book-later">
            {t("start.v3.addLater", { price: p.addLangPrice })}
          </p>
        </LangSheet>
      )}

      <LangSheet
        open={sheet === "packs"}
        onClose={() => setSheet(null)}
        title={t("start.v3.sheet.packs")}
        lead={t("start.v3.sheet.packsLead")}
        doneLabel={t("start.v3.sheet.done")}
        closeLabel={t("start.v3.sheet.close")}
        testId="sheet-packs"
      >
        <div className="flex flex-col gap-2" role="radiogroup" aria-label={t("start.v3.sheet.packs")}>
          {traditionChoices(p.spokenKkOn).map((c) => {
            const general = c.id === "general";
            const checked = general ? p.packs.length === 0 : p.packs[0] === c.id;
            return (
              <div key={c.id}>
                {radio(
                  "sheet-packs",
                  c.id,
                  checked,
                  () => p.onPacks(general ? [] : [c.id]),
                  general ? (
                    <>
                      <span>{t("start.v3.packs.general")}</span>
                      <span className={ENTRY_V3.hint}>{t("start.v3.packs.generalHint")}</span>
                    </>
                  ) : (
                    <span>{phrase(locale, c.label)}</span>
                  ),
                  `sheet-pack-${c.id}`,
                )}
              </div>
            );
          })}
        </div>
      </LangSheet>
    </>
  );
}
