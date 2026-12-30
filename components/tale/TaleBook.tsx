"use client";
// Страница-книжка сказки (I8): листание свайпом (scroll-snap), крупный текст, картинки догружаются параллельно.
// Два продукта (TALES §3): kind little — «История семьи для самых маленьких» (без флага — сказка 1.0, как была),
// kind tale2 — «Сказка 2.0»: порог открытия («Сказка откроется, когда…» и прогресс), 10 страниц, своя обложка, мораль.
// С флагом продукта (#475): картинка — портрет на всю страницу, текст — на бумажной плашке внизу, сказочный шрифт языка.
// #532: у каждого продукта своя страница; «История» — подарок (до книги целиком — сколько осталось), «Сказка 2.0» — покупка
// (после порога; пока книга не записана целиком — совет подождать) и только потом сказка; одна перегенерация со счётчиком.
import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";
import { ProgressFill } from "@/components/ui/motion/ProgressFill";
import { scrollMotion } from "@/components/ui/motion/scroll";
import { useT } from "@/lib/i18n/client";
import { formatKzt } from "@/lib/payments/plans";
import { TALE_COVER_PAGE, TALE_MIN_STORIES, thresholdVars, type TaleKind, type TaleLang, type TalePageView, type TaleText, type TaleView } from "@/lib/tale/types";
import { taleLook } from "./tale-look";
import { dedication, GiftLocked, TaleFontFaces, taleFontFamily, TaleFor, TaleLangs, TaleLocked, Tale2Advice, TaleRewrite } from "./TaleBase";

type Props = {
  token: string;
  initial: TaleView;
  /** D1 (флаг book_nav): «Сказка» покупается только в допах — вместо «Оформить» ссылка «Оформить в допах →» сюда */
  buyHref?: string;
  /** Ф2 (флаг payments_v2): покупка — на экране «Тариф и покупки»: «Оформить сказку →» вместо «Оформить в допах →» */
  shop?: boolean;
  /** #1227 (флаг design_v3): вид v3 — те же действия и порядок */
  v3?: boolean;
  /** #1965: читатель (роль «только читать») — листает и скачивает PDF: страница сама ничего не рисует и не пишет, кнопок правки нет */
  readOnly?: boolean;
};

class CallError extends Error {
  constructor(
    message: string,
    /** сервер не ответил по делу: сеть, 5xx без JSON (функция упала по лимиту времени) */
    readonly lost: boolean,
  ) {
    super(message);
  }
}

type CallMsgs = { net: string; timeout: string };

async function callRaw<T>(token: string, body: Record<string, unknown>, msgs: CallMsgs): Promise<T> {
  let res: Response;
  try {
    res = await fetch("/api/extras/tale", {
      method: "POST",
      headers: { "content-type": "application/json", "x-family-token": token },
      body: JSON.stringify(body),
    });
  } catch {
    throw new CallError(msgs.net, true);
  }
  const data = (await res.json().catch(() => null)) as (T & { message?: string }) | null;
  if (!res.ok || !data) {
    if (data?.message) throw new CallError(data.message, false);
    throw new CallError(msgs.timeout, true);
  }
  return data;
}

type Illustrated = { page: number; image: string; fallback: boolean; notice: string | null };

/** Сколько картинок рисуем одновременно: у «Сказки 2.0» их 11 — не шлём художнику все разом */
const DRAW_PARALLEL = 4;
/** #614: шагов задания «Сказки 2.0» — три (сюжет, повтор сюжета, текст); с запасом на повтор зависшего шага */
const TALE2_STEPS_MAX = 6;
const BRAND: Record<TaleLang, string> = { ru: "Сказка · 동화", ko: "동화", kk: "Ертегі", en: "Fairy tale", uk: "Казка", tr: "Masal" }; // i18n-ok: текст сказки на её языке
const MORAL: Record<TaleLang, string> = { ru: "Чему учит эта сказка", kk: "Бұл ертегі неге үйретеді", ko: "이 이야기가 들려주는 것", en: "What this tale teaches", uk: "Чого вчить ця казка", tr: "Bu masal ne öğretiyor" }; // i18n-ok: текст сказки на её языке
const THE_END: Record<TaleLang, string> = { ru: "Конец", kk: "Соңы", ko: "끝", en: "The End", uk: "Кінець", tr: "Son" }; // i18n-ok: текст сказки на её языке

export function TaleBook({ token, initial, buyHref, shop = false, v3 = false, readOnly = false }: Props) {
  const s = taleLook(v3);
  const { t: tt } = useT();
  const msgs = useRef<CallMsgs>({ net: "", timeout: "" });
  msgs.current = { net: tt("tale.book.err.net"), timeout: tt("tale.err.timeout") };
  const call = useCallback(<T,>(tk: string, body: Record<string, unknown>) => callRaw<T>(tk, body, msgs.current), []);
  const kind: TaleKind = initial.kind ?? "little";
  const [tale, setTale] = useState<TaleView>(initial);
  const [childName, setChildName] = useState(initial.childName ?? "");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  /** страницы, которые рисуются сейчас */
  const [drawing, setDrawing] = useState<Set<number>>(new Set());
  const [startedAt, setStartedAt] = useState<number | null>(null);
  const [now, setNow] = useState(() => Date.now());
  const [current, setCurrent] = useState(0);
  const scroller = useRef<HTMLDivElement>(null);
  const requested = useRef<Set<number>>(new Set());
  const writingAt = useRef<HTMLDivElement>(null);
  /** #1999: до какого времени не принимаем нажатия — страницы сказки убираются, и под палец встаёт чужая ссылка */
  const deafUntil = useRef(0);
  /** #614: сколько раз страница сама продолжала задание «Сказки 2.0» (страницу открыли, а шаг ждёт) — не бесконечно */
  const resumed = useRef(0);
  // #466 (little_story / tales_v2): внуки из древа, финал, язык сказки
  const [excluded, setExcluded] = useState<Set<string>>(() => new Set(initial.base?.grandchildren.filter((g) => !g.checked).map((g) => g.id) ?? []));
  const [finale, setFinale] = useState(initial.base?.finale ?? true);
  // Л9b (#1431): язык по умолчанию — язык оригинала сказки (первый в base.langs): ru, у книги без русского — основной язык книги
  const [lang, setLang] = useState<TaleLang>(initial.base?.langs[0] ?? "ru");
  const [translating, setTranslating] = useState<TaleLang | null>(null);
  const [langError, setLangError] = useState<string | null>(null);
  const base = tale.base;
  const toggle = (id: string) =>
    setExcluded((s) => {
      const n = new Set(s);
      if (n.has(id)) n.delete(id);
      else n.add(id);
      return n;
    });
  const origin: TaleLang = base?.langs[0] ?? "ru";
  const shown: TaleText | null = lang !== origin ? (base?.texts[lang] ?? null) : null;

  async function pickLang(l: TaleLang) {
    setLangError(null);
    if (l === origin || base?.texts[l]) return setLang(l);
    setTranslating(l);
    try {
      const t = await call<TaleText>(token, { action: "translate", kind, lang: l });
      setTale((v) => (v.base ? { ...v, base: { ...v.base, texts: { ...v.base.texts, [l]: t } } } : v));
      setLang(l);
    } catch (e) {
      setLangError(e instanceof Error ? e.message : tt("tale.err.translate"));
    } finally {
      setTranslating(null);
    }
  }

  const setPage = (i: number, patch: Partial<TalePageView>) =>
    setTale((t) => {
      // обложка «Сказки 2.0» — своя картинка, в счёт страниц не входит
      if (i === TALE_COVER_PAGE) return t.cover ? { ...t, cover: { ...t.cover, ...patch } } : t;
      const pages = t.pages.map((p, j) => (j === i ? { ...p, ...patch } : p));
      return { ...t, pages, illustrated: pages.filter((p) => p.image).length };
    });

  const draw = useCallback(
    async (i: number, regenerate = false) => {
      setDrawing((s) => new Set(s).add(i));
      setPage(i, { imageError: null });
      try {
        let r: Illustrated;
        try {
          r = await call<Illustrated>(token, { action: "illustrate", kind, page: i, regenerate });
        } catch (e) {
          // Не дождались ответа (лимит времени функции) — сразу картинка из набора, без пустого места.
          if (!(e instanceof CallError) || !e.lost) throw e;
          r = await call<Illustrated>(token, { action: "illustrate", kind, page: i, fallback: true });
        }
        setPage(i, { image: r.image, fallback: r.fallback, imageError: r.notice });
      } catch (e) {
        setPage(i, { imageError: e instanceof Error ? e.message : tt("tale.err.image") });
      } finally {
        setDrawing((s) => {
          const n = new Set(s);
          n.delete(i);
          return n;
        });
      }
    },
    [token, kind, call, tt],
  );

  // Готовый текст → все недостающие картинки параллельно (по запросу на страницу; не больше DRAW_PARALLEL сразу —
  // следующая начинается, когда одна дорисована: эффект срабатывает на каждое изменение сказки).
  useEffect(() => {
    if (tale.status !== "ready" || readOnly) return;
    const wanted = [...(tale.cover && !tale.cover.image ? [TALE_COVER_PAGE] : []), ...tale.pages.map((p, i) => (!p.image ? i : -1)).filter((i) => i >= 0)];
    const missing = wanted.filter((i) => !requested.current.has(i)).slice(0, Math.max(0, DRAW_PARALLEL - drawing.size));
    if (missing.length === 0) return;
    setStartedAt((s) => s ?? Date.now());
    for (const i of missing) {
      requested.current.add(i);
      void draw(i);
    }
  }, [tale, draw, drawing, readOnly]);

  // Кто-то другой пишет сказку (второе устройство) — подтягиваем статус.
  useEffect(() => {
    if (tale.status !== "writing" || busy) return;
    const id = setInterval(async () => {
      const res = await fetch(`/api/extras/tale?token=${encodeURIComponent(token)}&kind=${kind}`, { cache: "no-store" }).catch(() => null);
      if (res?.ok) setTale((await res.json()) as TaleView);
    }, 3000);
    return () => clearInterval(id);
  }, [tale.status, busy, token, kind]);

  // #614: страницу открыли, а задание «Сказки 2.0» ждёт следующего шага (закрыли вкладку между шагами) — продолжаем сами
  useEffect(() => {
    if (readOnly || tale.status !== "writing" || !tale.resume || busy || resumed.current >= TALE2_STEPS_MAX) return;
    resumed.current += 1;
    void write(false, true);
    // eslint-disable-next-line react-hooks/exhaustive-deps -- write читает свежие token / kind; запуск — только по смене статуса задания
  }, [tale.status, tale.resume, busy, readOnly]);

  const working = busy || drawing.size > 0;
  useEffect(() => {
    if (!working) return;
    const id = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(id);
  }, [working]);

  // #1999: второе быстрое нажатие «Да, написать заново» не уводит со страницы
  useEffect(() => {
    const swallow = (e: MouseEvent) => {
      if (Date.now() >= deafUntil.current) return;
      e.preventDefault();
      e.stopPropagation();
    };
    document.addEventListener("click", swallow, true);
    return () => document.removeEventListener("click", swallow, true);
  }, []);
  const status = tale.status;
  useEffect(() => {
    if (status === "writing" && Date.now() < deafUntil.current) writingAt.current?.scrollIntoView({ block: "center" });
  }, [status]);

  /**
   * Написать сказку. #614: «Сказка 2.0» пишется по шагам задания (сюжет → текст), каждый шаг — свой запрос: пока сервер
   * отвечает «пишется, следующий шаг ждёт» (resume), шлём запрос ещё раз — он сам продолжит с нужного шага.
   * resume — продолжаем начатое (страницу открыли посреди задания): экран уже «пишется», настройки не шлём.
   */
  async function write(again = false, resume = false) {
    if (again) deafUntil.current = Date.now() + 700;
    setBusy(true);
    setError(null);
    setStartedAt(Date.now());
    requested.current = new Set();
    if (!resume) setTale((t) => ({ ...t, status: "writing", pages: [], illustrated: 0, ...(kind === "tale2" ? { stage: "plot" as const } : {}) }));
    try {
      const extra = base ? { excluded: [...excluded], finale } : {};
      let view = await call<TaleView>(token, resume ? { action: "write", kind } : { action: "write", kind, childName, again, ...extra });
      for (let step = 0; step < TALE2_STEPS_MAX && view.status === "writing" && view.resume; step++) {
        setTale(view);
        view = await call<TaleView>(token, { action: "write", kind });
      }
      setTale(view);
      setLang(view.base?.langs[0] ?? "ru");
      setCurrent(0);
      scroller.current?.scrollTo({ left: 0 });
    } catch (e) {
      setError(e instanceof Error ? e.message : tt("tale.err.write"));
      // Сервер вернул прежнюю сказку (если была) или отметил «не получилось» — показываем как есть.
      const res = await fetch(`/api/extras/tale?token=${encodeURIComponent(token)}&kind=${kind}`, { cache: "no-store" }).catch(() => null);
      const view = res?.ok ? ((await res.json().catch(() => null)) as TaleView | null) : null;
      setTale((t) => view ?? { ...t, status: "failed" });
    } finally {
      setBusy(false);
    }
  }

  /** #532: «Сказка 2.0» — демо-покупка, затем сразу пишем сказку (до покупки сервер ИИ не зовёт) */
  async function buyAndWrite() {
    setBusy(true);
    setError(null);
    try {
      const { redirectUrl, ...view } = await call<TaleView & { redirectUrl?: string | null }>(token, { action: "buy", kind });
      if (redirectUrl) {
        window.location.assign(redirectUrl); // #1900: страница банка; сказку открывает подтверждённая оплата
        return;
      }
      setTale(view);
    } catch (e) {
      setError(e instanceof Error ? e.message : tt("tale.book.err.buy"));
      setBusy(false);
      return;
    }
    await write(false);
  }

  function go(i: number) {
    const el = scroller.current;
    if (!el) return;
    el.scrollTo({ left: i * el.clientWidth, behavior: scrollMotion() });
  }

  const elapsed = startedAt ? Math.max(0, Math.round((now - startedAt) / 1000)) : 0;
  const notEnough = tale.storiesReady < TALE_MIN_STORIES;
  const tale2 = kind === "tale2";
  /** «Сказка 2.0»: порог не набран — «Сказка откроется, когда…» и прогресс */
  const locked = tale2 && tale.threshold && !tale.threshold.open ? tale.threshold : null;
  const pictures = tale.pages.length + (tale.cover ? 1 : 0);
  const drawn = tale.illustrated + (tale.cover?.image ? 1 : 0);
  /** Сказочный шрифт языка — только с флагом продукта (у сказки 1.0 шрифт страницы прежний) */
  const fairy = base?.fonts[0] ? { fontFamily: taleFontFamily(base.fonts[0], lang) } : undefined;
  /** #532: доступ к продукту (только с флагом): подарок не открыт / сказка не куплена */
  const access = tale.access;
  const giftLocked = !tale2 && access && !access.open ? access : null;
  const toBuy = tale2 && access && !access.open ? access : null;

  // ---------- ещё нет сказки / пишется / не вышло ----------
  if (tale.status !== "ready") {
    const writing = tale.status === "writing";
    return (
      <section className={s.state}>
        {access ? null : tale2 ? (
          <p className="text-ink-soft">
            {tt("tale.intro.tale2", { who: tale.storytellerName ? ` — ${tale.storytellerName}` : "" })}
          </p>
        ) : (
          <p className="text-ink-soft">
            {tt("tale.intro.little", { who: tale.storytellerName ? ` — ${tale.storytellerName}` : "" })}
          </p>
        )}
        {writing ? (
          <div ref={writingAt} className="flex scroll-mt-24 flex-col gap-2" aria-live="polite">
            <p className={s.writingTitle}>{tale.stage === "plot" ? tt("tale.writing.plot") : tt("tale.writing.text")}</p>
            <p className={s.muted}>
              {tale.stage === "plot" ? tt("tale.writing.plotSub") : tt("tale.writing.textSub")}
              {elapsed ? tt("tale.sec", { n: elapsed }) : ""}
              {tt("tale.writing.then")}
            </p>
            <div className="h-2 overflow-hidden rounded-button bg-line">
              <div className={s.writingBar} />
            </div>
          </div>
        ) : locked && !readOnly ? (
          <TaleLocked token={token} threshold={locked} complete={access?.book.complete ?? false} v3={v3} />
        ) : giftLocked ? (
          <GiftLocked book={giftLocked.book} v3={v3} />
        ) : readOnly ? (
          <p className="text-elder" data-testid="tale-reader-none">
            {tt("tale.reader.none")}
          </p>
        ) : toBuy?.paid && tale.threshold ? (
          <p data-testid="tale-paid-later" className="text-elder">
            {tt("tale.extras.paidLater")} {tt("api.tale.threshold", thresholdVars(tale.threshold))}
          </p>
        ) : toBuy && buyHref ? (
          <>
            {!toBuy.book.complete ? <Tale2Advice token={token} leftText={toBuy.book.leftText} v3={v3} /> : null}
            <Link href={buyHref} className={s.buyLink}>
              {shop ? tt("tale.buy.shop") : tt("tale.buy.extras")}
            </Link>
            <p className={s.note}>
              {tt("tale.buy.note", { what: shop ? tt("tale.buy.whatShop", { shop: tt("plan.title") }) : tt("tale.buy.whatExtras"), price: formatKzt(toBuy.priceKzt ?? 0) })}
            </p>
          </>
        ) : toBuy ? (
          <>
            {!toBuy.book.complete ? <Tale2Advice token={token} leftText={toBuy.book.leftText} v3={v3} /> : null}
            {base ? <TaleFor base={base} excluded={excluded} onToggle={toggle} finale={finale} onFinale={setFinale} disabled={busy} v3={v3} /> : null}
            <button type="button" onClick={() => void buyAndWrite()} disabled={busy} className={s.primary}>
              {busy ? tt("tale.buy.busy") : tt("tale.buy.do", { price: formatKzt(toBuy.priceKzt ?? 0) })}
            </button>
            <p className={s.note}>{tt("tale.buy.after")}</p>
          </>
        ) : notEnough ? (
          <>
            <p className="text-elder">
              {tt("tale.notEnough", { min: TALE_MIN_STORIES, have: tale.storiesReady })}
            </p>
            <Link href={`/f/${token}`} className={s.primary}>
              {tt("tale.recordMore")}
            </Link>
          </>
        ) : (
          <>
            {base ? <TaleFor base={base} excluded={excluded} onToggle={toggle} finale={finale} onFinale={setFinale} disabled={busy} v3={v3} /> : null}
            {base?.grandchildren.length ? null : (
            <label className="flex flex-col gap-2">
              <span className="text-ink-soft">{tt("tale.forWhom")}</span>
              <input
                value={childName}
                onChange={(e) => setChildName(e.target.value)}
                maxLength={40}
                placeholder={tt("tale.namePh")}
                className={s.input}
              />
            </label>
            )}
            <button type="button" onClick={() => void write(tale.status === "failed" || Boolean(error))} disabled={busy} className={s.primary}>
              {tale.status === "failed" || error ? tt("tale.retry") : tt("tale.write")}
            </button>
          </>
        )}
        {(error ?? tale.error) && !writing && !readOnly ? <p role="alert" className="text-danger">{error ?? tale.error}</p> : null}
      </section>
    );
  }

  // ---------- книжка ----------
  const moral = shown?.moral ?? tale.moral ?? null;
  const total = tale.pages.length + 1 + (moral ? 1 : 0); // обложка + страницы (+ мораль «Сказки 2.0»)
  const portrait = Boolean(tale.portrait);
  // Р4а, И4 (флаг family_names или tale_names): готовая сказка называет тех, кому её написали; без флага — отмеченных в древе сейчас, как раньше
  const checked = tale.dedication ?? base?.grandchildren.filter((g) => g.checked) ?? [];
  /** Обложка: своя картинка («Сказка 2.0») или картинка первой страницы («для самых маленьких») */
  const coverImage = portrait ? (tale.cover ? tale.cover.image : (tale.pages[0]?.image ?? null)) : null;
  // #532: у двух новых продуктов отдельного «Перерисовать» нет — только своя картинка вместо картинки из набора
  // (художник был занят) или картинка, которой нет; новые картинки целиком — «Написать заново»
  const redraw = (i: number, p: TalePageView) =>
    readOnly || (access && p.image && !p.fallback) ? null : (
      <button type="button" onClick={() => void draw(i, true)} disabled={drawing.has(i)} className={s.pageButton}>
        {drawing.has(i) ? tt("tale.btn.drawing") : p.fallback ? tt("tale.btn.drawOwn") : p.image ? tt("tale.btn.redraw") : tt("tale.btn.draw")}
      </button>
    );
  /** Перегенерации не осталось (null — без ограничения: демо-семья сцены; нет access — сказка 1.0) */
  const final = access?.rewritesLeft === 0;
  return (
    <section className="flex flex-col gap-4">
      {base?.fonts[0] ? <TaleFontFaces set={base.fonts[0]} /> : null}
      {drawn < pictures && readOnly ? (
        <p className={s.drawing} data-testid="tale-reader-drawing">
          {tt("tale.reader.drawing")}
        </p>
      ) : drawn < pictures ? (
        <div className={s.drawing} aria-live="polite">
          <p className="text-ink-soft">
            {tt("tale.drawing", { drawn, all: pictures })}
            {working && elapsed ? tt("tale.sec", { n: elapsed }) : ""}
          </p>
          <div className="h-2 overflow-hidden rounded-button bg-line">
            <ProgressFill value={drawn / Math.max(pictures, 1)} className="rounded-button bg-jade" />
          </div>
        </div>
      ) : null}

      <div
        ref={scroller}
        onScroll={(e) => {
          const el = e.currentTarget;
          setCurrent(Math.round(el.scrollLeft / Math.max(el.clientWidth, 1)));
        }}
        className={s.book}
      >
        {portrait ? (
          // #475: обложка — иллюстрация на всю страницу + название сказочным шрифтом
          <article className="flex w-full shrink-0 snap-center flex-col gap-3 p-3">
            <div className="relative aspect-[2/3] w-full overflow-hidden rounded-card bg-paper-deep">
              {coverImage ? (
                // eslint-disable-next-line @next/next/no-img-element -- подписанные ссылки Storage и data:-заглушки
                <img src={coverImage} alt={tt("tale.coverAlt")} className="absolute inset-0 h-full w-full object-cover" />
              ) : null}
              <div className="absolute inset-x-3 top-3 flex flex-col items-center gap-2 rounded-card bg-paper/90 px-4 py-4 text-center">
                <p className="text-sm tracking-widest text-muted uppercase">{BRAND[lang]}</p>
                <h2 className="text-3xl leading-tight text-ink" lang={lang} style={fairy}>
                  {shown?.title ?? tale.title}
                </h2>
              </div>
              <div className="absolute inset-x-3 bottom-3 flex flex-col items-center gap-1 rounded-card bg-paper/90 px-4 py-3 text-center">
                {checked.length || tale.childName ? (
                  <p className="text-elder text-seal" lang={lang} style={fairy}>
                    {dedication(checked.length ? checked : [{ name: tale.childName! }], lang)}
                  </p>
                ) : null}
                <p className="text-muted">{tt("tale.swipe")}</p>
              </div>
            </div>
            {tale.cover ? (
              <div className="flex items-center justify-between gap-3">
                <span className="text-sm text-muted">{tale.cover.imageError ?? tt("tale.cover")}</span>
                {redraw(TALE_COVER_PAGE, tale.cover)}
              </div>
            ) : null}
          </article>
        ) : (
          <article className="flex w-full shrink-0 snap-center flex-col items-center justify-center gap-4 px-6 py-12 text-center">
            <p className="text-sm tracking-widest text-muted uppercase">{tt("tale.kicker.book")}</p>
            <h2 className={s.bookTitle} lang={lang}>
              {shown?.title ?? tale.title}
            </h2>
            {tale.storytellerName ? <p className="text-elder text-ink-soft">{tt("tale.byStories", { name: tale.storytellerName })}</p> : null}
            {checked.length ? (
              <p className="text-elder text-seal">
                {`${tt(checked.length > 1 ? "tale.dedic.many" : "tale.dedic.one")}: ${checked.map((g) => g.name).join(", ")}`}
              </p>
            ) : tale.childName ? (
              <p className="text-elder text-seal">{tt("tale.forChild", { name: tale.childName })}</p>
            ) : null}
            <p className="text-muted">{tt("tale.swipe")}</p>
          </article>
        )}

        {tale.pages.map((p, i) =>
          portrait ? (
            // #475: картинка на всю страницу, текст — на бумажной плашке внизу (героев не перекрывает)
            <article key={i} className="flex w-full shrink-0 snap-center flex-col gap-3 p-3">
              <div className="relative aspect-[2/3] w-full overflow-hidden rounded-card bg-paper-deep">
                {p.image ? (
                  // eslint-disable-next-line @next/next/no-img-element -- подписанные ссылки Storage и data:-заглушки
                  <img src={p.image} alt={tt("tale.pageImgAlt", { n: i + 1 })} className="absolute inset-0 h-full w-full object-cover" />
                ) : (
                  <div className="absolute inset-x-0 top-0 flex h-1/2 flex-col items-center justify-center gap-2 p-6 text-center text-muted">
                    {p.imageError ? <span className="text-danger">{p.imageError}</span> : readOnly ? <span>{tt("tale.reader.drawing")}</span> : <span className="motion-safe:animate-pulse">{tt("tale.drawingOne")}</span>}
                  </div>
                )}
                <p className={`absolute inset-x-3 bottom-3 rounded-card bg-paper/90 px-4 py-3 leading-snug text-ink ${tale2 ? "text-base" : "text-lg"}`} lang={lang} style={fairy}>
                  {shown?.pages[i] ?? p.text}
                </p>
              </div>
              {p.image && p.imageError ? <p className="text-sm text-muted">{p.imageError}</p> : null}
              <div className="flex items-center justify-between gap-3">
                <span className="text-muted">
                  {i + 1} / {tale.pages.length}
                </span>
                {redraw(i, p)}
              </div>
            </article>
          ) : (
            <article key={i} className="flex w-full shrink-0 snap-center flex-col gap-4 p-4">
              <div className="relative aspect-square w-full overflow-hidden rounded-card bg-paper-deep">
                {p.image ? (
                  // eslint-disable-next-line @next/next/no-img-element -- подписанные ссылки Storage и data:-заглушки
                  <img src={p.image} alt={tt("tale.pageImgAlt", { n: i + 1 })} className="h-full w-full object-cover" />
                ) : (
                  <div className="flex h-full w-full flex-col items-center justify-center gap-2 p-6 text-center text-muted">
                    {p.imageError ? <span className="text-danger">{p.imageError}</span> : readOnly ? <span>{tt("tale.reader.drawing")}</span> : <span className="motion-safe:animate-pulse">{tt("tale.drawingOne")}</span>}
                  </div>
                )}
              </div>
              {p.image && p.imageError ? <p className="text-sm text-muted">{p.imageError}</p> : null}
              <p className="font-serif text-2xl leading-relaxed text-ink" lang={lang}>
                {shown?.pages[i] ?? p.text}
              </p>
              <div className="flex items-center justify-between gap-3">
                <span className="text-muted">
                  {i + 1} / {tale.pages.length}
                </span>
                {redraw(i, p)}
              </div>
            </article>
          ),
        )}

        {moral ? (
          <article className="flex w-full shrink-0 snap-center flex-col items-center justify-center gap-4 px-6 py-12 text-center">
            <p className="text-sm tracking-widest text-muted uppercase">{MORAL[lang]}</p>
            <p className="text-2xl leading-relaxed text-ink" lang={lang} style={fairy}>
              {moral}
            </p>
            <p className="text-2xl text-seal" lang={lang} style={fairy}>
              {THE_END[lang]}
            </p>
          </article>
        ) : null}
      </div>

      <div className="flex items-center justify-between gap-3">
        <button type="button" onClick={() => go(current - 1)} disabled={current <= 0} className={s.pageButton} aria-label={tt("tale.page.prev")}>
          ←
        </button>
        <div className="flex gap-2" aria-hidden>
          {Array.from({ length: total }, (_, i) => (
            <span key={i} className={s.dot(i === current)} />
          ))}
        </div>
        <button type="button" onClick={() => go(current + 1)} disabled={current >= total - 1} className={s.pageButton} aria-label={tt("tale.page.next")}>
          →
        </button>
      </div>

      {error ? (
        <div role="alert" className={s.alert}>
          <p className="text-danger">{error}</p>
          {final ? null : (
            <button type="button" onClick={() => void write(true)} disabled={working} className={s.primary}>
              {tt("tale.retry")}
            </button>
          )}
        </div>
      ) : null}
      {base ? (
        <>
          {/* #1965: читателю — только языки, на которых сказка уже есть: новый перевод запускает семья */}
          <TaleLangs token={token} kind={kind} base={readOnly ? { ...base, langs: base.langs.filter((l) => l === origin || base.texts[l]) } : base} lang={lang} onPick={(l) => void pickLang(l)} busy={translating} v3={v3} />
          {langError ? (
            <p role="alert" className="text-danger">
              {langError}
            </p>
          ) : null}
          {final || readOnly ? null : (
            <div className={s.frame}>
              <TaleFor base={base} excluded={excluded} onToggle={toggle} finale={finale} onFinale={setFinale} disabled={working} v3={v3} />
              <p className={s.note}>{tt("tale.changedNote")}</p>
            </div>
          )}
        </>
      ) : null}
      {/* чат U (флаг name_spelling): в древе добавили / убрали внука — та же единственная перегенерация ниже */}
      {tale.grandchildrenChanged && !final && !readOnly ? (
        <p className={s.changed} data-testid="grandchildren-changed">
          {tt("tale.grandchildrenChanged")}
        </p>
      ) : null}
      {readOnly ? null : access && access.rewritesLeft !== null ? (
        <TaleRewrite left={access.rewritesLeft} disabled={working} onRewrite={() => void write(true)} v3={v3} />
      ) : (
        <button type="button" onClick={() => void write(true)} disabled={working} className={s.pageButton}>
          {tt("tale.rewriteAll")}
        </button>
      )}
    </section>
  );
}
