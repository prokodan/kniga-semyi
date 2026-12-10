"use client";
// Страница-книжка сказки (I8): листание свайпом (scroll-snap), крупный текст, картинки догружаются параллельно.
// Два продукта (TALES §3): kind little — «История семьи для самых маленьких» (без флага — сказка 1.0, как была),
// kind tale2 — «Сказка 2.0»: порог открытия («Сказка откроется, когда…» и прогресс), 10 страниц, своя обложка, мораль.
// С флагом продукта (#475): картинка — портрет на всю страницу, текст — на бумажной плашке внизу, сказочный шрифт языка.
// #532: у каждого продукта своя страница; «История» — подарок (до книги целиком — сколько осталось), «Сказка 2.0» — покупка
// (после порога; пока книга не записана целиком — совет подождать) и только потом сказка; одна перегенерация со счётчиком.
import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";
import { formatKzt } from "@/lib/payments/plans";
import { TALE_COVER_PAGE, TALE_MIN_STORIES, type TaleKind, type TaleLang, type TalePageView, type TaleText, type TaleView } from "@/lib/tale/types";
import { dedication, GiftLocked, TaleFontFaces, taleFontFamily, TaleFor, TaleLangs, TaleLocked, Tale2Advice, TaleRewrite } from "./TaleBase";

type Props = {
  token: string;
  initial: TaleView;
  /** D1 (флаг book_nav): «Сказка» покупается только в допах — вместо «Оформить» ссылка «Оформить в допах →» сюда */
  buyHref?: string;
  /** Ф2 (флаг payments_v2): покупка — на экране «Тариф и покупки»: «Оформить сказку →» вместо «Оформить в допах →» */
  shop?: boolean;
};

const btn = "button flex items-center justify-center rounded-button px-6 py-4 text-elder font-semibold";
const primary = `${btn} bg-seal text-paper active:bg-seal-dark disabled:opacity-60`;
const secondary = "button flex items-center justify-center rounded-button border border-line px-5 py-3 text-ink disabled:opacity-60";

class CallError extends Error {
  constructor(
    message: string,
    /** сервер не ответил по делу: сеть, 5xx без JSON (функция упала по лимиту времени) */
    readonly lost: boolean,
  ) {
    super(message);
  }
}

async function call<T>(token: string, body: Record<string, unknown>): Promise<T> {
  let res: Response;
  try {
    res = await fetch("/api/extras/tale", {
      method: "POST",
      headers: { "content-type": "application/json", "x-family-token": token },
      body: JSON.stringify(body),
    });
  } catch {
    throw new CallError("Нет связи с сервером — проверьте интернет и нажмите «Попробовать ещё раз».", true);
  }
  const data = (await res.json().catch(() => null)) as (T & { message?: string }) | null;
  if (!res.ok || !data) {
    if (data?.message) throw new CallError(data.message, false);
    throw new CallError("Сервер не успел ответить — нажмите «Попробовать ещё раз».", true);
  }
  return data;
}

type Illustrated = { page: number; image: string; fallback: boolean; notice: string | null };

/** Сколько картинок рисуем одновременно: у «Сказки 2.0» их 11 — не шлём художнику все разом */
const DRAW_PARALLEL = 4;
/** #614: шагов задания «Сказки 2.0» — три (сюжет, повтор сюжета, текст); с запасом на повтор зависшего шага */
const TALE2_STEPS_MAX = 6;
const BRAND: Record<TaleLang, string> = { ru: "Сказка · 동화", ko: "동화", kk: "Ертегі" };
const MORAL: Record<TaleLang, string> = { ru: "Чему учит эта сказка", kk: "Бұл ертегі неге үйретеді", ko: "이 이야기가 들려주는 것" };
const THE_END: Record<TaleLang, string> = { ru: "Конец", kk: "Соңы", ko: "끝" };

export function TaleBook({ token, initial, buyHref, shop = false }: Props) {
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
  /** #614: сколько раз страница сама продолжала задание «Сказки 2.0» (страницу открыли, а шаг ждёт) — не бесконечно */
  const resumed = useRef(0);
  // #466 (little_story / tales_v2): внуки из древа, финал, язык сказки
  const [excluded, setExcluded] = useState<Set<string>>(() => new Set(initial.base?.grandchildren.filter((g) => !g.checked).map((g) => g.id) ?? []));
  const [finale, setFinale] = useState(initial.base?.finale ?? true);
  const [lang, setLang] = useState<TaleLang>("ru");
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
  const shown: TaleText | null = lang !== "ru" ? (base?.texts[lang] ?? null) : null;

  async function pickLang(l: TaleLang) {
    setLangError(null);
    if (l === "ru" || base?.texts[l]) return setLang(l);
    setTranslating(l);
    try {
      const t = await call<TaleText>(token, { action: "translate", kind, lang: l });
      setTale((v) => (v.base ? { ...v, base: { ...v.base, texts: { ...v.base.texts, [l]: t } } } : v));
      setLang(l);
    } catch (e) {
      setLangError(e instanceof Error ? e.message : "Перевод не получился");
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
        setPage(i, { imageError: e instanceof Error ? e.message : "Картинка не получилась" });
      } finally {
        setDrawing((s) => {
          const n = new Set(s);
          n.delete(i);
          return n;
        });
      }
    },
    [token, kind],
  );

  // Готовый текст → все недостающие картинки параллельно (по запросу на страницу; не больше DRAW_PARALLEL сразу —
  // следующая начинается, когда одна дорисована: эффект срабатывает на каждое изменение сказки).
  useEffect(() => {
    if (tale.status !== "ready") return;
    const wanted = [...(tale.cover && !tale.cover.image ? [TALE_COVER_PAGE] : []), ...tale.pages.map((p, i) => (!p.image ? i : -1)).filter((i) => i >= 0)];
    const missing = wanted.filter((i) => !requested.current.has(i)).slice(0, Math.max(0, DRAW_PARALLEL - drawing.size));
    if (missing.length === 0) return;
    setStartedAt((s) => s ?? Date.now());
    for (const i of missing) {
      requested.current.add(i);
      void draw(i);
    }
  }, [tale, draw, drawing]);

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
    if (tale.status !== "writing" || !tale.resume || busy || resumed.current >= TALE2_STEPS_MAX) return;
    resumed.current += 1;
    void write(false, true);
    // eslint-disable-next-line react-hooks/exhaustive-deps -- write читает свежие token / kind; запуск — только по смене статуса задания
  }, [tale.status, tale.resume, busy]);

  const working = busy || drawing.size > 0;
  useEffect(() => {
    if (!working) return;
    const id = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(id);
  }, [working]);

  /**
   * Написать сказку. #614: «Сказка 2.0» пишется по шагам задания (сюжет → текст), каждый шаг — свой запрос: пока сервер
   * отвечает «пишется, следующий шаг ждёт» (resume), шлём запрос ещё раз — он сам продолжит с нужного шага.
   * resume — продолжаем начатое (страницу открыли посреди задания): экран уже «пишется», настройки не шлём.
   */
  async function write(again = false, resume = false) {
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
      setLang("ru");
      setCurrent(0);
      scroller.current?.scrollTo({ left: 0 });
    } catch (e) {
      setError(e instanceof Error ? e.message : "Сказка не получилась");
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
      const view = await call<TaleView>(token, { action: "buy", kind });
      setTale(view);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Оформить не получилось");
      setBusy(false);
      return;
    }
    await write(false);
  }

  function go(i: number) {
    const el = scroller.current;
    if (!el) return;
    el.scrollTo({ left: i * el.clientWidth, behavior: "smooth" });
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
      <section className="flex flex-col gap-4 rounded-card bg-paper-deep p-5 shadow-card">
        {access ? null : tale2 ? (
          <p className="text-ink-soft">
            Настоящая сказка для детей от 4–5 лет: свои герои и свой мир, а в сюжете угадывается жизненный путь рассказчика
            {tale.storytellerName ? ` — ${tale.storytellerName}` : ""}. 10 страниц с картинками на всю страницу, обложка и мораль.
          </p>
        ) : (
          <p className="text-ink-soft">
            Добрая сказка для детей от 4–5 лет по настоящим рассказам{tale.storytellerName ? ` — ${tale.storytellerName}` : ""}: 4 страницы и 4 картинки в одном
            стиле, акварелью.
          </p>
        )}
        {writing ? (
          <div className="flex flex-col gap-2" aria-live="polite">
            <p className="font-serif text-2xl">{tale.stage === "plot" ? "Придумываем сюжет…" : "Сказка пишется…"}</p>
            <p className="text-muted">
              {tale.stage === "plot" ? "Сначала сюжет, потом текст — около минуты" : "Это займёт около минуты"}
              {elapsed ? ` · ${elapsed} с` : ""}. Потом нарисуем картинки.
            </p>
            <div className="h-2 overflow-hidden rounded-button bg-line">
              <div className="h-full w-1/3 animate-pulse rounded-button bg-seal" />
            </div>
          </div>
        ) : locked ? (
          <TaleLocked token={token} threshold={locked} complete={access?.book.complete ?? false} />
        ) : giftLocked ? (
          <GiftLocked book={giftLocked.book} />
        ) : toBuy && buyHref ? (
          <>
            {!toBuy.book.complete ? <Tale2Advice token={token} leftText={toBuy.book.leftText} /> : null}
            <Link href={buyHref} className={`${primary} min-h-12 gap-2`}>
              {shop ? "Оформить сказку →" : "Оформить в допах →"}
            </Link>
            <p className="text-sm text-muted">
              {shop ? "Сказку оформляют на экране «Тариф и покупки»" : "Сказку оформляют в допах к книге"} — {formatKzt(toBuy.priceKzt ?? 0)}, демо-оплата. Потом
              вернётесь сюда и напишете её — около минуты.
            </p>
          </>
        ) : toBuy ? (
          <>
            {!toBuy.book.complete ? <Tale2Advice token={token} leftText={toBuy.book.leftText} /> : null}
            {base ? <TaleFor base={base} excluded={excluded} onToggle={toggle} finale={finale} onFinale={setFinale} disabled={busy} /> : null}
            <button type="button" onClick={() => void buyAndWrite()} disabled={busy} className={primary}>
              {busy ? "Оформляем…" : `Оформить · ${formatKzt(toBuy.priceKzt ?? 0)}`}
            </button>
            <p className="text-sm text-muted">Сразу после оформления напишем сказку — около минуты, потом картинки. Демо-оплата: деньги не списываются.</p>
          </>
        ) : notEnough ? (
          <>
            <p className="text-elder">
              Для сказки нужно хотя бы {TALE_MIN_STORIES} готовые главы, сейчас — {tale.storiesReady}.
            </p>
            <Link href={`/f/${token}`} className={primary}>
              Записать ещё историю
            </Link>
          </>
        ) : (
          <>
            {base ? <TaleFor base={base} excluded={excluded} onToggle={toggle} finale={finale} onFinale={setFinale} disabled={busy} /> : null}
            {base?.grandchildren.length ? null : (
            <label className="flex flex-col gap-2">
              <span className="text-ink-soft">Для кого сказка? Имя внука или внучки (можно пропустить)</span>
              <input
                value={childName}
                onChange={(e) => setChildName(e.target.value)}
                maxLength={40}
                placeholder="Например, Алиса"
                className="min-h-12 rounded-button border border-line bg-paper px-5 text-elder text-ink"
              />
            </label>
            )}
            <button type="button" onClick={() => void write(tale.status === "failed" || Boolean(error))} disabled={busy} className={primary}>
              {tale.status === "failed" || error ? "Попробовать ещё раз" : "Написать сказку"}
            </button>
          </>
        )}
        {(error ?? tale.error) && !writing ? <p className="text-danger">{error ?? tale.error}</p> : null}
      </section>
    );
  }

  // ---------- книжка ----------
  const moral = shown?.moral ?? tale.moral ?? null;
  const total = tale.pages.length + 1 + (moral ? 1 : 0); // обложка + страницы (+ мораль «Сказки 2.0»)
  const portrait = Boolean(tale.portrait);
  const checked = base?.grandchildren.filter((g) => g.checked) ?? [];
  /** Обложка: своя картинка («Сказка 2.0») или картинка первой страницы («для самых маленьких») */
  const coverImage = portrait ? (tale.cover ? tale.cover.image : (tale.pages[0]?.image ?? null)) : null;
  // #532: у двух новых продуктов отдельного «Перерисовать» нет — только своя картинка вместо картинки из набора
  // (художник был занят) или картинка, которой нет; новые картинки целиком — «Написать заново»
  const redraw = (i: number, p: TalePageView) =>
    access && p.image && !p.fallback ? null : (
      <button type="button" onClick={() => void draw(i, true)} disabled={drawing.has(i)} className={secondary}>
        {drawing.has(i) ? "Рисуем…" : p.fallback ? "Нарисовать свою" : p.image ? "Перерисовать" : "Нарисовать"}
      </button>
    );
  /** Перегенерации не осталось (null — без ограничения: демо-семья сцены; нет access — сказка 1.0) */
  const final = access?.rewritesLeft === 0;
  return (
    <section className="flex flex-col gap-4">
      {base?.fonts[0] ? <TaleFontFaces set={base.fonts[0]} /> : null}
      {drawn < pictures ? (
        <div className="flex flex-col gap-2 rounded-card bg-paper-deep p-4" aria-live="polite">
          <p className="text-ink-soft">
            Рисуем картинки: {drawn} из {pictures}
            {working && elapsed ? ` · ${elapsed} с` : ""}
          </p>
          <div className="h-2 overflow-hidden rounded-button bg-line">
            <div className="h-full rounded-button bg-jade transition-all" style={{ width: `${(drawn / Math.max(pictures, 1)) * 100}%` }} />
          </div>
        </div>
      ) : null}

      <div
        ref={scroller}
        onScroll={(e) => {
          const el = e.currentTarget;
          setCurrent(Math.round(el.scrollLeft / Math.max(el.clientWidth, 1)));
        }}
        className="flex snap-x snap-mandatory overflow-x-auto rounded-card bg-paper shadow-card [scrollbar-width:none]"
      >
        {portrait ? (
          // #475: обложка — иллюстрация на всю страницу + название сказочным шрифтом
          <article className="flex w-full shrink-0 snap-center flex-col gap-3 p-3">
            <div className="relative aspect-[2/3] w-full overflow-hidden rounded-card bg-paper-deep">
              {coverImage ? (
                // eslint-disable-next-line @next/next/no-img-element -- подписанные ссылки Storage и data:-заглушки
                <img src={coverImage} alt="Обложка сказки" className="absolute inset-0 h-full w-full object-cover" />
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
                <p className="text-muted">Листайте вправо →</p>
              </div>
            </div>
            {tale.cover ? (
              <div className="flex items-center justify-between gap-3">
                <span className="text-sm text-muted">{tale.cover.imageError ?? "Обложка"}</span>
                {redraw(TALE_COVER_PAGE, tale.cover)}
              </div>
            ) : null}
          </article>
        ) : (
          <article className="flex w-full shrink-0 snap-center flex-col items-center justify-center gap-4 px-6 py-12 text-center">
            <p className="text-sm tracking-widest text-muted uppercase">Сказка · 동화</p>
            <h2 className="font-serif text-4xl leading-tight text-ink" lang={lang}>
              {shown?.title ?? tale.title}
            </h2>
            {tale.storytellerName ? <p className="text-elder text-ink-soft">по рассказам — {tale.storytellerName}</p> : null}
            {checked.length ? (
              <p className="text-elder text-seal">
                {checked.length > 1 ? "Внукам" : "Для тебя"}: {checked.map((g) => g.name).join(", ")}
              </p>
            ) : tale.childName ? (
              <p className="text-elder text-seal">для {tale.childName}</p>
            ) : null}
            <p className="text-muted">Листайте вправо →</p>
          </article>
        )}

        {tale.pages.map((p, i) =>
          portrait ? (
            // #475: картинка на всю страницу, текст — на бумажной плашке внизу (героев не перекрывает)
            <article key={i} className="flex w-full shrink-0 snap-center flex-col gap-3 p-3">
              <div className="relative aspect-[2/3] w-full overflow-hidden rounded-card bg-paper-deep">
                {p.image ? (
                  // eslint-disable-next-line @next/next/no-img-element -- подписанные ссылки Storage и data:-заглушки
                  <img src={p.image} alt={`Картинка к странице ${i + 1}`} className="absolute inset-0 h-full w-full object-cover" />
                ) : (
                  <div className="absolute inset-x-0 top-0 flex h-1/2 flex-col items-center justify-center gap-2 p-6 text-center text-muted">
                    {p.imageError ? <span className="text-danger">{p.imageError}</span> : <span className="animate-pulse">Рисуем картинку…</span>}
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
                  <img src={p.image} alt={`Картинка к странице ${i + 1}`} className="h-full w-full object-cover" />
                ) : (
                  <div className="flex h-full w-full flex-col items-center justify-center gap-2 p-6 text-center text-muted">
                    {p.imageError ? <span className="text-danger">{p.imageError}</span> : <span className="animate-pulse">Рисуем картинку…</span>}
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
        <button type="button" onClick={() => go(current - 1)} disabled={current <= 0} className={secondary} aria-label="Предыдущая страница">
          ←
        </button>
        <div className="flex gap-2" aria-hidden>
          {Array.from({ length: total }, (_, i) => (
            <span key={i} className={`h-2.5 w-2.5 rounded-button ${i === current ? "bg-seal" : "bg-line"}`} />
          ))}
        </div>
        <button type="button" onClick={() => go(current + 1)} disabled={current >= total - 1} className={secondary} aria-label="Следующая страница">
          →
        </button>
      </div>

      {error ? (
        <div role="alert" className="flex flex-col gap-3 rounded-card border border-danger/40 bg-paper p-4">
          <p className="text-danger">{error}</p>
          {final ? null : (
            <button type="button" onClick={() => void write(true)} disabled={working} className={primary}>
              Попробовать ещё раз
            </button>
          )}
        </div>
      ) : null}
      {base ? (
        <>
          <TaleLangs token={token} kind={kind} base={base} lang={lang} onPick={(l) => void pickLang(l)} busy={translating} />
          {langError ? (
            <p role="alert" className="text-danger">
              {langError}
            </p>
          ) : null}
          {final ? null : (
            <div className="flex flex-col gap-3 rounded-card border border-line p-4">
              <TaleFor base={base} excluded={excluded} onToggle={toggle} finale={finale} onFinale={setFinale} disabled={working} />
              <p className="text-sm text-muted">Поменяли внуков или финал — это попадёт в сказку, если написать её заново.</p>
            </div>
          )}
        </>
      ) : null}
      {/* чат U (флаг name_spelling): в древе добавили / убрали внука — та же единственная перегенерация ниже */}
      {tale.grandchildrenChanged && !final ? (
        <p className="rounded-card bg-paper-deep p-4 text-ink" data-testid="grandchildren-changed">
          Состав внуков изменился — написать сказку заново?
        </p>
      ) : null}
      {access && access.rewritesLeft !== null ? (
        <TaleRewrite left={access.rewritesLeft} disabled={working} onRewrite={() => void write(true)} />
      ) : (
        <button type="button" onClick={() => void write(true)} disabled={working} className={secondary}>
          Написать сказку заново
        </button>
      )}
    </section>
  );
}
