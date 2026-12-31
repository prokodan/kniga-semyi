"use client";
// Ф2 (#2169, флаг photo_story_v1): рассказ по снимку. Снимок → глава (если их открыто несколько) → «Расскажите, что на этом снимке?» → запись
// голосом, как в интервью → «Спасибо»: рассказ, подпись (сказано несколько слов) или «в другой раз». В главе уже печатается другое фото —
// семья тут же выбирает, какое напечатать; второе остаётся на сайте. Снимок, о котором не рассказали, ждёт на этом же экране.
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { photoCall } from "@/components/photos/api";
import { PhotoImage } from "@/components/photos/PhotoImage";
import { clearDraft, Recorder, uploadAudio, usePostJson, type Take } from "@/components/recorder";
import { uploadOnce } from "@/components/recorder/uploaded";
import { REC_V3 } from "@/components/recorder/record-v3";
import { FailNote } from "@/components/ui/form";
import { SiteHeaderV3 } from "@/components/ui/v3/SiteHeaderV3";
import { BLOCKS } from "@/content/questions/blocks";
import { useT } from "@/lib/i18n/client";
import type { PhotoView } from "@/lib/photos/rules";
import type { PhotoStoryState } from "@/lib/photos/story/server";
import type { LifeBlock } from "@/lib/types";
import { canSpeak, setSpeechLang, speak, stopSpeaking, useQuestionVoice, useSpeechBlocked } from "../../../_ui/speak";
import { PhotoPicker } from "./PhotoPicker";

const POLL_MS = 2_500;
/** Дольше не держим человека у экрана: рассказ сохранён, остальное сервер сделает сам */
const POLL_TRIES = 18;

type Step = "home" | "chapter" | "ask" | "done";

export interface PhotoStoryFlowProps {
  token: string;
  storytellerId: string;
  /** Снимки без рассказа */
  waiting: PhotoView[];
  /** Главы, в которые сейчас можно рассказать; до оплаты — одна */
  blocks: LifeBlock[];
  /** Глава, с вопроса которой пришли */
  asked: LifeBlock | null;
  fromInterview: boolean;
  autoSend: boolean;
}

/** Снимок на экране записи: ниже, чем на странице главы, — вопрос и кнопка записи остаются на экране. */
function Shot({ token, photo, alt, vh }: { token: string; photo: PhotoView; alt: string; vh: number }) {
  return (
    <div className="mx-auto w-full" style={{ maxWidth: `min(100%, calc(${vh}dvh * ${(photo.width / photo.height).toFixed(4)}))` }}>
      <PhotoImage token={token} id={photo.id} width={photo.width} height={photo.height} alt={alt} />
    </div>
  );
}

export function PhotoStoryFlow({ token, storytellerId, waiting, blocks, asked, fromInterview, autoSend }: PhotoStoryFlowProps) {
  const { t, locale } = useT();
  const postJson = usePostJson();
  useQuestionVoice(true, token);
  const recording = useSpeechBlocked();
  const [photos, setPhotos] = useState(waiting);
  const [step, setStep] = useState<Step>("home");
  const [photo, setPhoto] = useState<PhotoView | null>(null);
  const [block, setBlock] = useState<LifeBlock | null>(asked ?? (blocks.length === 1 ? blocks[0]! : null));
  const [pending, setPending] = useState<Take | null>(null); // записано, ещё не отправлено
  const [sending, setSending] = useState(false);
  const [storyId, setStoryId] = useState<string | null>(null);
  const [result, setResult] = useState<PhotoStoryState | null>(null);
  const [slow, setSlow] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const top = useRef<HTMLHeadingElement>(null);

  const question = t("ps.ask");
  // казахского живого голоса нет: вопрос читают глазами
  const voice = locale !== "kk";
  const name = (b: LifeBlock | null) => {
    const row = BLOCKS.find((x) => x.id === b);
    return row ? (row[locale] ?? row.ru) : "";
  };

  useEffect(() => {
    if (locale === "kk") return;
    setSpeechLang(locale);
    return () => setSpeechLang("ru");
  }, [locale]);
  useEffect(() => {
    if (step === "ask" && voice) speak(question, { auto: true });
    if (step !== "home") top.current?.focus({ preventScroll: true });
    window.scrollTo(0, 0);
  }, [step, question, voice]);

  // что стало с рассказом: расшифровка идёт на сервере
  useEffect(() => {
    if (step !== "done" || !storyId || !photo) return;
    let alive = true;
    let timer: ReturnType<typeof setTimeout> | undefined;
    const look = async (n: number) => {
      const now = await fetch(`/api/photo-story/${photo.id}?story=${encodeURIComponent(storyId)}`, { headers: { "x-family-token": token }, cache: "no-store" })
        .then(async (res) => (res.ok ? ((await res.json()) as PhotoStoryState) : null))
        .catch(() => null);
      if (!alive) return;
      if (now && now.state !== "pending") return setResult(now);
      if (n >= POLL_TRIES) return setSlow(true);
      timer = setTimeout(() => void look(n + 1), POLL_MS);
    };
    void look(1);
    return () => {
      alive = false;
      clearTimeout(timer);
    };
  }, [step, storyId, photo, token]);

  const tell = (p: PhotoView) => {
    setPhoto(p);
    setResult(null);
    setStoryId(null);
    setSlow(false);
    setError(null);
    setStep(block ? "ask" : "chapter");
  };
  const added = (p: PhotoView) => {
    setPhotos((all) => (all.some((x) => x.id === p.id) ? all : [...all, p]));
    tell(p);
  };
  const leaveTake = () => !pending || window.confirm(t("record.confirm.skip"));
  const home = () => {
    stopSpeaking();
    setPending(null);
    setPhoto(null);
    setStep("home");
  };

  const remove = async (p: PhotoView) => {
    if (!window.confirm(t("ph.removeAsk"))) return;
    setBusy(true);
    setError(null);
    const a = await photoCall(token, `/${p.id}`, { method: "DELETE" });
    setBusy(false);
    if (!a.ok) return setError(a.message ?? t("ph.err.generic"));
    setPhotos((all) => all.filter((x) => x.id !== p.id));
  };

  const print = async (p: PhotoView) => {
    setBusy(true);
    setError(null);
    const a = await photoCall(token, `/${p.id}`, { method: "PATCH", body: JSON.stringify({ print: true }) });
    setBusy(false);
    if (!a.ok) return setError(a.message ?? t("ph.err.generic"));
    setResult((r) => r && { ...r, photo: { ...r.photo, inPrint: r.photo.id === p.id }, others: r.others.map((x) => ({ ...x, inPrint: x.id === p.id })) });
  };

  const draftKey = photo ? `photo:${storytellerId}:${photo.id}` : undefined;
  async function onSend(take: Take, onProgress: (p: number) => void) {
    if (!photo || !block) return;
    stopSpeaking();
    setError(null);
    // повтор после потерянного ответа — тот же файл: второй рассказ не появится
    const { path } = await uploadOnce(take, draftKey, async () => ({ path: await uploadAudio({ token, storytellerId, kind: "story", take, t, onProgress }) }));
    const sent = await postJson<{ storyId: string }>("/api/stories", token, { storytellerId, path, block, photoId: photo.id, durationSec: take.durationSec || null });
    if (draftKey) await clearDraft(draftKey);
    setPending(null);
    setPhotos((all) => all.filter((x) => x.id !== photo.id));
    setStoryId(sent.storyId);
    setStep("done");
  }

  const back = fromInterview ? { href: `/record/${token}`, label: t("ps.back") } : { href: `/f/${token}`, label: t("rcp.back") };
  const alt = t("ps.alt");
  const rival = result?.others.length ? result : null;

  return (
    <div lang={locale} className={REC_V3.page} data-testid="photo-story" data-step={step} data-design="v3">
      <SiteHeaderV3 variant="family" tone="dark" locale={false} />
      <main className={REC_V3.main}>
        <Link href={back.href} className={REC_V3.back} data-testid="ps-back" onClick={(e) => (sending || !leaveTake()) && e.preventDefault()}>
          {back.label}
        </Link>
        {error && <FailNote text={error} className={REC_V3.error} />}

        {step === "home" && (
          <>
            <h1 className={REC_V3.h1}>{t("ps.title")}</h1>
            <p className={REC_V3.text}>{t("ps.lead")}</p>
            {photos.length > 0 && (
              <section aria-labelledby="ps-waiting" className="flex flex-col gap-4">
                <h2 id="ps-waiting" className={REC_V3.h2}>
                  {t("ps.waiting")}
                </h2>
                {photos.map((p) => (
                  <figure key={p.id} data-testid="ps-waiting" className={REC_V3.card}>
                    <Shot token={token} photo={p} alt={alt} vh={36} />
                    <button type="button" onClick={() => tell(p)} disabled={busy} data-testid="ps-tell" className={REC_V3.primary}>
                      {t("ps.tell")}
                    </button>
                    <button type="button" onClick={() => void remove(p)} disabled={busy} data-testid="ps-remove" className={REC_V3.quiet}>
                      {t("ph.remove")}
                    </button>
                  </figure>
                ))}
              </section>
            )}
            <PhotoPicker token={token} label={t(photos.length ? "ps.next" : "ps.add")} primary={photos.length === 0} onDone={added} />
          </>
        )}

        {step === "chapter" && photo && (
          <>
            <Shot token={token} photo={photo} alt={alt} vh={26} />
            <h1 ref={top} tabIndex={-1} className={`${REC_V3.h2} outline-none`}>
              {t("ps.chapterAsk")}
            </h1>
            <ul className={REC_V3.list} data-testid="ps-chapters">
              {blocks.map((b) => (
                <li key={b}>
                  <button
                    type="button"
                    data-testid={`ps-chapter-${b}`}
                    aria-pressed={b === block}
                    onClick={() => {
                      setBlock(b);
                      setStep("ask");
                    }}
                    className={`${REC_V3.row} w-full text-left ${b === block ? "font-semibold" : ""}`}
                  >
                    {name(b)}
                  </button>
                </li>
              ))}
            </ul>
            <button type="button" onClick={home} className={REC_V3.quiet}>
              {t("ps.otherPhoto")}
            </button>
          </>
        )}

        {step === "ask" && photo && (
          <>
            <Shot token={token} photo={photo} alt={alt} vh={26} />
            <section className="flex flex-col gap-3">
              <p className={REC_V3.blockTitle} data-testid="ps-block">
                {name(block)}
              </p>
              <h1 ref={top} tabIndex={-1} className={`${REC_V3.h2} outline-none`} data-testid="ps-question">
                {question}
              </h1>
              {voice && canSpeak() && (
                <button type="button" data-testid="ps-listen" onClick={() => speak(question)} disabled={recording} className={REC_V3.secondarySelf}>
                  {t("rcp.listenQ")}
                </button>
              )}
            </section>
            <Recorder v3 key={photo.id} onSend={onSend} sendLabel={t("record.sendStory")} draftKey={draftKey} onTakeChange={setPending} autoSend={autoSend} onAutoSend={setSending} />
            {/* во время записи и отправки не уйти: запись не пропадёт от случайного нажатия */}
            <div className="flex flex-wrap justify-center gap-x-4">
              {blocks.length > 1 && (
                <button type="button" data-testid="ps-chapter-other" disabled={recording || sending || pending !== null} onClick={() => setStep("chapter")} className={REC_V3.quiet}>
                  {t("ps.chapterOther")}
                </button>
              )}
              <button type="button" data-testid="ps-other" disabled={recording || sending} onClick={() => leaveTake() && home()} className={REC_V3.quiet}>
                {t("ps.otherPhoto")}
              </button>
            </div>
          </>
        )}

        {step === "done" && photo && (
          <section data-testid="ps-done" data-state={result?.state ?? (slow ? "slow" : "wait")} className="flex flex-col gap-5">
            <div aria-live="polite" className="flex flex-col gap-3">
              <h1 ref={top} tabIndex={-1} className={`${REC_V3.h1} outline-none`}>
                {t(result?.state === "none" ? "ps.none.title" : "ps.done.title")}
              </h1>
              <p className={REC_V3.text}>
                {!result
                  ? t(slow ? "ps.done.slow" : "rcp.listening")
                  : t(result.state === "none" ? "ps.none.text" : result.state === "caption" ? "ps.caption.text" : "ps.done.text", { chapter: name(block) })}
              </p>
            </div>
            {rival ? (
              <div className={REC_V3.card} data-testid="ps-choose">
                <h2 className={REC_V3.h2}>{t("ph.choose")}</h2>
                <p className={REC_V3.text}>{t("ph.chooseLead")}</p>
                {[rival.photo, ...rival.others].map((p) => (
                  <figure key={p.id} data-print={p.inPrint} data-testid="ps-choice" className="flex flex-col gap-3 not-first-of-type:border-t not-first-of-type:border-line-dark not-first-of-type:pt-5">
                    <Shot token={token} photo={p} alt={p.caption ?? alt} vh={30} />
                    {p.caption && <figcaption className="text-center font-display text-xl text-paper italic wrap-anywhere">{p.caption}</figcaption>}
                    {p.inPrint ? (
                      <p className="text-center text-lg font-semibold text-copper-light">{t("ph.inPrint")}</p>
                    ) : (
                      <button type="button" disabled={busy} onClick={() => void print(p)} data-testid="ps-print" className={REC_V3.secondary}>
                        {t("ph.print")}
                      </button>
                    )}
                  </figure>
                ))}
              </div>
            ) : (
              <figure className="flex flex-col gap-3">
                <Shot token={token} photo={photo} alt={alt} vh={36} />
                {result?.photo.caption && (
                  <figcaption data-testid="ps-caption" className="text-center font-display text-2xl text-paper italic wrap-anywhere">
                    {result.photo.caption}
                  </figcaption>
                )}
              </figure>
            )}
            {(result?.state === "caption" || result?.state === "none") && (
              <button type="button" onClick={() => tell(result.photo)} data-testid="ps-more" className={REC_V3.secondary}>
                {t(result.state === "caption" ? "ps.more" : "ps.again")}
              </button>
            )}
            <Link href={fromInterview ? `/record/${token}` : `/f/${token}`} data-testid="ps-finish" className={REC_V3.primary}>
              {t(fromInterview ? "ps.toQuestions" : "nav.toBook")}
            </Link>
            <button
              type="button"
              data-testid="ps-next"
              onClick={() => {
                if (result?.state === "none") setPhotos((all) => [...all.filter((x) => x.id !== result.photo.id), result.photo]);
                home();
              }}
              className={REC_V3.quiet}
            >
              {t("ps.next")}
            </button>
          </section>
        )}
      </main>
    </div>
  );
}
