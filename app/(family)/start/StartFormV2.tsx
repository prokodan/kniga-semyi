"use client";
// /start (чат 2C-1, 07.12: единственная форма; флаги start_v2 / culture_packs / storyteller_gender / consent_v2 сняты,
// решение Данила 01.12): одна страница, три пронумерованных блока — «1. Кто будет рассказывать» → «2. Языки и традиции» → «3. Книга». Поля и ручка те же, что у прежней формы
// (POST /api/families): name, storytellerName, storytellerGender?, birthYear, birthPlace, storytellerNameKo?, photo,
// packs / spoken / book (#233), giftDate, consent, region? (флаг family_region); по приглашению — ещё `invite` (билет, не секрет).
// Блок 2 — «Кто ваша семья», язык рассказа и языки книги одним блоком: только уместные варианты (один вариант —
// без выбора, он в строке-итоге), умолчания из выбранной семьи (как в #233 / #301), живая строка «Рассказ: … · Книга: …».
// Название книги подсказываем из имени или фамилии рассказчика, пока семья не написала своё.
import { FailNote, SlowNote } from "@/components/ui/form";
import { useRouter } from "next/navigation";
import { useCallback, useEffect, useRef, useState } from "react";
import { ConsentCheck, ConsentHint } from "@/components/legal/ConsentCheck";
import { REGION_OPTIONS, isFamilyRegion } from "@/lib/family-region";
import {
  GENERAL_CHOICE,
  START_DEFAULT_PACKS,
  bookChoicesFor,
  bookChoicesV3,
  defaultsFor,
  packChoices,
  spokenChoices,
  spokenChoicesV3,
  startSummaryParts,
  type Choice,
  type SpokenOn,
  type StartPicks,
} from "@/lib/interview/start-choices";
import { suggestBookTitle } from "@/lib/interview/start-title";
import { LANG_LOCK_WARNING } from "@/lib/payments/langs";
import { applyEarlyPacks, EMAIL_LATER, GOOGLE_EARLY, OWNER_EMAIL } from "./draft";
import { GenderChoice, field, genderOf, label, shrinkPhoto, type StartPrefill } from "./shared";
import { useStartDraft } from "./useStartDraft";
import { EmailCodeForm } from "@/app/(auth)/_ui/EmailCodeForm";
import { GoogleButton, GoogleLabel, googleButtonClass, startGoogle } from "@/app/(auth)/_ui/GoogleButton";
import { useT } from "@/lib/i18n/client";
import { errorText } from "@/lib/net-error";
import { repeatHeaders, repeatKeyFor, type RepeatKey } from "@/lib/start-once";
import { phrase } from "@/lib/i18n/phrases";
import { useEntryV3 } from "@/app/_ui/EntryV3";
import { ENTRY_V3 } from "@/app/_ui/entry-v3";
import { BookSetupCard } from "./BookSetupCard";
import type { VoiceSamples } from "./voice-samples";
import type { BookLang } from "@/lib/types";

/** Языки, у которых есть правила заголовка по умолчанию (lib/interview/start-title.ts). */
const TITLE_LANGS = ["ru", "kk", "ko", "en", "uk", "tr"] as const satisfies readonly BookLang[];

const box = "flex min-h-12 cursor-pointer items-center gap-3 rounded-card border border-line bg-paper px-4 py-3 text-lg text-ink has-[:checked]:border-ink";
const mark = "size-5 shrink-0 accent-seal";
const block = "flex flex-col gap-4 rounded-card bg-paper-deep p-4";

// Д2d (флаг design_v3): классы формы — прежние (LEGACY, без флага) или v3 (app/_ui/entry-v3.ts). Поля, шаги, порядок и
// data-testid одни и те же — меняется только вид.
const LEGACY = {
  box,
  mark,
  block,
  legend: "flex items-center gap-2 px-1 font-serif text-xl text-ink",
  num: "inline-flex size-8 items-center justify-center rounded-full bg-seal font-sans text-base font-semibold text-paper",
  field,
  label,
  hint: "text-sm text-muted",
  hintBlock: "block text-sm text-muted",
  small: "text-sm text-ink-soft",
  photo: "size-20 rounded-card object-cover",
  photoEmpty: "flex size-20 items-center justify-center rounded-card border border-dashed border-line text-3xl text-muted",
  photoBtn: "flex min-h-12 flex-1 cursor-pointer items-center justify-center rounded-button border border-line bg-paper px-4 py-3 text-center",
  warn: "text-sm text-warning",
  summary: "rounded-card border border-line bg-paper px-4 py-3 text-ink",
  later: "min-h-12 self-start px-2 py-3 text-ink-soft underline underline-offset-4",
  error: "rounded-card border border-danger/40 bg-paper p-4 text-danger",
  ruOnly: "px-1 text-sm text-muted",
  submit: "min-h-12 rounded-button bg-seal px-6 py-4 text-elder font-semibold text-paper active:bg-seal-dark disabled:opacity-60",
  createdTitle: "font-serif text-xl text-ink",
  or: "text-center text-sm text-muted",
  inlineBtn: "underline underline-offset-4",
};
const V3: typeof LEGACY = {
  box: ENTRY_V3.option,
  mark: ENTRY_V3.mark,
  block: "flex flex-col gap-4 rounded-card-v3 bg-linen p-5 sm:p-6",
  legend: "flex items-center gap-3 px-1 font-display text-2xl font-bold text-walnut",
  num: "inline-flex size-9 items-center justify-center rounded-full bg-seal font-sans text-base font-semibold text-paper", // номера — печатью (§1)
  field: ENTRY_V3.field,
  label: "flex flex-col gap-1.5 text-ink-soft",
  hint: ENTRY_V3.hint,
  hintBlock: `block ${ENTRY_V3.hint}`,
  small: "text-body-v3 text-ink-soft",
  photo: "size-20 rounded-card-v3 object-cover",
  photoEmpty: "flex size-20 items-center justify-center rounded-card-v3 border border-dashed border-line bg-paper text-3xl text-muted",
  photoBtn: `${ENTRY_V3.secondary} flex-1 cursor-pointer`,
  warn: "text-body-v3 text-warning",
  summary: "rounded-2xl border border-line bg-paper px-4 py-3 text-walnut",
  later: ENTRY_V3.link + " self-start",
  error: ENTRY_V3.error,
  ruOnly: `px-1 ${ENTRY_V3.hint}`,
  submit: ENTRY_V3.primary,
  createdTitle: ENTRY_V3.h3,
  or: `text-center ${ENTRY_V3.hint}`,
  inlineBtn: "inline-flex min-h-12 items-center underline underline-offset-4",
};
type Cls = typeof LEGACY;

/** Шаг формы: без флага — прежний fieldset; в v3 заголовок шага над карточкой (iPhone Safari рисует <legend> поверх верхнего
 *  края fieldset, и float этого не отменяет), поля — в карточке на льне. Имя группы для экранного диктора то же. */
function Step({ n, k, title, children }: { n: number; k: Cls; title: string; children: React.ReactNode }) {
  const legend = (
    <Legend n={n} k={k}>
      {title}
    </Legend>
  );
  if (k === LEGACY) {
    return (
      <fieldset className={k.block}>
        {legend}
        {children}
      </fieldset>
    );
  }
  return (
    <fieldset className="flex min-w-0 flex-col gap-3">
      {legend}
      <div className={k.block}>{children}</div>
    </fieldset>
  );
}

function Legend({ n, k, children }: { n: number; k: Cls; children: React.ReactNode }) {
  return (
    <legend className={k.legend}>
      <span aria-hidden className={k.num}>
        {n}
      </span>
      <span>
        <span className="sr-only">{n}. </span>
        {children}
      </span>
    </legend>
  );
}

/** Радиогруппа; один вариант — без выбора (скрытое поле, он виден в строке-итоге). */
function Radios({ name, title, options, value, onChange, k }: { name: string; title: string; options: Choice[]; value: string; onChange: (v: string) => void; k: Cls }) {
  const { locale } = useT();
  if (options.length <= 1) return <input type="hidden" name={name} value={value} />;
  return (
    <div className="flex flex-col gap-2" role="radiogroup" aria-label={title}>
      <p className="text-ink-soft">{title}</p>
      {options.map((c) => (
        <label key={c.id} className={k.box}>
          <input type="radio" name={name} value={c.id} checked={value === c.id} onChange={() => onChange(c.id)} className={k.mark} />
          <span>{phrase(locale, c.label)}</span>
        </label>
      ))}
    </div>
  );
}

/** Л2c: выбор «Книга для внуков» — 1–2 разных языка из списка листа. */
function anyBookOk(id: string, langs: readonly BookLang[]): boolean {
  const parts = id.split(",");
  return parts.length >= 1 && parts.length <= 2 && new Set(parts).size === parts.length && parts.every((p) => (langs as readonly string[]).includes(p));
}

/** Л1c (флаг start_v3, вместе с design_v3): карточка «Как будет устроена книга» вместо трёх вопросов блока 2. */
export interface StartV3Props {
  /** умолчания по точке входа (startDefaultsFor) */
  defaults: StartPicks;
  /** А5: страна входа (центр, регион или заголовок хостинга) — если поля страны в форме нет */
  country?: string | null;
  voice: VoiceSamples;
  /** «Ещё язык можно добавить позже — 4 900 ₸» — цена, уже форматированная */
  addLangPrice: string;
  /** Л2c (флаг book_any_lang): языки листа «Книга для внуков» — любые 1–2 из реестра; нет — прежние три варианта */
  anyLangs?: BookLang[];
  /** П1 (флаг start_short): необязательное свёрнуто, языки и традиции — одной строкой «Подобрали так, верно?» */
  short?: boolean;
}

export interface StartChoicesProps {
  kkOn: boolean;
  /** #300 / Л2d: флаги языков рассказа (spoken_kk; объект — и spoken_en / spoken_uk) */
  spokenKkOn?: SpokenOn;
  langChangeOn?: boolean;
  initialPacks?: string[];
  initialSpoken?: string | null;
  initialBook?: string | null;
}

export function StartFormV2({
  prefill = {},
  choices,
  invite,
  region: regionField = null,
  from = "/start",
  account: accountProp = false,
  signedIn = false,
  google = false,
  payer,
  person,
  rod,
  org,
  link,
  linkTicket,
  v3Start,
}: {
  prefill?: StartPrefill;
  /** блок «Языки и традиции»: что включено и что отмечено заранее */
  choices: StartChoicesProps;
  /** билет приглашения команды (HMAC, не секрет) — уходит в POST /api/families */
  invite?: string;
  /** Чат 2C-1 (флаг family_region): «Где живёт рассказчик?», отмечено заранее (страна по заголовку Vercel или KZ); null — поля нет */
  region?: { initial: string; /** С1 (country_gate_v1): страну уже спросили шагом до формы — строка с ответом и «Изменить», списка нет */ fixed?: { label: string; changeHref: string } } | null;
  /** #768: адрес этой формы с параметрами — для «Назад» с документа */
  from?: string;
  /** S1б (флаг accounts_v1): поле «Ваша почта» (обязательное, с «Позже») и код сразу после создания книги */
  account?: boolean;
  /** Ф1: уже вошли в аккаунт — без почты и кода, книга привяжется к аккаунту на сервере */
  signedIn?: boolean;
  /** S1г: «Войти через Google» рядом с почтой и после создания книги — только при заданных GOOGLE_* (googleOn) */
  google?: boolean;
  /** #997 (payments_v2): ссылка семьи-плательщика («Записать книгу для ещё одного родственника») — уходит в POST /api/families как `payer` */
  payer?: string | undefined;
  /** Р3а (флаг family_tree): id человека древа с кнопки «Записать историю …» — уходит в POST /api/families как `person` */
  person?: string | undefined;
  /** Р5в (флаг rod_v1): токен ссылки-приглашения в Род: книга привязана к почте — дальше /rod/<токен>, отправить запрос */
  rod?: string | undefined;
  /** Л3 (#1185, флаг accounts_v1): код центра из ссылки-приглашения (/start?center=akcc) — уходит в POST /api/families как `org` */
  org?: string | undefined;
  /** Ц7 (флаг centers_v1): пришли по ссылке центра — подарок или скидка общины; сама ссылка в cookie, сюда — только её вид */
  link?: "gift" | "community" | undefined;
  /** #1848: с хоста другого региона cookie не приехала — вместо неё подписанный билет */
  linkTicket?: string | undefined;
  /** Л1c (флаг start_v3): карточка «Как будет устроена книга»; нет — прежние три вопроса */
  v3Start?: StartV3Props | undefined;
}) {
  const router = useRouter();
  const { locale, t } = useT();
  const k = useEntryV3() ? V3 : LEGACY;
  // Ф1: вошли — поле почты и код не показываем (account = false для формы), книга привяжется к аккаунту на сервере
  const account = accountProp && !signedIn;
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [agreed, setAgreed] = useState(false);
  const [photo, setPhoto] = useState<{ blob: Blob; preview: string } | null>(null);
  const [photoNote, setPhotoNote] = useState<string | null>(null);
  // S1б: почта владельца — только в состоянии: в черновик и в POST /api/families не уходит (#2080: имя у поля есть, его убираем сами)
  const [email, setEmail] = useState("");
  const [later, setLater] = useState(false);
  const [created, setCreated] = useState<{ url: string; token: string } | null>(null);

  // ── блок 1: рассказчик
  const [who, setWho] = useState(prefill.storytellerName ?? "");

  // ── блок 2: семья и языки (логика выбора — как в FamilyChoices #233 / #301 / #341)
  // Л1c: с карточкой отмечено заранее — умолчания по точке входа (startDefaultsFor), язык отдельно от традиций
  const initialPacks = v3Start ? v3Start.defaults.packs : (choices.initialPacks ?? START_DEFAULT_PACKS);
  const open = initialPacks.length === 0; // общая ссылка: ничего не отмечено
  const [packs, setPacks] = useState<string[]>(initialPacks);
  const [generalPicked, setGeneralPicked] = useState(false);
  const [spoken, setSpoken] = useState<string | null>(choices.initialSpoken ?? null);
  const [book, setBook] = useState<string | null>(choices.initialBook ?? null);
  const general = packs.length === 0 && (!open || generalPicked);
  const effective = packs.length === 0 ? ["general"] : packs;
  const defaults = defaultsFor(effective, choices.kkOn);
  const spokenOpts = spokenChoices(effective, choices.spokenKkOn ?? false);
  const bookOpts = bookChoicesFor(effective, choices.kkOn, choices.initialBook);
  // Л1c: с карточкой варианты — по реестру языков, без привязки к традициям; умолчание — по точке входа
  const spokenOk = (id: string) => (v3Start ? spokenChoicesV3(choices.spokenKkOn ?? false) : spokenOpts).some((c) => c.id === id);
  const bookOk = (id: string) => (v3Start?.anyLangs ? anyBookOk(id, v3Start.anyLangs) : (v3Start ? bookChoicesV3(choices.kkOn) : bookOpts).some((c) => c.id === id));
  const spokenValue = spoken && spokenOk(spoken) ? spoken : (v3Start?.defaults.spoken ?? defaults.spoken);
  const bookValue = book && bookOk(book) ? book : (v3Start?.defaults.book ?? defaults.book);
  // Л1c: книга RU + KR и без корё-сарам — имя по-корейски тоже пригодится
  // Л8d (#1288): и «ko,ru» / «ko» — умолчание интерфейса ko с book_any_lang
  const showKo = packs.includes("koryo") || (Boolean(v3Start) && bookValue.split(",").includes("ko"));

  function toggle(id: string) {
    if (open) setGeneralPicked(false);
    setPacks(packs.includes(id) ? packs.filter((p) => p !== id) : [...packs, id]);
  }
  function toggleGeneral() {
    if (!open) return setPacks(general ? initialPacks : []);
    setGeneralPicked(!general);
    setPacks([]);
  }

  // ── блок 3: книга — название подсказываем из имени, пока семья не написала своё
  const [title, setTitle] = useState(prefill.name ?? "");
  const [titleTouched, setTitleTouched] = useState(Boolean(prefill.name));
  // Л8b (A-06, #1399): подсказка — на основном языке книги и по его правилам (lib/interview/start-title.ts), не на языке
  // интерфейса: книга kk → «Ахметовтар отбасы», en → «The Smith Family»; книга с русским первым — как раньше
  const head = bookValue.split(",")[0] ?? "";
  const titleLang: BookLang = (TITLE_LANGS as readonly string[]).includes(head) ? (head as BookLang) : "ru";
  const suggestion = suggestBookTitle(who, titleLang);
  const titleValue = titleTouched ? title : suggestion;

  const n = { who: 1, langs: 2, book: 3 };

  // #768: остальные поля — в состоянии, чтобы черновик (sessionStorage) вернул их после «Назад» с политики
  const [vals, setVals] = useState<Record<string, string>>({
    birthYear: prefill.birthYear ?? "",
    birthPlace: prefill.birthPlace ?? "",
    storytellerNameKo: prefill.storytellerNameKo ?? "",
    giftDate: "",
  });
  const [gender, setGender] = useState<"f" | "m" | "">(prefill.gender ?? "");
  const [region, setRegion] = useState(regionField?.initial ?? "");
  const bind = (k: string) => ({
    name: k,
    value: vals[k] ?? "",
    onChange: (e: React.ChangeEvent<HTMLInputElement>) => setVals((v) => ({ ...v, [k]: e.target.value })),
  });
  const formRef = useRef<HTMLFormElement>(null);
  // #2076: ключ этого заполнения — повтор после потерянного ответа вернёт ту же книгу
  const sent = useRef<RepeatKey | null>(null);
  // start_short: необязательные поля свёрнуты; заполнены заранее (с древа) или вернулись из черновика — раскрыты, чтобы их видели
  const short = Boolean(v3Start?.short);
  const moreRef = useRef<HTMLDetailsElement>(null);
  const [moreOpen] = useState(Boolean(prefill.birthYear || prefill.birthPlace));
  const openMore = () => {
    if (moreRef.current) moreRef.current.open = true;
  };
  // #2090: «Войти через Google» нажали до гидрации — уводим, когда набранное уже в состоянии (эффект ниже)
  const [googleEarly, setGoogleEarly] = useState(false);
  const googleRef = useRef<HTMLInputElement>(null);
  const draft = useStartDraft({
    formRef,
    extra: () => ({ titleTouched, sent: sent.current }),
    onRestore(d, blob) {
      const f = d.fields;
      sent.current = d.sent ?? null;
      setVals((v) => {
        const next = { ...v };
        for (const k of Object.keys(next)) if (typeof f[k] === "string") next[k] = f[k];
        return next;
      });
      if (typeof f.storytellerName === "string") setWho(f.storytellerName);
      if (f.storytellerGender !== undefined) setGender(genderOf(f.storytellerGender));
      if (regionField && !regionField.fixed && isFamilyRegion(f.region)) setRegion(f.region);
      if (d.titleTouched && typeof f.name === "string") {
        setTitleTouched(true);
        setTitle(f.name);
      }
      setPacks(d.packs.filter((p) => p !== "general"));
      setGeneralPicked(d.packs.includes("general"));
      if (f.spoken) setSpoken(f.spoken);
      if (f.book) setBook(f.book);
      setAgreed(d.agreed);
      if (blob) setPhoto({ blob, preview: URL.createObjectURL(blob) });
      if (blob || f.birthYear || f.birthPlace || f.giftDate) openMore();
    },
    // #819: набрано до гидрации — в состояние; название, отличное от пришедшего с сервера, — «тронутое»:
    // подсказка из имени подставляется, только пока поле пустое и человек его не трогал
    onEarlyInput(f) {
      setVals((v) => {
        const next = { ...v };
        for (const k of Object.keys(next)) if (typeof f[k] === "string") next[k] = f[k];
        return next;
      });
      if (typeof f.storytellerName === "string") setWho(f.storytellerName);
      if (typeof f[OWNER_EMAIL] === "string") setEmail(f[OWNER_EMAIL]); // #2080
      if (regionField && !regionField.fixed && isFamilyRegion(f.region)) setRegion(f.region); // #1063: список региона, выбранный до гидрации
      if (typeof f.name === "string") {
        setTitleTouched(true);
        setTitle(f.name);
      }
    },
    // #833: галочки и переключатели, отмеченные до гидрации (React их в DOM оставляет, а состояние — серверное)
    onEarlyChecks(checks) {
      for (const c of checks) {
        if (c.name === "consent") setAgreed(c.checked);
        else if (c.name === EMAIL_LATER) setLater(c.checked); // #2080
        else if (c.name === GOOGLE_EARLY) setGoogleEarly(c.checked); // #2090
        else if (c.name === "storytellerGender") setGender(genderOf(c.value));
        else if (c.name === "spoken") setSpoken(c.value);
        else if (c.name === "book") setBook(c.value);
      }
      if (checks.some((c) => c.name === "packs")) {
        const next = applyEarlyPacks(initialPacks, checks);
        setPacks(next.packs);
        setGeneralPicked(next.generalPicked);
      }
    },
  });
  const saveDraft = draft.save;
  const goGoogle = useCallback(() => {
    if (googleRef.current) googleRef.current.checked = false; // «Назад» с Google не должен увести туда ещё раз
    saveDraft();
    setTimeout(() => startGoogle(from), 0); // черновик пишется тем же приёмом — сначала он
  }, [saveDraft, from]);
  useEffect(() => {
    if (googleEarly) goGoogle();
  }, [googleEarly, goGoogle]);

  async function onPhoto(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    setPhotoNote(null);
    if (!file) return;
    try {
      const blob = await shrinkPhoto(file);
      setPhoto({ blob, preview: URL.createObjectURL(blob) });
      draft.keepPhoto(blob);
    } catch {
      if (file.size <= 3.5 * 1024 * 1024 && file.type.startsWith("image/")) {
        setPhoto({ blob: file, preview: URL.createObjectURL(file) });
        draft.keepPhoto(file);
      } else {
        setPhoto(null);
        draft.keepPhoto(null);
        setPhotoNote(t("start.photo.error"));
      }
    }
  }

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (busy) return;
    const form = new FormData(e.currentTarget);
    const name = titleValue.trim() || suggestion;
    if (!name) {
      setError(t("start.err.noTitle"));
      return;
    }
    const ownerEmail = account && !later ? email.trim() : "";
    if (account && !later && !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(ownerEmail)) {
      setError(t("start.err.email"));
      return;
    }
    setBusy(true);
    setError(null);
    form.set("name", name);
    form.delete("photoFile");
    form.delete(OWNER_EMAIL);
    form.delete(EMAIL_LATER);
    form.delete(GOOGLE_EARLY);
    if (photo) form.set("photo", photo.blob, "photo.jpg");
    sent.current = repeatKeyFor(sent.current, who);
    draft.save();
    try {
      const res = await fetch("/api/families", { method: "POST", headers: repeatHeaders(sent.current), body: form });
      const data = (await res.json().catch(() => ({}))) as { url?: string; token?: string; message?: string; error?: string; redirect?: string };
      // А2ж (#1071): книга страны другого региона — на сайте региона (шаг 0 обычно уводит раньше)
      if (res.status === 409 && data.error === "other_region" && data.redirect) return window.location.assign(data.redirect);
      if (data.error === "key_used") sent.current = null; // книгу с этим ключом уже удалили — следующее нажатие заведёт новую
      if (!res.ok || !data.url) throw new Error(data.message ?? t("start.err.create"));
      sent.current = null;
      draft.clear();
      // S1б: с почтой — сразу код (ввёл — владелец); без почты — к книге, как раньше
      if (ownerEmail && data.token) return setCreated({ url: data.url, token: data.token });
      router.push(rod && signedIn ? `/rod/${rod}` : `${data.url}?new=1`);
    } catch (err) {
      setError(errorText(err, t("act.err.net"), t("start.err.create")));
      setBusy(false);
    }
  }

  if (created) {
    return (
      <section className={k.block} data-testid="start-owner-code">
        <p className={k.createdTitle}>{t("start.created.title")}</p>
        <p className="text-ink-soft">{t("start.created.text")}</p>
        <EmailCodeForm
          purpose="claim"
          token={created.token}
          initialEmail={email.trim()}
          autoSend
          next={rod ? `/rod/${rod}` : `${created.url}?new=1`}
          skip={{ href: `${created.url}?new=1`, label: t("start.created.skip") }}
        />
        {google && (
          <div className="flex flex-col gap-3">
            <p className={k.or}>{t("google.or")}</p>
            <GoogleButton purpose="claim" token={created.token} next={rod ? `/rod/${rod}` : `${created.url}?new=1`} label={t("google.confirm")} testId="start-owner-google" />
          </div>
        )}
      </section>
    );
  }

  // части формы: прежний порядок и короткая форма (start_short) собирают один и тот же набор полей
  const nameField = (
    <>
      <label className={k.label}>
        {t("start.name")}
        <input
          name="storytellerName"
          value={who}
          onChange={(e) => setWho(e.target.value)}
          required
          maxLength={120}
          className={k.field}
          placeholder={t("start.name.ph")}
          autoComplete="off"
        />
      </label>
    </>
  );
  const yearFields = (
    <>
      <div className="flex flex-col gap-4">
        <label className={k.label}>
          {t("start.birthYear")}
          <input {...bind("birthYear")} inputMode="numeric" pattern="(19|20)[0-9]{2}" maxLength={4} className={k.field} placeholder={t("start.birthYear.ph")} />
        </label>
        <label className={k.label}>
          {t("start.birthPlace")}
          <input {...bind("birthPlace")} maxLength={160} className={k.field} placeholder={t("start.birthPlace.ph")} />
        </label>
      </div>
    </>
  );
  const regionRow = (
    <>
      {regionField?.fixed && (
        <div className="flex flex-col gap-1">
          <span className={k.label}>{t("start.country.label")}</span>
          <input type="hidden" name="region" value={regionField.initial} />
          <div className="flex flex-wrap items-center gap-x-3">
            <span className="text-lg" data-testid="start-region-value">
              {regionField.fixed.label}
            </span>
            <a href={regionField.fixed.changeHref} className="inline-flex min-h-12 items-center px-2 text-ink-soft underline underline-offset-4" data-testid="start-region-change">
              {t("start.country.change")}
            </a>
          </div>
        </div>
      )}
      {regionField && !regionField.fixed && (
        <label className={k.label}>
          {t("start.country.label")}
          <select name="region" value={region} onChange={(e) => setRegion(e.target.value)} className={`${k.field} min-h-12`} data-testid="start-region">
            {REGION_OPTIONS.map((o) => (
              <option key={o.id} value={o.id}>
                {phrase(locale, o.label)}
              </option>
            ))}
          </select>
          <span className={k.hint}>{t("start.region.hint")}</span>
        </label>
      )}
    </>
  );
  const nameKoField = (
    <>
      {showKo && (
        <label className={k.label}>
          {t("start.nameKo")} <span className={k.hint}>{t("start.nameKo.optional")}</span>
          <input {...bind("storytellerNameKo")} maxLength={120} className={k.field} placeholder={t("start.nameKo.ph")} lang="ko" />
        </label>
      )}
    </>
  );
  const photoRow = (
    <>
      <div className="flex items-center gap-4">
        {photo ? (
          // eslint-disable-next-line @next/next/no-img-element -- локальное превью blob:, next/image не нужен
          <img src={photo.preview} alt={t("start.photo.alt")} className={k.photo} />
        ) : (
          <div aria-hidden className={k.photoEmpty}>
            ☺
          </div>
        )}
        <label className={k.photoBtn}>
          {photo ? t("start.photo.other") : t("start.photo.add")}
          <input name="photoFile" type="file" accept="image/*" className="hidden" onChange={(e) => void onPhoto(e)} />
        </label>
      </div>
      {photoNote && <p className={k.warn}>{photoNote}</p>}
    </>
  );
  const langsCard = v3Start && (
    <>
      <BookSetupCard
        packs={packs}
        spoken={spokenValue}
        book={bookValue}
        onPacks={setPacks}
        onSpoken={setSpoken}
        onBook={setBook}
        kkOn={choices.kkOn}
        spokenKkOn={choices.spokenKkOn ?? false}
        voice={v3Start.voice}
        picked
        short={short}
        suggestKz={v3Start.defaults.suggestKz}
        country={regionField ? region : (v3Start.country ?? null)}
        addLangPrice={v3Start.addLangPrice}
        {...(v3Start.anyLangs ? { anyLangs: v3Start.anyLangs } : {})}
      />
      {choices.langChangeOn && (
        <p className={k.small}>
          <strong>{t("start.important")}</strong> {phrase(locale, LANG_LOCK_WARNING)}
        </p>
      )}
    </>
  );
  const titleField = (
    <>
      <label className={k.label}>
        {t("start.title.label")}
        <input
          name="name"
          value={titleValue}
          onChange={(e) => {
            setTitleTouched(true);
            setTitle(e.target.value);
          }}
          maxLength={120}
          className={k.field}
          placeholder={suggestion || t("start.title.ph")}
          autoComplete="off"
        />
        {!titleTouched && suggestion && <span className={k.hint}>{t("start.title.suggested")}</span>}
      </label>
    </>
  );
  const giftField = (
    <>
      <label className={k.label}>
        {t("start.gift")} <span className={k.hint}>{t("start.optional")}</span>
        <input {...bind("giftDate")} type="date" className={`${k.field} min-h-12`} />
      </label>
    </>
  );
  const ownerRow = (
    <>
      {account && !later && (
        <div className="group/owner flex flex-col gap-2">
          <label className={`${k.label} group-has-[:checked]/owner:hidden`}>
            {t("start.email")}
            <input
              type="email"
              name={OWNER_EMAIL}
              inputMode="email"
              autoComplete="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              maxLength={254}
              className={k.field}
              placeholder="name@mail.ru"
              data-testid="start-email"
            />
            <span className={k.hint}>{t("start.email.hint")}</span>
          </label>
          {/* #2080: «Позже» — кнопка на отметке: нажатие до гидрации браузер помнит сам, поле сразу прячется (group-has), форма подхватит его в onEarlyChecks */}
          <label className={`${k.later} relative cursor-pointer has-focus-visible:outline-2 has-focus-visible:outline-offset-2`}>
            <input
              type="checkbox"
              role="button"
              aria-pressed={later}
              name={EMAIL_LATER}
              value="1"
              checked={later}
              onChange={(e) => setLater(e.target.checked)}
              onKeyDown={(e) => {
                if (e.key !== "Enter") return;
                e.preventDefault(); // как у кнопки; иначе Enter в отметке отправил бы форму
                setLater(true);
              }}
              className="absolute inset-0 size-full cursor-pointer opacity-0"
              data-testid="start-email-later"
            />
            {t("start.email.later")}
          </label>
          {google && (
            // S1г: войти через Google до создания книги — черновик формы сохранён, после входа книга сразу станет вашей
            // #2090: кнопка на отметке, как «Позже»: нажатие до гидрации браузер помнит сам, форма подхватит его в onEarlyChecks
            <label className={`${googleButtonClass} relative cursor-pointer has-checked:bg-paper-deep has-focus-visible:outline-2 has-focus-visible:outline-offset-2`}>
              <input
                ref={googleRef}
                type="checkbox"
                role="button"
                name={GOOGLE_EARLY}
                value="1"
                autoComplete="off"
                checked={false}
                onChange={goGoogle}
                onKeyDown={(e) => {
                  if (e.key !== "Enter") return;
                  e.preventDefault(); // как у кнопки; иначе Enter в отметке отправил бы форму
                  goGoogle();
                }}
                className="absolute inset-0 size-full cursor-pointer opacity-0"
                data-testid="start-google"
              />
              <GoogleLabel text={t("google.signIn")} />
            </label>
          )}
        </div>
      )}
      {signedIn && (
        <p className={k.small} data-testid="start-signed-in">
          {t("start.signedIn")}
        </p>
      )}
      {account && later && (
        <p className={k.small} data-testid="start-email-skipped">
          {t("start.email.skipped")}{" "}
          <button type="button" onClick={() => setLater(false)} className={k.inlineBtn}>
            {t("start.email.now")}
          </button>
        </p>
      )}
    </>
  );

  return (
    <form ref={formRef} onSubmit={(e) => void onSubmit(e)} onChange={draft.save} className="flex flex-col gap-6" data-start="v2">
      {invite && <input type="hidden" name="invite" value={invite} />}
      {payer && <input type="hidden" name="payer" value={payer} />}
      {person && <input type="hidden" name="person" value={person} />}
      {org && <input type="hidden" name="org" value={org} />}
      {link && <input type="hidden" name="link" value={link} />}
      {linkTicket && <input type="hidden" name="linkTicket" value={linkTicket} />}

      {short ? (
        <>
          <Step n={1} k={k} title={t("start.block.who")}>
            {nameField}
            {nameKoField}
            <GenderChoice value={gender} onChange={setGender} />
            {regionRow}
          </Step>
          <Step n={2} k={k} title={t("start.block.book")}>
            {ownerRow}
            {langsCard}
            {titleField}
          </Step>
          {/* необязательное — одной строкой; ошибка в годе сама раскрывает блок, иначе браузер молча не отправит форму */}
          <details ref={moreRef} open={moreOpen} onInvalidCapture={openMore} className="rounded-card-v3 border border-line bg-linen px-5 sm:px-6" data-testid="start-more">
            <summary className="min-h-12 cursor-pointer py-3 font-semibold text-walnut">
              {t("start.short.more")} <span className={k.hint}>{t("start.optional")}</span>
            </summary>
            <div className="flex flex-col gap-4 pt-2 pb-5">
              {yearFields}
              {photoRow}
              {giftField}
            </div>
          </details>
        </>
      ) : (
        <>
        <Step n={n.who} k={k} title={t("start.block.who")}>
          {nameField}
          <GenderChoice value={gender} onChange={setGender} />
          {yearFields}
          {regionRow}
          {nameKoField}
          {photoRow}
        </Step>

        {v3Start ? (
          <fieldset className="flex min-w-0 flex-col gap-3" data-start-v3="card">
            <Legend n={n.langs} k={k}>
              {t("start.block.langs")}
            </Legend>
            {langsCard}
          </fieldset>
        ) : (
        <Step n={n.langs} k={k} title={t("start.block.langs")}>
          <div className="flex flex-col gap-2" role="group" aria-label={t("start.family")}>
            <p className="text-ink-soft">
              {t("start.family")} <span className={k.hint}>{t("start.family.hint")}</span>
            </p>
            {packChoices(choices.spokenKkOn).map((c) => (
              <label key={c.id} className={k.box}>
                <input type="checkbox" name="packs" value={c.id} checked={packs.includes(c.id)} onChange={() => toggle(c.id)} className={k.mark} />
                <span>{phrase(locale, c.label)}</span>
              </label>
            ))}
            <label className={k.box}>
              <input type="checkbox" name="packs" value="general" checked={general} onChange={toggleGeneral} className={k.mark} />
              <span>
                {phrase(locale, GENERAL_CHOICE.label)}
                <span className={k.hintBlock}>{phrase(locale, GENERAL_CHOICE.hint)}</span>
              </span>
            </label>
          </div>

          <p className={k.summary} aria-live="polite" data-testid="start-summary">
            {(({ spoken: s, book: b }) => t("start.summary", { spoken: phrase(locale, s), book: phrase(locale, b) }))(startSummaryParts(spokenValue, bookValue))}
          </p>

          <Radios name="spoken" title={t("start.spoken.title")} options={spokenOpts} value={spokenValue} onChange={setSpoken} k={k} />
          <Radios name="book" title={t("start.book.title")} options={bookOpts} value={bookValue} onChange={setBook} k={k} />
          {choices.langChangeOn && (
            <p className={k.small}>
              <strong>{t("start.important")}</strong> {phrase(locale, LANG_LOCK_WARNING)}
            </p>
          )}
        </Step>
        )}

        <Step n={n.book} k={k} title={t("start.block.book")}>
          {titleField}
          {giftField}
          {ownerRow}
        </Step>
        </>
      )}

      {/* #577: галочка согласия; без неё «Создать книгу» недоступна */}
      <ConsentCheck checked={agreed} onChange={setAgreed} from={from} gender={gender} />
      {/* I1: текст согласия — юридический, пока только по-русски; на другом языке — пометка об этом */}
      {locale !== "ru" && t("start.consent.ruOnly") && <p className={k.ruOnly}>{t("start.consent.ruOnly")}</p>}

      {error && <FailNote text={error} className={k.error} />}
      {/* запрос не прерываем: повтор завёл бы вторую книгу (#2076) */}
      <SlowNote busy={busy} className={k.small} />
      <button
        type="submit"
        disabled={busy || !agreed}
        aria-busy={busy || undefined}
        aria-describedby={!agreed ? "consent-hint" : undefined}
        className={k.submit}
      >
        {busy ? t("start.submitting") : t("start.submit")}
      </button>
      {!agreed && <ConsentHint id="consent-hint" />}
    </form>
  );
}
