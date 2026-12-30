"use client";
// #577 (флаг consent_v2): галочка согласия — на /start (при создании книги) и на запасном экране /consent/<токен>.
// Галочка ставится без открытия ссылки; ссылка на политику открывается в новой вкладке — введённое не теряется.
// #768: на iPhone документ часто открывается в той же вкладке, и при возврате «Назад» страница грузится заново.
// Галочку помним в sessionStorage этой вкладки по странице `from` (30 мин) и ставим обратно при возврате — так на
// /consent и в киоске (и по ссылке в подвале) она не слетает; поля /start возвращает их черновик (start/draft.ts).
import { useEffect, useRef } from "react";
import { useT } from "@/lib/i18n/client";
import { CONSENT_UI, consentCheckbox, type ConsentGender } from "@/lib/consent/rules";
import { LEGAL_RETURN_PREFIX as RETURN_PREFIX, inlineTap, legalHref } from "./PolicyLink";

const RETURN_TTL_MS = 30 * 60 * 1000;

function remember(from: string, checked: boolean) {
  try {
    if (checked) window.sessionStorage.setItem(RETURN_PREFIX + from, JSON.stringify({ checked, at: Date.now() }));
    else window.sessionStorage.removeItem(RETURN_PREFIX + from);
  } catch {
    /* приватный режим — без памяти */
  }
}

/** Ставила ли семья галочку на этой странице в этой вкладке (не раньше 30 мин назад). */
function recall(from: string): boolean {
  try {
    const raw = window.sessionStorage.getItem(RETURN_PREFIX + from);
    if (!raw) return false;
    const v = JSON.parse(raw) as { checked?: unknown; at?: unknown };
    return v.checked === true && typeof v.at === "number" && Date.now() - v.at < RETURN_TTL_MS;
  } catch {
    return false;
  }
}

// Д3d (#1218): вид v3 — только под data-design="v3" (корневой layout при флаге design_v3): без флага эти классы не действуют.
const link = `${inlineTap} text-seal underline underline-offset-4 in-data-[design=v3]:text-copper`;

/** gender — пол рассказчика (флаг storyteller_gender): текст галочки по роду; не указан — «согласен (согласна)». */
export function ConsentCheck({
  checked,
  onChange,
  from,
  screen = false,
  gender,
}: {
  checked: boolean;
  onChange: (v: boolean) => void;
  from: string;
  screen?: boolean;
  gender?: ConsentGender;
}) {
  const restore = useRef(onChange);
  const mounted = useRef(false);
  useEffect(() => {
    restore.current = onChange;
  });
  useEffect(() => {
    if (recall(from)) restore.current(true);
  }, [from]);
  useEffect(() => {
    // первый проход — не затирать то, что только что восстановили
    if (!mounted.current) {
      mounted.current = true;
      if (!checked) return;
    }
    remember(from, checked);
  }, [from, checked]);
  return (
    <div className="flex flex-col gap-4" data-testid="consent-check">
      <label className="flex min-h-12 cursor-pointer items-start gap-3 rounded-card border border-line bg-paper px-4 py-3 text-lg text-ink has-[:checked]:border-ink in-data-[design=v3]:rounded-card-v3 in-data-[design=v3]:text-walnut in-data-[design=v3]:has-[:checked]:border-copper">
        <input
          type="checkbox"
          name="consent"
          value="1"
          checked={checked}
          onChange={(e) => onChange(e.target.checked)}
          className="mt-1 size-6 shrink-0 accent-seal in-data-[design=v3]:accent-copper"
        />
        <span>{consentCheckbox(gender)}</span>
      </label>
      {/* Д6a (#1249): consent-note — стили v3 в globals.css (ряды по 48 px; точка в одном span со ссылкой, чтобы не отрывалась); без design_v3 класс ничего не меняет */}
      <p className="consent-note px-1 leading-12 text-ink-soft">
        {screen ? CONSENT_UI.screenBefore : CONSENT_UI.noteBefore}{" "}
        <a href={legalHref("privacy", from)} target="_blank" rel="noopener" className={link}>
          {CONSENT_UI.noteLink}
        </a>{" "}
        и{" "}
        <span>
          <a href={legalHref("consent", from)} target="_blank" rel="noopener" className={link}>
            обработкой данных
          </a>
          .
        </span>
      </p>
    </div>
  );
}

/** Подсказка под недоступной кнопкой: почему нельзя нажать. #1970: не юридический текст — на языке экрана (само согласие по-русски). */
export function ConsentHint({ id, screen = false }: { id: string; screen?: boolean }) {
  const { t } = useT();
  return (
    <p id={id} className="text-center text-ink-soft" role="status">
      {t(screen ? "consent.screenHint" : "consent.hint")}
    </p>
  );
}
