"use client";
// Ц5 (docs/v3/CENTERS.md §4.3–§4.4, §12.3): на планшете — «Можно записать?» → «Можно сотрудникам?» → «Можно на экране?».
// По одному вопросу на экран, ответы одинаковые по размеру, ничего не выбрано заранее: старейшина решает сам. Книга появляется только
// после последнего ответа, одним запросом (create); на «Нет» о записи не создаётся ничего. «Кому будет книга?» здесь не спрашиваем
// (решение 25.12): книга — «пока в центре», поменять можно в кабинете и при передаче.
import { useEffect, useRef, useState, type ReactNode } from "react";
import { SlowNote } from "@/components/ui/form";
import { legalHref } from "@/components/legal/PolicyLink";
import { useT } from "@/lib/i18n/client";
import type { Key } from "@/lib/i18n/dict/ru";
import { kDark, kGhost, kPrimary, kQuiet } from "../ui";
import { KV3 } from "../v3";

export interface StartAnswers {
  showStaff: boolean;
  showScreen: boolean;
  /** Один на все попытки: повтор после обрыва связи вернёт ту же книгу, а не вторую */
  idem: string;
}

export interface StartFlowProps {
  /** Имя рассказчика — для вопросов на экране */
  elderName: string;
  /** Создать книгу с ответами; ошибка — Error с готовым текстом для экрана */
  create: (a: StartAnswers) => Promise<{ familyId: string }>;
  /** Книга создана на сервере вместе с ответами: дальше экран записи */
  onReady: (book: { familyId: string }) => void;
  /** Рассказчик не разрешил запись: книга не создана, экран отказа закрыт */
  onDeclined: () => void;
  /** Вопрос на экране. Шаги держит страница (useBackSteps): системная «Назад» и кнопка «Назад» — одно и то же (#1976) */
  step: StartStep;
  onStep: (next: StartStep) => void;
  onBack: () => void;
  v3?: boolean;
}

export type StartStep = "record" | "staff" | "screen" | "declined";
const ORDER: readonly StartStep[] = ["record", "staff", "screen"];

const newKey = () => (typeof crypto !== "undefined" && "randomUUID" in crypto ? crypto.randomUUID() : `k-${Date.now()}-${Math.random().toString(36).slice(2, 12)}`);

export function StartFlow({ elderName, create, onReady, onDeclined, step, onStep, onBack, v3 = false }: StartFlowProps) {
  const { t } = useT();
  const [staff, setStaff] = useState<boolean | null>(null);
  const [screen, setScreen] = useState<boolean | null>(null);
  const [busy, setBusy] = useState(false);
  const [failed, setFailed] = useState<{ step: StartStep; text: string } | null>(null);
  const error = failed?.step === step ? failed.text : null;
  const [idem] = useState(newKey);
  const fail = useRef<HTMLDivElement>(null);
  // #2100: вопросы длинные, а планшет лежит — без прокрутки видно было бы кнопку повтора без причины
  useEffect(() => {
    if (error) fail.current?.scrollIntoView({ block: "center" });
  }, [error]);

  const c = {
    h: v3 ? KV3.h1Sm : "font-serif text-4xl leading-tight",
    text: v3 ? KV3.lead : "text-elder text-ink-soft",
    soft: v3 ? KV3.soft : "text-elder text-muted",
    answer: `${v3 ? KV3.secondary : kGhost} w-full py-6`,
    go: `${v3 ? KV3.primary : kPrimary} w-full`,
    dark: `${v3 ? KV3.secondary : kDark} w-full`,
    quiet: v3 ? KV3.quiet : kQuiet,
    error: v3 ? KV3.error : "rounded-card border border-danger/40 bg-paper p-4 text-elder text-danger",
  };

  async function save(showScreen: boolean) {
    if (busy || staff === null) return;
    setScreen(showScreen);
    setBusy(true);
    setFailed(null);
    try {
      const { familyId } = await create({ showStaff: staff, showScreen, idem });
      onReady({ familyId }); // busy не снимаем: сразу открывается экран записи, второе нажатие не нужно
    } catch (e) {
      setFailed({ step: "screen", text: e instanceof Error && e.message ? e.message : t("cb.start.err") });
      setBusy(false);
    }
  }

  if (step === "declined") {
    return (
      <section className="mx-auto flex w-full max-w-2xl flex-col gap-6 text-center" data-testid="start-declined">
        <h2 className={c.h}>{t("cb.rec.none")}</h2>
        <p className={c.text}>{t("cb.rec.none.text")}</p>
        <button type="button" onClick={onDeclined} className={c.go} data-testid="start-home">
          {t("cb.rec.none.home")}
        </button>
      </section>
    );
  }

  const at = ORDER.indexOf(step);

  const question = (q: Key, text: Key | null, answers: ReactNode, foot?: ReactNode, retry?: ReactNode) => (
    <section className="mx-auto flex w-full max-w-3xl flex-col gap-6" data-testid={`start-${step}`} aria-live="polite">
      <p className={c.soft}>
        {elderName} · {t("cb.start.step", { n: at + 1, total: ORDER.length })}
      </p>
      <h2 className={c.h}>{t(q)}</h2>
      {text ? <p className={c.text}>{t(text)}</p> : null}
      {answers}
      {error ? (
        <div ref={fail} className="flex flex-col gap-4">
          <p role="alert" className={c.error}>
            {error}
          </p>
          {retry}
        </div>
      ) : null}
      {foot}
      <button type="button" onClick={onBack} disabled={busy} className={`${c.quiet} self-start`} data-testid="start-back">
        {t("cb.start.back")}
      </button>
    </section>
  );

  const yesNo = (onPick: (v: boolean) => void) => (
    <div className="grid gap-4 sm:grid-cols-2">
      <button type="button" disabled={busy} onClick={() => onPick(true)} className={c.answer} data-testid="start-yes">
        {t("cb.start.yes")}
      </button>
      <button type="button" disabled={busy} onClick={() => onPick(false)} className={c.answer} data-testid="start-no">
        {t("cb.start.no")}
      </button>
    </div>
  );

  if (step === "record") {
    return question(
      "cb.rec.q",
      "cb.rec.text",
      <div className="grid gap-4 sm:grid-cols-2">
        <button type="button" onClick={() => onStep("staff")} className={c.answer} data-testid="start-yes">
          {t("cb.rec.yes")}
        </button>
        <button type="button" onClick={() => onStep("declined")} className={c.answer} data-testid="start-no">
          {t("cb.start.no")}
        </button>
      </div>,
      <a href={legalHref("consent", "/kiosk/new")} target="_blank" rel="noopener" className={`${c.quiet} self-start underline`}>
        {t("cb.rec.more")}
      </a>,
    );
  }

  if (step === "staff") {
    return question(
      "cb.staff.q",
      "cb.staff.text",
      yesNo((v) => {
        setStaff(v);
        onStep("screen");
      }),
      <p className={c.soft}>{t("cb.start.undo")}</p>,
    );
  }

  return question(
    "cb.screen.q",
    "cb.screen.text",
    yesNo((v) => void save(v)),
    <>
      <p className={c.soft}>{t("cb.start.undo")}</p>
      {busy ? (
        <p role="status" className={c.text}>
          {t("cb.start.saving")}
        </p>
      ) : null}
      <SlowNote busy={busy} className={c.text} />
    </>,
    screen !== null ? (
      <button type="button" onClick={() => void save(screen)} className={c.go} data-testid="start-retry">
        {t("cb.start.retry")}
      </button>
    ) : null,
  );
}
