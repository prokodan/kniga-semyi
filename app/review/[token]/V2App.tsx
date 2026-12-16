"use client";
// Л1e (#1273, флаг review_v2): экран носителя v2 — одна карточка за раз, мобильный в первую очередь (390 px), дизайн v3.
// «Фраза» — текст + ▶ голос студийной библиотеки; «Интерфейс» — строка со скриншотом экрана; «Книга» — абзац перевода.
// Ответ: 👍 «Звучит нормально» · ✏️ «Поправить» (текст, отметки голоса, можно надиктовать) · ❓ «Не понял»;
// «Не уверен — пропустить». Каждый ответ сохраняется сразу (вернуться можно «← Назад»). Итог — «Что изменится благодаря вам».
import { useEffect, useRef, useState, useTransition } from "react";
import {
  REVIEW_VOICE_MARKS,
  type ReviewTaskLang,
  type ReviewTaskType,
  type ReviewVoiceMark,
} from "@/lib/types";
import { sessionSummary, type CardAnswer } from "../_lib/v2/core";
import { fmt, type V2Strings } from "../_lib/v2/strings";
import {
  answerAction,
  audioAction,
  completeAction,
  contactAction,
  dictateAction,
} from "./v2-actions";

export interface V2Card {
  id: string;
  kind: "phrase" | "ui" | "book";
  group: string;
  source: string;
  text: string;
  screen: string | null;
  audio: boolean;
  answer: CardAnswer | null;
  skipped: boolean;
}

type Phase = "intro" | "card" | "finish";

const primary =
  "flex min-h-12 w-full items-center justify-center rounded-button bg-copper px-5 font-medium text-on-copper disabled:opacity-60";
const secondary =
  "flex min-h-12 w-full items-center justify-center rounded-button border border-line bg-paper px-5 disabled:opacity-60";
const verdict =
  "flex min-h-14 w-full items-center justify-center gap-2 rounded-card border px-4 text-lg disabled:opacity-60";

export function V2App(props: {
  token: string;
  lang: ReviewTaskLang;
  type: ReviewTaskType;
  cards: V2Card[];
  minutes: number;
  completed: boolean;
  s: V2Strings;
}) {
  const { token, lang, type, s } = props;
  const [cards, setCards] = useState(props.cards);
  const total = cards.length;
  const done = cards.filter((c) => c.answer || c.skipped).length;
  const firstOpen = Math.max(
    0,
    cards.findIndex((c) => !c.answer && !c.skipped),
  );
  const [phase, setPhase] = useState<Phase>(
    props.completed
      ? "finish"
      : done > 0
        ? done === total
          ? "finish"
          : "card"
        : "intro",
  );
  const [idx, setIdx] = useState(done === total ? 0 : firstOpen);
  const [editing, setEditing] = useState(false);
  const [msg, setMsg] = useState<string | null>(null);
  const [pending, start] = useTransition();
  const completedRef = useRef(props.completed);

  const card = cards[idx];

  useEffect(() => {
    if (phase !== "finish" || completedRef.current) return;
    completedRef.current = true;
    void completeAction(token);
  }, [phase, token]);

  const next = () => {
    setEditing(false);
    setMsg(null);
    if (idx + 1 >= total) setPhase("finish");
    else setIdx(idx + 1);
    if (typeof window !== "undefined")
      window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const save = (
    body: Record<string, unknown>,
    apply: Pick<V2Card, "answer" | "skipped">,
  ) => {
    if (!card) return;
    start(async () => {
      const r = await answerAction(token, { item_id: card.id, ...body });
      if (!r.ok) {
        setMsg(r.error.startsWith("fix") ? s.fixEmpty : s.saveError);
        return;
      }
      setCards((cs) =>
        cs.map((c) => (c.id === card.id ? { ...c, ...apply } : c)),
      );
      next();
    });
  };

  if (phase === "intro") {
    return (
      <section className="flex flex-col gap-4" data-testid="review-v2">
        <div className="flex flex-col gap-3 rounded-card border border-line bg-linen p-5">
          <p className="text-lg">{s.intro}</p>
          <p className="text-ink-soft">{s.fiction}</p>
          <p className="font-medium">
            {fmt(s.size, { n: total, m: props.minutes })}
          </p>
        </div>
        <button
          type="button"
          className={primary}
          onClick={() => setPhase("card")}
          data-testid="v2-start"
        >
          {s.start}
        </button>
      </section>
    );
  }

  if (phase === "finish" || !card)
    return <Finish token={token} cards={cards} s={s} />;

  const typeLabel =
    type === "phrases" ? s.typePhrases : type === "ui" ? s.typeUi : s.typeBook;
  const groupLabel =
    card.kind === "phrase"
      ? (s.groups[card.group] ?? "")
      : card.kind === "book"
        ? card.group
        : "";

  return (
    <section className="flex flex-col gap-4" data-testid="review-v2">
      <Progress done={done} total={total} at={idx} s={s} />
      <article
        className="flex flex-col gap-3 rounded-card border border-line bg-paper p-5 shadow-card"
        data-testid="v2-card"
        data-card={card.id}
      >
        <p className="text-xs tracking-widest text-muted uppercase">
          {typeLabel}
          {groupLabel ? ` · ${groupLabel}` : ""}
        </p>
        <p
          className={
            card.kind === "book"
              ? "text-lg leading-relaxed whitespace-pre-line"
              : "font-display text-2xl leading-snug"
          }
          lang={lang}
        >
          {card.text}
        </p>
        {card.kind === "phrase" ? (
          <Play token={token} card={card} s={s} />
        ) : null}
        {card.source ? (
          <details
            className="text-sm text-ink-soft"
            open={card.kind !== "book"}
          >
            <summary className="flex min-h-12 cursor-pointer items-center">
              {s.source}
            </summary>
            <p lang="ru" className="mt-1 whitespace-pre-line">
              {card.source}
            </p>
          </details>
        ) : null}
        {card.screen ? (
          <figure className="flex flex-col gap-1">
            <figcaption className="text-sm text-muted">{s.screen}</figcaption>
            {/* скриншот русского экрана — из публичного репозитория (docs/design/v3/screens) */}
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={card.screen}
              alt=""
              loading="lazy"
              onError={(e) => {
                // скриншот не загрузился (нет сети до репозитория) — подпись без картинки не показываем
                const fig = e.currentTarget.closest("figure");
                if (fig) fig.style.display = "none";
              }}
              className="max-h-72 w-full rounded-card border border-line object-cover object-top"
            />
          </figure>
        ) : null}
      </article>

      {editing ? (
        <FixPanel
          key={card.id}
          token={token}
          card={card}
          s={s}
          pending={pending}
          onCancel={() => setEditing(false)}
          onSave={save}
          setMsg={setMsg}
        />
      ) : (
        <div className="flex flex-col gap-2">
          <button
            type="button"
            disabled={pending}
            className={`${verdict} ${card.answer?.v === "ok" ? "border-jade bg-linen" : "border-line bg-paper"}`}
            onClick={() =>
              save({ v: "ok" }, { answer: { v: "ok" }, skipped: false })
            }
            data-testid="v2-ok"
          >
            {s.ok}
          </button>
          <button
            type="button"
            disabled={pending}
            className={`${verdict} ${card.answer?.v === "fix" ? "border-copper bg-linen" : "border-line bg-paper"}`}
            onClick={() => {
              setMsg(null);
              setEditing(true);
            }}
            data-testid="v2-fix"
          >
            {s.fix}
          </button>
          <button
            type="button"
            disabled={pending}
            className={`${verdict} ${card.answer?.v === "unclear" ? "border-gold bg-linen" : "border-line bg-paper"}`}
            onClick={() =>
              save(
                { v: "unclear" },
                { answer: { v: "unclear" }, skipped: false },
              )
            }
            data-testid="v2-unclear"
          >
            {s.unclear}
          </button>
        </div>
      )}

      {msg ? (
        <p role="alert" className="text-danger">
          {msg}
        </p>
      ) : null}

      <div className="flex items-center justify-between gap-3">
        <button
          type="button"
          className="min-h-12 px-2 text-ink-soft underline disabled:opacity-40"
          disabled={idx === 0 || pending}
          onClick={() => {
            setEditing(false);
            setMsg(null);
            setIdx(idx - 1);
          }}
        >
          {s.back}
        </button>
        <button
          type="button"
          className="min-h-12 px-2 text-ink-soft underline disabled:opacity-60"
          disabled={pending}
          onClick={() =>
            save({ skipped: true }, { answer: null, skipped: true })
          }
          data-testid="v2-skip"
        >
          {s.skip}
        </button>
      </div>
    </section>
  );
}

function Progress({
  done,
  total,
  at,
  s,
}: {
  done: number;
  total: number;
  at: number;
  s: V2Strings;
}) {
  const pct = total ? Math.round((done / total) * 100) : 0;
  return (
    <div className="flex flex-col gap-1" data-testid="v2-progress">
      <div className="flex justify-between text-sm text-ink-soft">
        <span>{fmt(s.progress, { i: at + 1, n: total })}</span>
        <span>{pct}%</span>
      </div>
      <div
        className="h-2 overflow-hidden rounded-button bg-linen"
        role="progressbar"
        aria-valuemin={0}
        aria-valuemax={total}
        aria-valuenow={done}
      >
        <div
          className="h-full rounded-button bg-copper transition-all"
          style={{ width: `${pct}%` }}
        />
      </div>
    </div>
  );
}

/** ▶ голос фразы — студийная библиотека (как на экране записи); куски играют по порядку. */
function Play({
  token,
  card,
  s,
}: {
  token: string;
  card: V2Card;
  s: V2Strings;
}) {
  const [state, setState] = useState<"idle" | "loading" | "playing" | "none">(
    card.audio ? "idle" : "none",
  );
  const audio = useRef<HTMLAudioElement | null>(null);
  useEffect(() => () => audio.current?.pause(), []);
  if (state === "none")
    return (
      <p className="text-sm text-muted" data-testid="v2-no-audio">
        {s.noAudio}
      </p>
    );
  const play = async () => {
    if (state === "playing") {
      audio.current?.pause();
      setState("idle");
      return;
    }
    setState("loading");
    const r = await audioAction(token, card.id);
    const urls = r.ok ? (r.data ?? null) : null;
    if (!urls?.length) {
      setState("none");
      return;
    }
    setState("playing");
    for (const url of urls) {
      await new Promise<void>((resolve) => {
        const a = new Audio(url);
        audio.current = a;
        a.onended = () => resolve();
        a.onerror = () => resolve();
        a.onpause = () => resolve();
        void a.play().catch(() => resolve());
      });
    }
    setState("idle");
  };
  return (
    <button
      type="button"
      className={`${secondary} w-auto self-start`}
      onClick={() => void play()}
      disabled={state === "loading"}
      data-testid="v2-play"
    >
      {state === "playing" ? "■" : s.play}
    </button>
  );
}

function FixPanel(props: {
  token: string;
  card: V2Card;
  s: V2Strings;
  pending: boolean;
  onCancel: () => void;
  onSave: (
    body: Record<string, unknown>,
    apply: Pick<V2Card, "answer" | "skipped">,
  ) => void;
  setMsg: (m: string | null) => void;
}) {
  const { card, s } = props;
  const [text, setText] = useState(
    card.answer?.v === "fix" && card.answer.fix ? card.answer.fix : card.text,
  );
  const [marks, setMarks] = useState<ReviewVoiceMark[]>(
    card.answer?.voice ?? [],
  );
  const [dictated, setDictated] = useState(false);
  const norm = (x: string) => x.replace(/\s+/g, " ").trim();
  const submit = () => {
    const fix = norm(text) !== norm(card.text) ? norm(text) : "";
    if (!fix && !marks.length) {
      props.setMsg(s.fixEmpty);
      return;
    }
    const answer: CardAnswer = {
      v: "fix",
      ...(fix ? { fix } : {}),
      ...(marks.length ? { voice: marks } : {}),
      ...(dictated && fix ? { dictated: true } : {}),
    };
    props.onSave(
      { v: "fix", fix, voice: marks, dictated: dictated && Boolean(fix) },
      { answer, skipped: false },
    );
  };
  return (
    <div
      className="flex flex-col gap-3 rounded-card border border-copper bg-linen p-4"
      data-testid="v2-fix-panel"
    >
      <label className="flex flex-col gap-1">
        <span className="font-medium">{s.fixLabel}</span>
        <textarea
          value={text}
          onChange={(e) => setText(e.target.value)}
          rows={card.kind === "book" ? 8 : 3}
          maxLength={600}
          placeholder={s.fixPlaceholder}
          className="min-h-24 rounded-card border border-line bg-paper p-3 text-lg"
          data-testid="v2-fix-text"
        />
      </label>
      <Dictate
        token={props.token}
        s={s}
        onText={(t) => {
          setText(t);
          setDictated(true);
        }}
        setMsg={props.setMsg}
      />
      {card.kind === "phrase" ? (
        <fieldset className="flex flex-col gap-2">
          <legend className="mb-1 font-medium">{s.voiceTitle}</legend>
          <div className="grid grid-cols-2 gap-2">
            {REVIEW_VOICE_MARKS.map((m) => (
              <label
                key={m}
                className="flex min-h-12 items-center gap-2 rounded-card border border-line bg-paper px-3"
              >
                <input
                  type="checkbox"
                  className="h-5 w-5 accent-copper"
                  checked={marks.includes(m)}
                  onChange={(e) =>
                    setMarks((cur) =>
                      e.target.checked
                        ? [...cur, m]
                        : cur.filter((x) => x !== m),
                    )
                  }
                  data-testid={`v2-voice-${m}`}
                />
                {s.voice[m]}
              </label>
            ))}
          </div>
        </fieldset>
      ) : null}
      <button
        type="button"
        className={primary}
        disabled={props.pending}
        onClick={submit}
        data-testid="v2-fix-save"
      >
        {s.save}
      </button>
      <button
        type="button"
        className={secondary}
        disabled={props.pending}
        onClick={props.onCancel}
      >
        {s.back}
      </button>
    </div>
  );
}

/** 🎙 правка голосом: запись (до 45 с) → расшифровка на сервере → текст в поле, его можно поправить. */
function Dictate({
  token,
  s,
  onText,
  setMsg,
}: {
  token: string;
  s: V2Strings;
  onText: (t: string) => void;
  setMsg: (m: string | null) => void;
}) {
  const [state, setState] = useState<"idle" | "rec" | "busy">("idle");
  const rec = useRef<MediaRecorder | null>(null);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  // панель правки открывается только по нажатию (не при серверной отрисовке) — проверку можно делать сразу
  const [supported] = useState(
    () =>
      typeof window !== "undefined" &&
      typeof window.MediaRecorder !== "undefined" &&
      Boolean(navigator.mediaDevices?.getUserMedia),
  );
  useEffect(() => {
    return () => {
      if (timer.current) clearTimeout(timer.current);
      rec.current?.stream.getTracks().forEach((t) => t.stop());
    };
  }, []);
  if (!supported) return null;

  const begin = async () => {
    setMsg(null);
    let stream: MediaStream;
    try {
      stream = await navigator.mediaDevices.getUserMedia({ audio: true });
    } catch {
      setMsg(s.dictateError);
      return;
    }
    const r = new MediaRecorder(stream, { audioBitsPerSecond: 32_000 });
    const chunks: Blob[] = [];
    const started = Date.now();
    r.ondataavailable = (e) => e.data.size && chunks.push(e.data);
    r.onstop = async () => {
      stream.getTracks().forEach((t) => t.stop());
      if (timer.current) clearTimeout(timer.current);
      setState("busy");
      const blob = new Blob(chunks, { type: r.mimeType || "audio/webm" });
      const base64 = await new Promise<string>((resolve) => {
        const fr = new FileReader();
        fr.onload = () => resolve(String(fr.result).split(",")[1] ?? "");
        fr.onerror = () => resolve("");
        fr.readAsDataURL(blob);
      });
      const out = base64
        ? await dictateAction(token, {
            audioBase64: base64,
            mimeType: blob.type.split(";")[0] || "audio/webm",
            durationSec: (Date.now() - started) / 1000,
          })
        : null;
      setState("idle");
      if (out?.ok && out.data) onText(out.data);
      else setMsg(s.dictateError);
    };
    rec.current = r;
    r.start();
    setState("rec");
    timer.current = setTimeout(
      () => r.state === "recording" && r.stop(),
      45_000,
    );
  };

  return (
    <button
      type="button"
      className={`${secondary} ${state === "rec" ? "border-seal text-seal" : ""}`}
      disabled={state === "busy"}
      onClick={() => (state === "rec" ? rec.current?.stop() : void begin())}
      data-testid="v2-dictate"
    >
      {state === "rec" ? s.stop : state === "busy" ? s.transcribing : s.dictate}
    </button>
  );
}

function Finish({
  token,
  cards,
  s,
}: {
  token: string;
  cards: V2Card[];
  s: V2Strings;
}) {
  const sum = sessionSummary(
    cards.map((c) => ({
      id: c.id,
      control: null,
      answer: c.answer,
      skipped: c.skipped,
    })),
  );
  const lines = (
    [
      [sum.ok, s.finishOk],
      [sum.fix, s.finishFix],
      [sum.unclear, s.finishUnclear],
      [sum.voice, s.finishVoice],
      [sum.skipped, s.finishSkipped],
    ] as const
  ).filter(([n]) => n > 0);
  const [email, setEmail] = useState("");
  const [state, setState] = useState<"idle" | "saved" | "error">("idle");
  const [pending, start] = useTransition();
  return (
    <section className="flex flex-col gap-4" data-testid="v2-finish">
      <div className="flex flex-col gap-3 rounded-card bg-walnut-deep p-5 text-on-dark">
        <h2 className="font-display text-2xl font-semibold text-copper-pale">
          {s.finishTitle}
        </h2>
        <ul className="flex flex-col gap-2">
          {lines.map(([n, line]) => (
            <li key={line} className="flex gap-2">
              <span aria-hidden className="text-copper-light">
                ●
              </span>
              <span>{fmt(line, { n })}</span>
            </li>
          ))}
        </ul>
        <p className="text-on-dark-muted">{s.finishThanks}</p>
      </div>
      {state === "saved" ? (
        <p
          className="rounded-card border border-line bg-linen p-4"
          data-testid="v2-email-saved"
        >
          {s.emailSaved}
        </p>
      ) : (
        <form
          className="flex flex-col gap-2 rounded-card border border-line bg-paper p-4"
          onSubmit={(e) => {
            e.preventDefault();
            start(async () => {
              const r = await contactAction(token, email);
              setState(r.ok && r.data?.saved ? "saved" : "error");
            });
          }}
        >
          <label className="flex flex-col gap-1">
            <span className="font-medium">{s.emailLabel}</span>
            <input
              type="email"
              inputMode="email"
              autoComplete="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="min-h-12 rounded-card border border-line bg-paper px-3 text-lg"
              data-testid="v2-email"
            />
          </label>
          <p className="text-sm text-muted">{s.emailHint}</p>
          {state === "error" ? (
            <p role="alert" className="text-danger">
              {s.emailError}
            </p>
          ) : null}
          <button
            type="submit"
            className={primary}
            disabled={pending || !email.trim()}
          >
            {s.emailSend}
          </button>
        </form>
      )}
    </section>
  );
}
