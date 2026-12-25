import type { Metadata } from "next";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { regionsRouting } from "@/lib/db";
import { isTokenShape } from "@/lib/db/family/types";
import { COUNTRY_PARAMS, SURE_PARAM, connectionCountry, countryStep } from "@/lib/regions/country-gate";
import { countClosedCountry, countryGateOn } from "@/lib/regions/country-gate-server";
import { START_HOP_PARAM, hosts, startRegionUrl } from "@/lib/regions/redirect";
import { accountsOn, authService, currentAccount, googleOn } from "@/lib/auth/server";
import { env } from "@/lib/env";
import { isFamilyRegion, regionFromCountry, regionOptions } from "@/lib/family-region";
import { flag } from "@/lib/flags";
import { rodForMe } from "@/lib/rod/shown";
import { inviteTicket, isTeamInvite, type InviteFormFlag } from "@/lib/flags/invite";
import { geoCountry } from "@/lib/hosting";
import { COMMUNITY_PCT, SECOND_BOOK_PCT } from "@/lib/payments/catalog";
import { newBookOffer } from "@/lib/payments/second-book";
import { paymentsV2 } from "@/lib/payments/server";
import { spokenOnFrom, startDefaultPacks, startDefaultsFor } from "@/lib/interview/start-choices";
import { LANG_EXTRA_KZT } from "@/lib/payments";
import { formatKzt } from "@/lib/payments/plans";
import { orgFor } from "@/lib/community/server";
import { entryLink, goneHref, linkTicket } from "@/lib/centers/entry";
import { LINK_TICKET_PARAM } from "@/lib/regions/link-ticket";
import { centersOn } from "@/lib/centers/on";
import { OrgInviteNote } from "@/components/community/OrgNote";
import { PolicyFooter } from "@/components/legal/PolicyLink";
import { getT } from "@/lib/i18n/server";
import { phrase } from "@/lib/i18n/phrases";
import { LocaleSwitcher } from "@/components/ui/LocaleSwitcher";
import { EntryShellV3 } from "@/app/_ui/EntryShellV3";
import { ENTRY_V3 } from "@/app/_ui/entry-v3";
import { startBackPath } from "./draft";
import { StartFormV2 } from "./StartFormV2";
import { CountryClosed, CountryConfirm, CountryStep, startHref } from "./CountryStep";
import { designV3 } from "@/lib/flags/preview";
import { startVoiceSamples } from "./voice-samples";
import { ALL_BOOK_LANGS, bookLangAllowed } from "@/lib/pipeline/langs";

export async function generateMetadata(): Promise<Metadata> {
  const { t } = await getT();
  return { title: `${t("start.meta.title")} · ${t("brand")}` };
}

// Старт семьи: название книги, рассказчик (имя, годы, фото), дата вручения. ≤ 2 минут с телефона.
// #233: «Кто ваша семья?», язык рассказа, языки книги. #300: «По-казахски» — только с флагом spoken_kk.
// #301: отмечено заранее — по точке входа: ссылка АКНЦ `/start?pack=koryo` — корё-сарам (как сейчас),
// общая ссылка `/start` — ничего, семья выбирает сама; без корё-сарам — и без «우리 이야기» в шапке.
// #235: с древа («Записать историю мамы») приходят ?storyteller=&birthYear=&nameKo=&book= — поля заполнены заранее.
// #416: и ?birthPlace=, ?gender= (если известны). #415: «Укажите пол рассказчика».
// #341: и пакеты / языки этой семьи: ?pack=<слой> (можно несколько), ?spoken=ru,koryo, ?langs=ru,ko — отмечено заранее
// (только варианты анкеты; чужое значение — как без него). Одна ссылка АКНЦ `?pack=koryo` — как было.
// Чат 2C-1 (07.12): форма одна — три пронумерованных блока (`StartFormV2`, решение Данила 01.12); флаги start_v2,
// culture_packs, storyteller_gender, consent_v2 сняты — анкета, пол и галочка согласия есть всегда. Приглашение команды
// `?invite=<TEAM_INVITE_SECRET>` (сверка на сервере; в форму — только билет, не секрет) включает флаги казахского и смены
// языков, даже если окружение их выключает; неверный invite — как без него.
// Чат 2C-1 (флаг family_region): поле «Где живёт рассказчика?» — страна по заголовку хостинга (lib/hosting → geoCountry; нет — KZ).
// Шапка «우리 이야기» — только при входе от АКНЦ (?pack=koryo), на общей ссылке — нет (это текст, без флага).
// А2ж (#1071, ADR 0001 §3.2; regions_v1 + хосты регионов): первый шаг — «Где живёт рассказчик?» (CountryStep) до имени,
// почты и аккаунта; страна другого региона с хостом — 307 на /start хоста региона (?country=…&hop=1), форма — уже там.
// С1 (флаг country_gate_v1): страна спрашивается всегда и до имён: вопрос → при расхождении с IP один мягкий вопрос → форма
// (страна строкой, «Изменить») или экран «В России мы пока не открылись» без полей. Запрет держит сервер: POST /api/families.
// Л1c (флаг start_v3, только вместе с design_v3): блок «Языки и традиции» — карточка «Как будет устроена книга» (BookSetupCard)
// с умолчаниями по точке входа (startDefaultsFor: ссылка АКНЦ / центра — корё-сарам; общая — язык сайта и страна по
// заголовку хостинга) и ▶ образцом голоса из библиотеки; поля формы и POST /api/families те же.
// Д2d (флаг design_v3): вид v3 — каркас EntryShellV3 (тёмный первый блок + светлые формы); шаги, поля, кнопки и их порядок те же.
export default async function StartPage({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const q = await searchParams;
  const { locale, t } = await getT();
  const one = (k: string) => {
    const v = q[k];
    return (Array.isArray(v) ? v[0] : v)?.trim().slice(0, 120) || undefined;
  };
  // #416: с древа — ещё место рождения и пол (?birthPlace=, ?gender=f|m), если они есть в книге
  const g = one("gender");
  const prefill = {
    name: one("book"),
    storytellerName: one("storyteller"),
    birthYear: one("birthYear")?.replace(/\D/g, "").slice(0, 4),
    storytellerNameKo: one("nameKo"),
    birthPlace: one("birthPlace"),
    gender: g === "f" || g === "m" ? g : undefined,
  } as const;
  // И2 (books_nav): обещаем скидку, только если книга выйдет с ней, — и тому, кто начал с главной; флаг выключен — по ?from=, как раньше
  // Ц7 (centers_v1): пришли по ссылке центра — подарок (платит центр) или скидка общины (платит семья). Ссылка в cookie; её нет или она
  // уже не действует (или центры этому человеку не открыты, Ф3: решает entryLink) — так и говорим: обычная платная книга вместо подарка
  // молча не начинается. Флаг выключен — параметр не читаем
  const linkKind = !centersOn() ? null : one("gift") ? "gift" : one("community") ? "community" : null;
  const rawTicket = q[LINK_TICKET_PARAM]; // #1848: билет с хоста другого региона (длиннее one())
  const ticket = typeof rawTicket === "string" ? rawTicket : undefined;
  const link = linkKind ? await entryLink(linkKind, ticket) : null;
  if (linkKind && !link) redirect(goneHref(linkKind));
  if (linkKind === "gift" && !(await currentAccount())) redirect(`/login?next=${encodeURIComponent("/start?gift=1")}`);
  const second = !linkKind && ((await newBookOffer(one("from")))?.discount ?? Boolean(one("from")));
  // #997 (payments_v2): ссылка семьи-плательщика — книга привязывается к нему, цена считает его книги («вторая книга −20 %»)
  const v2 = paymentsV2();
  const payer = v2 ? one("from") : undefined;
  // Р3а (family_tree): с чьей карточки древа начали книгу — уходит в POST /api/families, решает сервер; не id — как без него
  const personId = flag("family_tree") ? one("person") : undefined;
  const person = personId && /^[0-9a-f-]{36}$/i.test(personId) ? personId : undefined;
  // Р5в (rod_v1): пришли по ссылке-приглашению в Род — после привязки книги к почте вернёмся на неё отправить запрос
  const rodToken = (await rodForMe()) ? one("rod") : undefined;
  const rod = rodToken && isTokenShape(rodToken) ? rodToken : undefined;
  const secret = env.teamInviteSecret();
  const invited = isTeamInvite(one("invite"), secret);
  const on = (name: InviteFormFlag) => invited || flag(name);
  // Л3 (#1185, флаг accounts_v1): ссылка-приглашение центра ?center=akcc — книга привяжется к центру (POST /api/families → org),
  // пакет и языки центра отмечены заранее (АКНЦ — корё-сарам: рассказ ru + корё мар, книга RU | KR), страна — страна центра.
  // Неизвестный код или флаг выключен — обычная /start.
  const org = flag("accounts_v1") && !linkKind ? await orgFor(one("center")) : null;
  // Ц7: по ссылке центра традиции и страна центра тоже отмечены заранее — семья может поменять
  const center = org ?? (link ? await orgFor(link.link.org_id) : null);
  const packParams = [...[q.pack].flat(), ...(center?.pack ? [center.pack] : [])].filter((v): v is string => typeof v === "string");
  const spokenOn = spokenOnFrom((f) => (f === "spoken_kk" ? on(f) : flag(f)));
  const initialPacks = [...new Set(packParams.flatMap((p) => startDefaultPacks(p.trim(), spokenOn)))];
  const initialSpoken = one("spoken") ?? null;
  const initialBook = one("langs") ?? null;
  const ko = initialPacks.includes("koryo");
  const from = startBackPath(q);
  // Л2d: spokenKkOn — флаги языков рассказа одним объектом; en / uk — только своими флагами (приглашение их не открывает)
  const choices = { kkOn: on("lang_kk"), spokenKkOn: spokenOn, langChangeOn: on("lang_change"), initialPacks, initialSpoken, initialBook };
  // С1 (флаг country_gate_v1): страна — отдельный шаг до имён и почты, решает ответ; IP только подставляет вариант
  const gate = countryGateOn();
  const near = flag("family_region") || gate ? geoCountry(await headers()) : null;
  const region: { initial: string; fixed?: { label: string; changeHref: string } } | null =
    flag("family_region") || gate ? { initial: center ? center.country : regionFromCountry(near, gate) } : null;
  // #1848: на хост другого региона ссылка общины едет билетом — cookie с её секретом остаётся здесь
  const withTicket = (keep: [string, string][]) => {
    const to = new URLSearchParams(keep);
    const lt = link && linkKind ? linkTicket(linkKind, link) : null;
    if (lt) to.set(LINK_TICKET_PARAM, lt);
    return to;
  };
  const keepParams = (drop: readonly string[]) =>
    Object.entries(q).flatMap(([k, v]) => (drop.includes(k) ? [] : [v].flat().filter((x): x is string => typeof x === "string").map((x) => [k, x] as [string, string])));
  if (region && gate) {
    const keep = keepParams(COUNTRY_PARAMS);
    const sure = one(SURE_PARAM) === "1";
    // пришли с другого хоста (hop) — страну там уже спросили и подтвердили
    const step = countryStep({ answer: one("country"), sure: sure || Boolean(one(START_HOP_PARAM)), near: connectionCountry(near) });
    if (step.kind !== "form") {
      if (step.kind === "closed") await countClosedCountry(step.country);
      const closed = step.kind === "closed";
      const title = t(closed ? "start.closed.title" : "start.title");
      const lead = closed ? undefined : t("start.countryLead");
      const v3 = await designV3();
      const body =
        step.kind === "closed" ? (
          <CountryClosed keep={keep} v3={v3} />
        ) : step.kind === "confirm" ? (
          <CountryConfirm country={step.country} keep={keep} v3={v3} />
        ) : (
          <CountryStep initial={region.initial} keep={keep} v3={v3} gate />
        );
      const footer = <PolicyFooter from={startBackPath(q)} label={t("policy.link")} />;
      if (v3) {
        return (
          <EntryShellV3 eyebrow={t("brand")} title={title} lead={lead}>
            {body}
            {footer}
          </EntryShellV3>
        );
      }
      return (
        <main className="mx-auto flex max-w-xl flex-col gap-6 px-5 py-10">
          <header className="flex flex-col gap-2">
            <div className="flex items-center justify-between gap-3">
              <p className="text-sm tracking-widest text-muted uppercase">{t("brand")}</p>
              <LocaleSwitcher />
            </div>
            <h1 className="font-serif text-3xl leading-tight">{title}</h1>
            {lead && <p className="text-ink-soft">{lead}</p>}
          </header>
          {body}
          {footer}
        </main>
      );
    }
    // Ц7: подарок живёт там же, где книги центра, — на другой хост не уводим (§3.8)
    const there = linkKind === "gift" ? null : await startRegionUrl(step.country, withTicket(keep));
    if (there) redirect(there);
    region.initial = step.country;
    region.fixed = { label: phrase(locale, regionOptions(true).find((o) => o.id === step.country)?.label ?? step.country), changeHref: startHref(keep) };
  }
  // #1071: шаг 0 — страна до всего остального; другой регион с хостом — туда (до создания аккаунта и книги)
  if (region && !gate && regionsRouting() && hosts().size > 0) {
    const country = (one("country") ?? center?.country)?.toUpperCase(); // Л3: по ссылке центра страна известна — шаг страны не нужен
    const keep = keepParams(["country"]);
    if (!isFamilyRegion(country)) {
      if (await designV3()) {
        return (
          <EntryShellV3 eyebrow={t("brand")} title={t("start.title")} lead={t("start.countryLead")}>
            <CountryStep initial={region.initial} keep={keep} v3 />
            <PolicyFooter from={startBackPath(q)} label={t("policy.link")} />
          </EntryShellV3>
        );
      }
      return (
        <main className="mx-auto flex max-w-xl flex-col gap-6 px-5 py-10">
          <header className="flex flex-col gap-2">
            <p className="text-sm tracking-widest text-muted uppercase">{t("brand")}</p>
            <h1 className="font-serif text-3xl leading-tight">{t("start.title")}</h1>
            <p className="text-ink-soft">{t("start.countryLead")}</p>
          </header>
          <CountryStep initial={region.initial} keep={keep} />
          <PolicyFooter from={startBackPath(q)} label={t("policy.link")} />
        </main>
      );
    }
    const there = linkKind === "gift" ? null : await startRegionUrl(country, withTicket(keep));
    if (there) redirect(there);
    region.initial = country; // уже пришли с другого хоста (hop) — второй раз не уводим: петли нет
  }
  // S1б (флаг accounts_v1): поле «Ваша почта» — только если вход настроен (иначе кода не отправить)
  const account = accountsOn() && authService().ok;
  // Ф1: уже вошли — шаг почты не нужен, книга сразу привяжется к аккаунту (POST /api/families)
  const signedIn = account ? Boolean(await currentAccount()) : false;
  // S1г: «Войти через Google» — только при заданных GOOGLE_CLIENT_ID и GOOGLE_CLIENT_SECRET
  const google = account && !signedIn && googleOn();
  const v3 = await designV3();
  const entryCountry = center?.country ?? region?.initial ?? geoCountry(await headers());
  const v3Start =
    v3 && flag("start_v3")
      ? {
          defaults: startDefaultsFor(
            { packs: initialPacks, locale, country: entryCountry },
            // #1288 (решение Данила 18.12): с book_any_lang — книга на языке интерфейса (kk, uk, en, ko)
            { kkOn: choices.kkOn, spokenKkOn: choices.spokenKkOn, anyOn: flag("book_any_lang"), trOn: flag("lang_tr") },
          ),
          country: entryCountry,
          short: flag("start_short"),
          voice: await startVoiceSamples(),
          addLangPrice: formatKzt(LANG_EXTRA_KZT),
          // Л2c (флаг book_any_lang): лист «Книга для внуков» — любые 1–2 языка из реестра (слой book ≥ beta)
          ...(flag("book_any_lang") ? { anyLangs: ALL_BOOK_LANGS.filter((l) => bookLangAllowed(l, { kk: choices.kkOn, any: true, tr: flag("lang_tr") })) } : {}),
        }
      : undefined;
  const linkNote = link && linkKind && (
    <p className="rounded-card border border-gold bg-paper-deep px-4 py-3 text-ink-soft in-data-[design=v3]:rounded-card-v3 in-data-[design=v3]:bg-linen in-data-[design=v3]:text-walnut" data-testid="link-note" data-link={linkKind}>
      {t(`cm.s.${linkKind}`, { center: link.link.orgName, pct: COMMUNITY_PCT })}
    </p>
  );
  const form = (
    <StartFormV2
      prefill={prefill}
      choices={choices}
      region={region}
      invite={invited && secret ? inviteTicket(secret) : undefined}
      from={from}
      account={account}
      signedIn={signedIn}
      google={google}
      payer={payer}
      person={person}
      rod={rod}
      org={org?.ref}
      link={linkKind ?? undefined}
      linkTicket={link ? ticket : undefined}
      v3Start={v3Start}
    />
  );
  if (v3) {
    return (
      <EntryShellV3
        eyebrow={ko ? `${t("brand")} · 우리 이야기` : t("brand")}
        title={t("start.title")}
        lead={t("start.lead")}
        hero={invited && <p className={ENTRY_V3.heroHint}>{t("start.invited")}</p>}
      >
        {org && <OrgInviteNote org={org} />}
        {linkNote}
        {second && <p className={ENTRY_V3.noteGold}>{t(v2 ? "start.secondBookV2" : "start.secondBook", { pct: SECOND_BOOK_PCT })}</p>}
        {form}
        <PolicyFooter from={from} label={t("policy.link")} />
      </EntryShellV3>
    );
  }
  return (
    <main className="mx-auto flex max-w-xl flex-col gap-6 px-5 py-10">
      <header className="flex flex-col gap-2">
        <div className="flex items-center justify-between gap-3">
          <p className="text-sm tracking-widest text-muted uppercase">{ko ? `${t("brand")} · 우리 이야기` : t("brand")}</p>
          <LocaleSwitcher />
        </div>
        <h1 className="font-serif text-3xl leading-tight">{t("start.title")}</h1>
        <p className="text-ink-soft">{t("start.lead")}</p>
        {invited && <p className="text-sm text-muted">{t("start.invited")}</p>}
        {org && <OrgInviteNote org={org} />}
        {linkNote}
        {second && (
          <p className="rounded-card border border-gold bg-paper-deep px-4 py-3 text-ink-soft">
            {t(v2 ? "start.secondBookV2" : "start.secondBook", { pct: SECOND_BOOK_PCT })}
          </p>
        )}
      </header>
      {form}
      <PolicyFooter from={from} label={t("policy.link")} />
    </main>
  );
}
