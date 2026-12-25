"use client";
// Д8b (#1263, флаг family_recipe_v2): экран блока «Рецепт семьи». Вопрос → запись голосом (как в интервью: файл уходит в
// хранилище и шифруется, история — /api/stories с questionId = recipe-<n>-<пункт>) → POST /api/recipe { answered } →
// следующий вопрос, уточнение или конец рецепта с карточкой. «Пропустить» — вопрос закрыт без ответа; отказ голосом
// («не хочу об этом», в том числе по-казахски) — тоже. После рецепта — «Записать ещё рецепт» (до трёх) или «К книге».
// Тексты экрана — ключами rcp.* (Л9c, #1177): язык интерфейса; вопросы и приглашение — на языке рассказа (askLang).
import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import { clearDraft, Recorder, UploadError, uploadAudio, usePostJson, type Take } from "@/components/recorder";
import { uploadOnce } from "@/components/recorder/uploaded";
import { MicHint } from "@/components/recorder/MicHint";
import { REC_V3 } from "@/components/recorder/record-v3";
import { ASK_FIT, useAskFit } from "@/components/recorder/ask-fit";
import { RecipeCard } from "@/components/book/RecipeCard";
import { AppHeader } from "@/components/ui/AppHeader";
import { buttonCls, MAIN } from "@/components/ui/Button";
import { cardCls } from "@/components/ui/Card";
import { SiteHeaderV3 } from "@/components/ui/v3/SiteHeaderV3";
import { RECIPE_PHRASES, type RecipeItem, type RecipeLine } from "@/content/questions/recipe";
import type { FamilyRecipe } from "@/lib/book/level/recipe";
import { recipeSay, recipeText, type RecipeAskLang } from "@/lib/interview/recipe-lang";
import { useT } from "@/lib/i18n/client";
import { errorText } from "@/lib/net-error";
import { FailNote } from "@/components/ui/form";
import type { T } from "@/lib/i18n/translate";
import { canSpeak, setBrowserFallback, setSpeechLang, speak, stopSpeaking, useQuestionVoice, useSpeechBlocked } from "../../../_ui/speak";

interface Ask {
  n: number;
  item: RecipeItem;
  more: boolean;
  text: RecipeLine;
  questionId: string;
}
interface State {
  ask: Ask | null;
  canMore: boolean;
  nextN: number | null;
  recipes: { n: number; done: boolean; answered: boolean; card: (FamilyRecipe & { n: number }) | null }[];
  bridge?: string;
  pending?: true;
}

const ORDER: RecipeItem[] = ["dish", "need", "steps", "when"];
const POLL_MS = 1500;
const POLL_TOTAL_MS = 45_000;
const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));

async function getState(token: string, storytellerId: string, t: T): Promise<State> {
  const res = await fetch(`/api/recipe?storytellerId=${encodeURIComponent(storytellerId)}`, { headers: { "x-family-token": token }, cache: "no-store" });
  const data = (await res.json().catch(() => ({}))) as State & { message?: string };
  if (!res.ok) throw new UploadError(data.message ?? t("rcp.err.open"));
  return data;
}

export function RecipeFlow({
  token,
  storyteller,
  v3 = false,
  showKo = false,
  showKk = false,
  kkVoice,
  askLang,
  headKo = false,
  autoStart = false,
  autoSend = false,
}: {
  token: string;
  storyteller: { id: string; name: string };
  v3?: boolean;
  showKo?: boolean;
  showKk?: boolean;
  /** Д9: казахский голос блока («По-казахски», готовые клипы): русская фраза → казахская */
  kkVoice?: Record<string, string>;
  /**
   * Л5a (#1362): рассказ по-английски / по-украински — вопрос, уточнение, мостик и приглашение на этом языке (каталог Л4b),
   * голос — клип библиотеки (`en:recipe-…`), пока клипа нет — живой синтез на этом языке. Без пропа — как было (ru / kk / ko).
   */
  askLang?: RecipeAskLang;
  /**
   * Л6b (#1379): рассказ на корё мар (askLang ko, interview_lang_full) — заголовок вопроса по-корейски. Голос — прежний
   * корейский клип (kkVoice по русской строке), корейская строка под заголовком не повторяется.
   */
  headKo?: boolean;
  /** Пришли с приглашения («Записать рецепт»): сразу первый вопрос следующего рецепта, без второго «Записать?» */
  autoStart?: boolean;
  /** #816 (флаг send_on_done): «Готово» само отправляет рассказ через 10 секунд */
  autoSend?: boolean;
}) {
  const { t } = useT();
  const postJson = usePostJson(); // Л11c (#1459)
  useQuestionVoice(true, token);
  const recording = useSpeechBlocked();
  const [state, setState] = useState<State | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [waiting, setWaiting] = useState(false);
  const [take, setTake] = useState(0);
  const [pending, setPending] = useState<Take | null>(null); // записано, ещё не отправлено
  const [autoBusy, setAutoBusy] = useState(false); // #816

  useEffect(() => {
    getState(token, storyteller.id, t).then(
      async (s) => {
        if (autoStart && !s.ask && s.nextN) {
          try {
            s = await postJson<State>("/api/recipe", token, { storytellerId: storyteller.id, action: "start", n: s.nextN });
          } catch {
            // не начался — покажем приглашение, кнопка повторит
          }
        }
        setState(s);
      },
      (e: unknown) => setError(errorText(e, t("act.err.net"), t("rcp.err.open2"))),
    );
  }, [token, storyteller.id, autoStart, t, postJson]);

  useEffect(() => {
    if (!askLang) return;
    setSpeechLang(askLang); // Л5a: живой синтез и голос браузера — на языке рассказа
    return () => setSpeechLang("ru");
  }, [askLang]);

  const ask = state?.ask ?? null;
  // #1908: записанное, но не отправленное не пропадает (как у рассказов, #65). Ключ — рассказчик и вопрос: запись вернётся только
  // к своему вопросу; уточнение к нему — отдельно
  const draftKey = ask ? `recipe:${storyteller.id}:${ask.questionId}${ask.more ? ":more" : ""}` : undefined;
  // Л5a (#1362): en / uk — строка каталога на языке рассказа (на экране и голосом); ru / kk / ko — как было
  const prompt = ask ? (askLang ? recipeText(ask.text, askLang) : ask.text.ru) : "";
  const bridgeText = state?.bridge ? (askLang ? recipeSay(state.bridge, askLang) : state.bridge) : null;
  // Д9: «По-казахски» — мостик и вопрос звучат по-казахски, если клип готов
  const voiced = kkVoice?.[prompt] ?? prompt;
  const heading = ask && headKo && !askLang ? recipeText(ask.text, "ko") : prompt;
  const headIn = heading !== prompt ? "ko" : askLang;
  const bridge = bridgeText ? (kkVoice?.[bridgeText] ?? bridgeText) : null;
  useEffect(() => {
    if (!prompt) return;
    const said = [bridge, voiced].filter(Boolean).join(" ");
    if (voiced !== prompt) setBrowserFallback(said, [bridgeText, prompt].filter(Boolean).join(" ")); // нет сети — по-русски
    speak(said, { auto: true, bridge });
  }, [prompt, state?.bridge]);

  const act = useCallback(
    async (body: Record<string, unknown>) => {
      setBusy(true);
      setError(null);
      try {
        setState(await postJson<State>("/api/recipe", token, { storytellerId: storyteller.id, ...body }));
        return true;
      } catch (e) {
        setError(errorText(e, t("act.err.net"), t("rcp.err.generic")));
        return false;
      } finally {
        setBusy(false);
      }
    },
    [postJson, token, storyteller.id, t],
  );

  async function onSend(tk: Take, onProgress: (p: number) => void) {
    if (!ask) return;
    stopSpeaking();
    setError(null);
    // #816: повтор после потерянного ответа — тот же путь, второй рассказ не появится
    const { path } = await uploadOnce(tk, draftKey, async () => ({ path: await uploadAudio({ token, storytellerId: storyteller.id, kind: "story", take: tk, t, onProgress }) }));
    const { storyId } = await postJson<{ storyId: string }>("/api/stories", token, {
      storytellerId: storyteller.id,
      path,
      questionId: ask.questionId,
      block: null,
      durationSec: tk.durationSec || null,
      sessionId: null,
    });
    if (draftKey) await clearDraft(draftKey); // отправлено — до следующего вопроса, чтобы не всплыло снова
    setWaiting(true);
    try {
      // расшифровку делает конвейер: ждём её (уточнение решает текст ответа); не дождались — идём дальше без уточнения
      const until = Date.now() + POLL_TOTAL_MS;
      let next = await postJson<State>("/api/recipe", token, { storytellerId: storyteller.id, action: "answered", storyId });
      while (next.pending && Date.now() < until) {
        await sleep(POLL_MS);
        next = await postJson<State>("/api/recipe", token, { storytellerId: storyteller.id, action: "answered", storyId });
      }
      setState(next.pending ? await getState(token, storyteller.id, t) : next);
      setTake((n) => n + 1);
    } finally {
      setWaiting(false);
    }
  }

  async function skip(a: Ask) {
    if (pending && !window.confirm(t("record.confirm.skip"))) return; // записано, но не отправлено — переспрашиваем, как у рассказов
    if (!(await act({ action: "skip", n: a.n, item: a.item }))) return; // не пропустился — запись остаётся
    if (draftKey) await clearDraft(draftKey); // вопрос закрыт без ответа — запись к нему не нужна
  }

  const listen = () => prompt && speak([bridge, voiced].filter(Boolean).join(" "), { bridge });
  const last = state?.recipes.filter((r) => r.done).at(-1) ?? null;
  const step = ask ? ORDER.indexOf(ask.item) + 1 : 0;

  // А3 (#1876): вопрос и «Прослушать вопрос» видны целиком при любом размере экрана — как на экране записи
  const asking = Boolean(state && ask && !waiting);
  const fitRef = useAskFit(asking && ask ? `${ask.questionId}|${take}` : null, recording, v3 ? "sticky" : "flow");
  const fitCls = `${ASK_FIT.root} ${v3 ? ASK_FIT.record3 : ASK_FIT.record} ${asking || waiting ? ASK_FIT.wide : ""}`;

  const C = v3
    ? {
        page: REC_V3.page,
        main: REC_V3.main,
        eyebrow: REC_V3.blockTitle,
        h1: REC_V3.h1,
        h2: REC_V3.h2,
        text: REC_V3.text,
        soft: REC_V3.soft,
        bridge: REC_V3.bridge,
        line: REC_V3.line,
        card: REC_V3.card,
        error: REC_V3.error,
        primary: REC_V3.primary,
        secondary: REC_V3.secondary,
        quiet: REC_V3.quiet,
        listen: REC_V3.secondarySelf,
      }
    : {
        page: "",
        main: "mx-auto flex min-h-dvh max-w-xl flex-col gap-5 px-5 py-6",
        eyebrow: "text-sm text-muted",
        h1: "font-serif text-elder leading-snug sm:text-kiosk",
        h2: "font-serif text-2xl leading-tight",
        text: "text-elder text-ink",
        soft: "text-elder text-muted",
        bridge: "text-ink-soft italic",
        line: "text-ink-soft",
        card: cardCls("deep", "md", "flex flex-col gap-4"),
        error: cardCls("paper", "md", "text-danger", "border-danger/40"),
        primary: `button ${buttonCls("primary", "lg", MAIN)}`,
        secondary: buttonCls("secondary", "lg"),
        quiet: buttonCls("quiet"),
        listen: buttonCls("secondary", "md", "self-start"),
      };

  const body = (
    <>
      {error && <FailNote text={error} className={C.error} />}
      {!state && !error && <p className={C.soft}>{t("rcp.opening")}</p>}

      {/* рецепт ещё не начат — приглашение */}
      {state && !ask && !last && (
        <section data-testid="recipe-start" className="flex flex-col gap-4">
          <h1 className={C.h1}>{t("rcp.inviteTitle")}</h1>
          <p className={C.text} {...(askLang ? { lang: askLang } : {})}>
            {askLang ? recipeText(RECIPE_PHRASES.invite, askLang) : RECIPE_PHRASES.invite.ru}
          </p>
          {state.nextN ? (
            <button type="button" data-testid="recipe-begin" disabled={busy} onClick={() => void act({ action: "start", n: state.nextN })} className={C.primary}>
              {t("rcp.begin")}
            </button>
          ) : null}
          <Link href={`/f/${token}`} className={C.quiet}>
            {t("rcp.notNow")}
          </Link>
        </section>
      )}

      {waiting && (
        <div className={`${C.card} ${ASK_FIT.narrow}`} aria-live="polite">
          <p className={C.text}>{t("rcp.listening")}</p>
        </div>
      )}

      {/* вопрос или уточнение */}
      {state && ask && !waiting && (
        <div className={ASK_FIT.body}>
          <div className={ASK_FIT.left}>
          <section data-testid="recipe-question" data-ask="question" data-item={ask.item} data-more={ask.more ? "" : undefined} className="flex flex-col gap-3">
            <p className={C.eyebrow}>
              {state.recipes.length > 1
                ? t("rcp.eyebrowN", { n: ask.n, item: t(`rcp.item.${ask.item}`), step, of: ORDER.length })
                : t("rcp.eyebrow", { item: t(`rcp.item.${ask.item}`), step, of: ORDER.length })}
            </p>
            {bridgeText && <p className={C.bridge}>{bridgeText}</p>}
            <h1 className={C.h1} {...(headIn ? { lang: headIn } : {})}>
              {heading}
            </h1>
            {showKk && (
              <p className={C.line} lang="kk">
                {ask.text.kk}
              </p>
            )}
            {showKo && headIn !== "ko" && (
              <p className={C.line} lang="ko">
                {ask.text.ko}
              </p>
            )}
            {canSpeak() && (
              <button type="button" data-testid="recipe-listen" onClick={listen} disabled={recording} className={C.listen}>
                {t("rcp.listenQ")}
              </button>
            )}
          </section>
          </div>
          {!v3 && (
            <div className={ASK_FIT.notes} data-ask="notes">
              <MicHint />
            </div>
          )}
          <div className={v3 ? REC_V3.bottom : "flex flex-col gap-4"} data-ask="dock">
            <Recorder v3={v3} key={`${ask.questionId}-${take}`} onSend={onSend} sendLabel={t("rcp.send")} draftKey={draftKey} onTakeChange={setPending} autoSend={autoSend} onAutoSend={setAutoBusy} />
            <button type="button" data-testid="recipe-skip" disabled={busy || recording || autoBusy} onClick={() => void skip(ask)} className={C.quiet}>
              {t("rcp.skip")}
            </button>
          </div>
        </div>
      )}

      {/* рецепт записан */}
      {state && !ask && last && !waiting && (
        <section data-testid="recipe-done" className="flex flex-col gap-4">
          <h1 className={C.h1}>{t("rcp.doneTitle")}</h1>
          {state.bridge && <p className={C.text}>{state.bridge}</p>}
          {last.card ? (
            <>
              <p className={C.soft}>{t("rcp.doneLead")}</p>
              <RecipeCard recipe={last.card} />
            </>
          ) : (
            <p className={C.text} data-testid="recipe-no-card">
              {last.answered
                ? t("rcp.noCard")
                : t("rcp.declined")}
            </p>
          )}
          {state.canMore && state.nextN ? (
            <button type="button" data-testid="recipe-more" disabled={busy} onClick={() => void act({ action: "start", n: state.nextN })} className={C.secondary}>
              {t("rcp.more")}
            </button>
          ) : null}
          <Link href={`/f/${token}`} data-testid="recipe-to-book" className={C.primary}>
            {t("rcp.toBook")}
          </Link>
        </section>
      )}
    </>
  );

  if (v3) {
    return (
      <div className={C.page} data-testid="recipe-flow" data-design="v3">
        <SiteHeaderV3 variant="family" tone="dark" locale={false} />
        <main ref={fitRef} className={`${C.main} ${fitCls}`}>
          <Link href={`/f/${token}`} className={REC_V3.back}>
            {t("rcp.back")}
          </Link>
          {body}
        </main>
      </div>
    );
  }
  return (
    <main ref={fitRef} className={`${C.main} ${fitCls}`} data-testid="recipe-flow">
      <AppHeader back={{ href: `/f/${token}`, label: t("rcp.back") }} />
      {body}
    </main>
  );
}
