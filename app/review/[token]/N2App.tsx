"use client";
// Л2e (#1306, флаг review_v2): экран носителя для заданий Н2, мобильный в первую очередь (390 px), дизайн v3.
//   «Книга: сравнение» — две версии главы вслепую (А / Б; на широком экране рядом), «Какая звучит как живой человек?» +
//                        отметки ошибок выделением текста;
//   «Нас понимают?»    — галочка согласия → 5 подсказок: ответ голосом → расшифровка → правка (без галочки запись не начать);
//   «Живой диалог»     — реплики ведущего по одной: естественно / понятно / уважительно (да / нет) + «как сказать лучше».
// Каждый ответ сохраняется сразу. В конце — «Спасибо» и почта для благодарности (как у v2).
import { useEffect, useRef, useState, useTransition } from "react";
import { scrollMotion } from "@/components/ui/motion/scroll";
import type { ReviewTaskLang } from "@/lib/types";
import { DIALOG_AXES, type CompareMark, type DialogAxis, type N2Answer, type N2Kind } from "../_lib/n2/core";
import type { N2Strings } from "../_lib/n2/strings";
import { dialogContext } from "../_lib/n2/dialog-view";
import { fmt, type V2Strings } from "../_lib/v2/strings";
import { n2AnswerAction, n2CompleteAction, n2ContactAction, n2TranscribeAction } from "./n2-actions";

export interface N2Card {
  id: string;
  group: string;
  /** Сравнение: версия «А»; иначе — реплика ведущего / подсказка */
  a: string;
  /** Сравнение: версия «Б» */
  b: string;
  /** Л5a (#1360): «Живой диалог» (dialog:sim) — ответ персонажа на эту реплику; нет — «(рассказчица отвечает)» */
  said?: string;
  answer: N2Answer | null;
}

const primary = "flex min-h-12 w-full items-center justify-center rounded-button bg-copper px-5 font-medium text-on-copper disabled:opacity-60";
const secondary = "flex min-h-12 w-full items-center justify-center rounded-button border border-line bg-paper px-5 disabled:opacity-60";
const choice = (on: boolean) =>
  `flex min-h-12 flex-1 items-center justify-center rounded-button border px-3 ${on ? "border-copper bg-copper text-on-copper" : "border-line bg-paper"}`;

export function N2App(props: { token: string; lang: ReviewTaskLang; kind: N2Kind; cards: N2Card[]; completed: boolean; n2: N2Strings; v2: V2Strings }) {
  const { token, lang, kind, n2, v2 } = props;
  const [cards, setCards] = useState(props.cards);
  const done = cards.filter((c) => c.answer).length;
  const total = cards.length;
  const [phase, setPhase] = useState<"intro" | "card" | "finish">(props.completed || (total > 0 && done === total) ? "finish" : done > 0 ? "card" : "intro");
  const [idx, setIdx] = useState(Math.max(0, cards.findIndex((c) => !c.answer)));
  const [msg, setMsg] = useState<string | null>(null);
  const [pending, start] = useTransition();
  const completedRef = useRef(props.completed);
  const card = cards[idx];

  useEffect(() => {
    if (phase !== "finish" || completedRef.current) return;
    completedRef.current = true;
    void n2CompleteAction(token);
  }, [phase, token]);

  const save = (body: Record<string, unknown>, answer: N2Answer) => {
    if (!card) return;
    setMsg(null);
    start(async () => {
      const r = await n2AnswerAction(token, { item_id: card.id, ...body });
      if (!r.ok) {
        setMsg(r.error === "consent" ? n2.needConsent : v2.saveError);
        return;
      }
      setCards((cs) => cs.map((c) => (c.id === card.id ? { ...c, answer } : c)));
      if (idx + 1 >= total) setPhase("finish");
      else setIdx(idx + 1);
      if (typeof window !== "undefined") window.scrollTo({ top: 0, behavior: scrollMotion() });
    });
  };

  if (phase === "intro") {
    return (
      <section className="flex flex-col gap-4" data-testid="review-n2" data-kind={kind}>
        <div className="flex flex-col gap-3 rounded-card border border-line bg-linen p-5">
          <p className="text-lg">{n2.intro[kind]}</p>
          <p className="text-ink-soft">{v2.fiction}</p>
        </div>
        <button type="button" className={primary} onClick={() => setPhase("card")} data-testid="n2-start">
          {n2.start}
        </button>
      </section>
    );
  }
  if (phase === "finish" || !card) return <Finish token={token} n2={n2} v2={v2} />;

  return (
    <section className="flex flex-col gap-4" data-testid="review-n2" data-kind={kind}>
      {total > 1 ? (
        <p className="text-sm text-muted" data-testid="n2-progress">
          {fmt(v2.progress, { i: idx + 1, n: total })}
        </p>
      ) : null}
      {kind === "book_compare" ? (
        <Compare key={card.id} card={card} lang={lang} n2={n2} pending={pending} onSave={save} />
      ) : kind === "asr" ? (
        <Asr key={card.id} token={token} card={card} lang={lang} n2={n2} pending={pending} onSave={save} setMsg={setMsg} />
      ) : (
        <Dialog key={card.id} cards={cards} idx={idx} lang={lang} n2={n2} pending={pending} onSave={save} />
      )}
      {msg ? (
        <p role="alert" className="text-danger" data-testid="n2-msg">
          {msg}
        </p>
      ) : null}
      {idx > 0 ? (
        <button type="button" className={secondary} onClick={() => setIdx(idx - 1)} disabled={pending}>
          {v2.back}
        </button>
      ) : null}
    </section>
  );
}

type Save = (body: Record<string, unknown>, answer: N2Answer) => void;

// ---------------- «Книга: сравнение» ----------------

function Compare({ card, lang, n2, pending, onSave }: { card: N2Card; lang: ReviewTaskLang; n2: N2Strings; pending: boolean; onSave: Save }) {
  const was = card.answer?.kind === "book_compare" ? card.answer : null;
  const [marks, setMarks] = useState<CompareMark[]>(was?.marks ?? []);
  const refA = useRef<HTMLDivElement>(null);
  const refB = useRef<HTMLDivElement>(null);

  const mark = (side: "a" | "b") => {
    const sel = typeof window !== "undefined" ? window.getSelection() : null;
    const text = sel?.toString().replace(/\s+/g, " ").trim() ?? "";
    const box = side === "a" ? refA.current : refB.current;
    if (!text || !box || !sel?.anchorNode || !box.contains(sel.anchorNode)) return;
    setMarks((m) => (m.some((x) => x.side === side && x.text === text) ? m : [...m, { side, text: text.slice(0, 300) }]));
    sel.removeAllRanges();
  };

  const version = (side: "a" | "b", text: string, ref: React.RefObject<HTMLDivElement | null>) => (
    <article className="flex flex-1 flex-col gap-3 rounded-card border border-line bg-paper p-5 shadow-card" data-testid={`n2-version-${side}`}>
      <h2 className="text-xs tracking-widest text-muted uppercase">{side === "a" ? n2.versionA : n2.versionB}</h2>
      <div ref={ref} className="text-lg leading-relaxed whitespace-pre-line" lang={lang}>
        {text}
      </div>
      <button type="button" className={secondary} onClick={() => mark(side)} data-testid={`n2-mark-${side}`}>
        {side === "a" ? n2.markA : n2.markB}
      </button>
      {marks.filter((m) => m.side === side).length ? (
        <ul className="flex flex-col gap-1 text-sm">
          {marks
            .filter((m) => m.side === side)
            .map((m) => (
              <li key={m.text} className="flex items-center justify-between gap-2 rounded-card bg-linen px-3 py-2">
                <span lang={lang}>«{m.text}»</span>
                <button type="button" className="min-h-12 min-w-12 text-muted" aria-label="×" onClick={() => setMarks((x) => x.filter((y) => y !== m))}>
                  ×
                </button>
              </li>
            ))}
        </ul>
      ) : null}
    </article>
  );

  const pick = (p: "a" | "b" | "same") => onSave({ pick: p, marks }, { kind: "book_compare", pick: p, marks });
  return (
    <div className="flex flex-col gap-4">
      {card.group ? <p className="font-display text-2xl">{card.group}</p> : null}
      <p className="text-sm text-ink-soft">{n2.markHint}</p>
      <div className="flex flex-col gap-4 md:flex-row">
        {version("a", card.a, refA)}
        {version("b", card.b, refB)}
      </div>
      {marks.length ? <p className="text-sm text-muted">{fmt(n2.marked, { n: marks.length })}</p> : null}
      <fieldset className="flex flex-col gap-2 rounded-card border border-line bg-linen p-4">
        <legend className="px-1 font-medium">{n2.pickQ}</legend>
        <div className="flex gap-2">
          {(["a", "b", "same"] as const).map((p) => (
            <button key={p} type="button" className={choice(was?.pick === p)} disabled={pending} onClick={() => pick(p)} data-testid={`n2-pick-${p}`}>
              {p === "a" ? n2.pickA : p === "b" ? n2.pickB : n2.pickSame}
            </button>
          ))}
        </div>
      </fieldset>
    </div>
  );
}

// ---------------- «Нас понимают?» ----------------

const CONSENT_KEY = "n2-asr-consent";

function Asr(props: {
  token: string;
  card: N2Card;
  lang: ReviewTaskLang;
  n2: N2Strings;
  pending: boolean;
  onSave: Save;
  setMsg: (m: string | null) => void;
}) {
  const { token, card, lang, n2, setMsg } = props;
  const was = card.answer?.kind === "asr" ? card.answer : null;
  // согласие — на всю сессию страницы (галочку не просим на каждой подсказке)
  const [consent, setConsent] = useState(() => Boolean(was) || (typeof window !== "undefined" && window.sessionStorage?.getItem(CONSENT_KEY) === "1"));
  const [heard, setHeard] = useState(was?.heard ?? "");
  const [said, setSaid] = useState(was?.said ?? "");
  const [state, setState] = useState<"idle" | "rec" | "busy">("idle");
  const rec = useRef<MediaRecorder | null>(null);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const [supported] = useState(
    () => typeof window !== "undefined" && typeof window.MediaRecorder !== "undefined" && Boolean(navigator.mediaDevices?.getUserMedia),
  );
  useEffect(
    () => () => {
      if (timer.current) clearTimeout(timer.current);
      rec.current?.stream.getTracks().forEach((t) => t.stop());
    },
    [],
  );

  const toggleConsent = (v: boolean) => {
    setConsent(v);
    try {
      if (v) window.sessionStorage?.setItem(CONSENT_KEY, "1");
      else window.sessionStorage?.removeItem(CONSENT_KEY);
    } catch {
      /* приватный режим Safari — согласие только в состоянии */
    }
  };

  const begin = async () => {
    setMsg(null);
    if (!consent) {
      setMsg(n2.needConsent);
      return;
    }
    let stream: MediaStream;
    try {
      stream = await navigator.mediaDevices.getUserMedia({ audio: true });
    } catch {
      setMsg(n2.asrError);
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
        ? await n2TranscribeAction(token, {
            audioBase64: base64,
            mimeType: blob.type.split(";")[0] || "audio/webm",
            durationSec: (Date.now() - started) / 1000,
            consent: true,
          })
        : null;
      setState("idle");
      if (out?.ok && typeof out.data === "string") {
        setHeard(out.data);
        setSaid(out.data);
      } else setMsg(out && !out.ok && out.error === "consent" ? n2.needConsent : n2.asrError);
    };
    rec.current = r;
    r.start();
    setState("rec");
    timer.current = setTimeout(() => r.state === "recording" && r.stop(), 30_000);
  };

  return (
    <div className="flex flex-col gap-4">
      <label className="flex min-h-12 items-start gap-3 rounded-card border border-line bg-linen p-4">
        <input
          type="checkbox"
          className="mt-1 size-6 shrink-0"
          checked={consent}
          onChange={(e) => toggleConsent(e.target.checked)}
          data-testid="n2-consent"
        />
        <span>{n2.consent}</span>
      </label>
      <article className="flex flex-col gap-3 rounded-card border border-line bg-paper p-5 shadow-card" data-testid="n2-card" data-card={card.id}>
        <p className="font-display text-2xl leading-snug" lang={lang}>
          {card.a}
        </p>
        <p className="text-sm text-ink-soft">{n2.asrHint}</p>
        {supported ? (
          <button
            type="button"
            className={`${state === "rec" ? secondary + " border-seal text-seal" : primary}`}
            disabled={state === "busy" || !consent}
            onClick={() => (state === "rec" ? rec.current?.stop() : void begin())}
            data-testid="n2-record"
          >
            {state === "rec" ? n2.stop : state === "busy" ? n2.transcribing : n2.record}
          </button>
        ) : (
          <p className="text-danger">{n2.noMic}</p>
        )}
        {heard || said ? (
          <label className="flex flex-col gap-1">
            <span className="font-medium">{n2.heard}</span>
            <textarea
              value={said}
              onChange={(e) => setSaid(e.target.value)}
              rows={3}
              lang={lang}
              className="rounded-card border border-line bg-paper p-3 text-lg"
              data-testid="n2-said"
            />
          </label>
        ) : null}
      </article>
      <button
        type="button"
        className={primary}
        disabled={props.pending || !consent || !said.trim()}
        onClick={() => props.onSave({ heard, said, consent: true }, { kind: "asr", heard, said, consent: true })}
        data-testid="n2-next"
      >
        {n2.save}
      </button>
    </div>
  );
}

// ---------------- «Живой диалог» ----------------

function Dialog({ cards, idx, lang, n2, pending, onSave }: { cards: N2Card[]; idx: number; lang: ReviewTaskLang; n2: N2Strings; pending: boolean; onSave: Save }) {
  const card = cards[idx]!;
  const was = card.answer?.kind === "dialog" ? card.answer : null;
  const [v, setV] = useState<Partial<Record<DialogAxis, boolean>>>(was ? { natural: was.natural, clear: was.clear, respectful: was.respectful } : {});
  const [better, setBetter] = useState(was?.better ?? "");
  const ready = DIALOG_AXES.every((a) => typeof v[a] === "boolean");
  const { history: before, reactsTo: prevSaid } = dialogContext(cards, idx);
  return (
    <div className="flex flex-col gap-4">
      {before.length ? (
        <ol className="flex flex-col gap-2 text-ink-soft" aria-hidden>
          {before.map((c) => (
            <li key={c.id} className="flex flex-col gap-1 rounded-card bg-linen px-4 py-3 text-sm">
              <span lang={lang}>
                {n2.interviewer}: {c.a}
              </span>
              {c.said ? (
                <span lang={lang}>
                  {n2.narrator}: {c.said}
                </span>
              ) : (
                <span className="text-muted italic">{n2.narratorSays}</span>
              )}
            </li>
          ))}
        </ol>
      ) : null}
      {/* Л5a (#1360): ответ, на который реагирует ведущий, — прямо над репликой (история выше скрыта от чтеца экрана) */}
      {prevSaid ? (
        <blockquote className="flex flex-col gap-1 rounded-card bg-linen px-4 py-3" data-testid="n2-said-before">
          <span className="text-xs tracking-widest text-muted uppercase">{n2.narrator}</span>
          <span lang={lang}>{prevSaid}</span>
        </blockquote>
      ) : null}
      <article className="flex flex-col gap-3 rounded-card border border-line bg-paper p-5 shadow-card" data-testid="n2-card" data-card={card.id}>
        <p className="text-xs tracking-widest text-muted uppercase">{n2.interviewer}</p>
        <p className="font-display text-2xl leading-snug" lang={lang}>
          {card.a}
        </p>
        <p className="text-sm text-muted italic">{n2.narratorSays}</p>
      </article>
      {DIALOG_AXES.map((ax) => (
        <fieldset key={ax} className="flex flex-col gap-2">
          <legend className="font-medium">{n2.axes[ax]}</legend>
          <div className="flex gap-2">
            <button type="button" className={choice(v[ax] === true)} onClick={() => setV({ ...v, [ax]: true })} data-testid={`n2-${ax}-yes`}>
              {n2.yes}
            </button>
            <button type="button" className={choice(v[ax] === false)} onClick={() => setV({ ...v, [ax]: false })} data-testid={`n2-${ax}-no`}>
              {n2.no}
            </button>
          </div>
        </fieldset>
      ))}
      <label className="flex flex-col gap-1">
        <span className="text-sm text-ink-soft">{n2.better}</span>
        <textarea value={better} onChange={(e) => setBetter(e.target.value)} rows={2} lang={lang} className="rounded-card border border-line bg-paper p-3" />
      </label>
      <button
        type="button"
        className={primary}
        disabled={pending || !ready}
        onClick={() => {
          const a = { kind: "dialog" as const, natural: v.natural!, clear: v.clear!, respectful: v.respectful!, ...(better.trim() ? { better: better.trim() } : {}) };
          onSave({ natural: a.natural, clear: a.clear, respectful: a.respectful, better }, a);
        }}
        data-testid="n2-next"
      >
        {n2.save}
      </button>
    </div>
  );
}

// ---------------- итог ----------------

function Finish({ token, n2, v2 }: { token: string; n2: N2Strings; v2: V2Strings }) {
  const [email, setEmail] = useState("");
  const [state, setState] = useState<"idle" | "saved" | "error">("idle");
  const [pending, start] = useTransition();
  return (
    <section className="flex flex-col gap-4" data-testid="n2-finish">
      <div className="flex flex-col gap-3 rounded-card bg-walnut-deep p-5 text-on-dark">
        <h2 className="font-display text-2xl font-semibold text-copper-pale">{n2.finishTitle}</h2>
        <p className="text-on-dark-muted">{n2.finishThanks}</p>
      </div>
      {state === "saved" ? (
        <p className="rounded-card border border-line bg-linen p-4" data-testid="n2-email-saved">
          {v2.emailSaved}
        </p>
      ) : (
        <form
          className="flex flex-col gap-2 rounded-card border border-line bg-paper p-4"
          onSubmit={(e) => {
            e.preventDefault();
            start(async () => {
              const r = await n2ContactAction(token, email);
              setState(r.ok && r.data?.saved ? "saved" : "error");
            });
          }}
        >
          <label className="flex flex-col gap-1">
            <span className="font-medium">{v2.emailLabel}</span>
            <input
              type="email"
              inputMode="email"
              autoComplete="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="min-h-12 rounded-card border border-line bg-paper px-3 text-lg"
              data-testid="n2-email"
            />
          </label>
          <p className="text-sm text-muted">{v2.emailHint}</p>
          {state === "error" ? (
            <p role="alert" className="text-danger">
              {v2.emailError}
            </p>
          ) : null}
          <button type="submit" className={primary} disabled={pending || !email.trim()}>
            {v2.emailSend}
          </button>
        </form>
      )}
    </section>
  );
}
