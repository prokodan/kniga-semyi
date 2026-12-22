import { z } from "zod";
import { giveConsent, isAgreed } from "@/lib/consent";
import { getFamilyStore } from "@/lib/db/access";
import { env } from "@/lib/env";
import { parseRegion } from "@/lib/family-region";
import { countryRefusal, refusalStatus } from "@/lib/regions/country-gate";
import { countryGateOn } from "@/lib/regions/country-gate-server";
import { orgByRef } from "@/lib/community/orgs";
import { linkFamilyToOrg } from "@/lib/community/server";
import { flag } from "@/lib/flags";
import { isInviteTicket, type InviteFormFlag } from "@/lib/flags/invite";
import { parseStartChoices, spokenOnFrom, StartChoiceError } from "@/lib/interview/start-choices";
import { startChoiceMessage } from "@/lib/book/start-errors";
import { linkPayer, paymentsV2 } from "@/lib/payments/server";
import { errorResponse, ok, requireFamily } from "../_family/http";
import { runInRegion } from "@/lib/db/region-scope";
import { startRegionUrl } from "@/lib/regions/redirect";
import { currentAccount } from "@/lib/auth/server";
import { reportServerError } from "@/lib/observability/server";
import { apiT } from "@/app/api/_lib/t";
import { linkNewBook } from "@/lib/tree/family-layer";

export const dynamic = "force-dynamic";

const MAX_PHOTO_BYTES = 4 * 1024 * 1024; // браузер ужимает фото до ~300 КБ; запас под лимит тела Vercel
const thisYear = new Date().getFullYear();

const optionalText = (max: number) =>
  z
    .string()
    .trim()
    .max(max)
    .optional()
    .transform((v) => (v ? v : null));

const Fields = z.object({
  name: z.string().trim().min(1, "Назовите книгу").max(120),
  storytellerName: z.string().trim().min(1, "Как зовут рассказчика?").max(120),
  storytellerNameKo: optionalText(120),
  birthYear: z
    .string()
    .trim()
    .optional()
    .transform((v) => (v ? Number(v) : null))
    .pipe(z.number().int().min(1900).max(thisYear).nullable()),
  birthPlace: optionalText(160),
  giftDate: z
    .string()
    .trim()
    .optional()
    .transform((v) => (v ? v : null))
    .pipe(z.string().regex(/^\d{4}-\d{2}-\d{2}$/).nullable()),
  contact: optionalText(160),
  /** #415: «Укажите пол рассказчика» — f | m */
  storytellerGender: z
    .enum(["f", "m"])
    .optional()
    .catch(undefined),
});

// POST /api/families — создать книгу семьи и рассказчика. multipart/form-data:
// name, storytellerName, storytellerNameKo?, birthYear?, birthPlace?, giftDate? (YYYY-MM-DD), contact?, photo? (image/*),
// storytellerGender? (f | m, #415).
// #233: packs (несколько: koryo | kz | ua | general), spoken (ru,koryo | ru | ru,kk | kk),
// book (ru,ko | ru,kk | ru) → families.culture_packs / book_langs, storytellers.spoken_langs. Анкеты нет (скрипты, старые
// клиенты) — семья получает умолчания базы. Чат 2C-1 (07.12): флаги culture_packs / storyteller_gender / consent_v2 сняты.
// Чат 2C-1 (флаг family_region): region (KZ | RU | KG | UZ | KR | ZZ — «другая страна») → families.region; без флага не читается.
// С1 (флаг country_gate_v1): region обязателен, в списке ещё TR, UA, US, DE, EU; Россия — 403 country_closed, книга не создаётся.
// Приглашение команды (решение Данила 01.12): invite — билет из формы /start?invite= (HMAC от TEAM_INVITE_SECRET).
// Верный → флаги казахского и смены языков включены этой семье на форме. Неверный / нет — как без него.
// Чат 2C-7: labs новой семье не пишутся (снимков режимов больше нет) — ни по приглашению, ни без него.
// #577: consent=1 — галочка согласия на /start → строка family_consents (method start,
// версии документов). Без галочки семья создаётся как раньше (скрипты, старые клиенты), а согласие спросит запасной экран.
// #997 (флаг payments_v2): payer — ссылка семьи-плательщика («Записать книгу для ещё одного родственника»): книга привязывается к нему.
// Ф1 (accounts_v1): есть сессия аккаунта — создатель сразу владелец (owner: claimed | already | has_owner | reserved).
// Р3а (family_tree): person — id человека древа, с карточки которого нажали «Записать историю …». Скрепка «человек древа =
// рассказчик новой книги» — только если у обеих книг один владелец: сверяет сервер (linkNewBook), полю и from не верим.
// Ответ 201: { familyId, storytellerId, token, url: "/f/<token>", consent?, owner? }.
export async function POST(req: Request) {
  try {
    const form = await req.formData().catch(() => null);
    if (!form) return ok({ error: "bad_request", message: (await apiT())("api.families.badForm") }, 400); // #1744: прислали не форму
    const get = (k: string) => {
      const v = form.get(k);
      return typeof v === "string" ? v : undefined;
    };
    // С1 (флаг country_gate_v1): страна рассказчика — до имён и всего остального. Одна проверка на все входы: обычный старт,
    // приглашение (invite, org), вторая книга (payer) и прямой запрос. Нет страны — 400, страна закрыта — 403; поля не читаем.
    const gate = countryGateOn();
    const refusal = gate ? countryRefusal(get("region")) : null;
    if (refusal) {
      const t = await apiT();
      return ok({ error: refusal, message: t(refusal === "country_closed" ? "api.families.countryClosed" : "api.families.countryRequired") }, refusalStatus(refusal));
    }
    const f = Fields.parse({
      name: get("name"),
      storytellerName: get("storytellerName"),
      storytellerNameKo: get("storytellerNameKo"),
      birthYear: get("birthYear"),
      birthPlace: get("birthPlace"),
      giftDate: get("giftDate"),
      contact: get("contact"),
      storytellerGender: get("storytellerGender"),
    });

    // приглашение команды: флаги казахского и смены языков включены этой семье, даже если окружение их выключает (прод)
    const invited = isInviteTicket(get("invite"), env.teamInviteSecret());
    const on = (name: InviteFormFlag) => invited || flag(name);

    let langs: ReturnType<typeof parseStartChoices> | undefined;
    const packs = form.getAll("packs").filter((v): v is string => typeof v === "string");
    // анкеты нет (старая форма, скрипты, e2e без выбора) — умолчания базы, как сейчас
    if (packs.length > 0 || form.has("spoken") || form.has("book")) {
      try {
        // Л2d: + spoken_en / spoken_uk; Л3a (#1321, флаг book_any_lang): любые 1–2 языка книги из реестра, первый — основной
        langs = parseStartChoices(
          { packs, spoken: get("spoken"), book: get("book") },
          on("lang_kk"),
          spokenOnFrom((f) => (f === "spoken_kk" ? on(f) : flag(f))),
          flag("book_any_lang"),
          flag("lang_tr"), // ТР1: турецкий язык книги — только с lang_tr
        );
      } catch (e) {
        if (e instanceof StartChoiceError) return ok({ error: "bad_request", message: startChoiceMessage(e.message, await apiT()) }, 400); // Л5b (#1363)
        throw e;
      }
    }

    // флаг family_region: страна рассказчика с /start; без флага поле игнорируется, region не пишем (колонки может ещё не быть)
    // Л3 (#1185, флаг accounts_v1): книга по ссылке-приглашению центра (org — код центра, /start?center=akcc) — страна центра,
    // если человек не выбрал другую (поле страны есть только с family_region); неизвестный код или флаг выключен — как без него
    const org = flag("accounts_v1") ? orgByRef(get("org")) : null;
    const picked = flag("family_region") || gate ? parseRegion(get("region"), gate) : null;
    if (picked === "invalid") return ok({ error: "bad_request", message: (await apiT())("api.families.country") }, 400);
    const region = picked ?? (org ? org.country : null);
    // А2ж (#1071, regions_v1 + хост региона): книга страны другого региона здесь не создаётся — первичный сбор идёт сразу
    // в регионе (ADR 0001 §3.2). Обычно до этого не доходит: шаг 0 /start уже увёл на хост региона.
    const there = region ? await startRegionUrl(region, new URLSearchParams()) : null;
    if (there) return ok({ error: "other_region", redirect: there, message: (await apiT())("api.families.otherRegion") }, 409);

    let photo: { bytes: Uint8Array; contentType: string } | null = null;
    const file = form.get("photo");
    if (file && typeof file !== "string" && file.size > 0) {
      if (!file.type.startsWith("image/")) return ok({ error: "bad_request", message: (await apiT())("api.families.photoType") }, 400);
      if (file.size > MAX_PHOTO_BYTES) return ok({ error: "bad_request", message: (await apiT())("api.families.photoSize") }, 413);
      photo = { bytes: new Uint8Array(await file.arrayBuffer()), contentType: file.type };
    }

    const { family, storyteller } = await getFamilyStore().createFamily({
      name: f.name,
      gift_date: f.giftDate,
      contact: f.contact,
      storyteller: {
        name: f.storytellerName,
        name_ko: f.storytellerNameKo,
        birth_year: f.birthYear,
        birth_place: f.birthPlace,
        // #415: пишем колонку только с выбранным полом
        ...(f.storytellerGender ? { gender: f.storytellerGender } : {}),
      },
      photo,
      ...(langs ? { langs } : {}),
      ...(region ? { region } : {}),
    });
    // #997 (payments_v2): книга «для ещё одного родственника» — привязать к плательщику по его ссылке (/start?from=<ссылка>);
    // чужая / неверная ссылка и сбой книгу не мешают создать — просто без связи
    const payer = get("payer")?.trim();
    if (payer && paymentsV2()) {
      // А2г-2: ссылка плательщика ищется в своей области — регион запроса остаётся регионом новой семьи (связь пишется к ней)
      const payerView = await runInRegion(null, () => requireFamily(payer, "pay")).catch(() => null);
      if (payerView) await linkPayer(family.id, payerView.family.id).catch(() => false);
    }
    // Л3: связь с центром — для счётчика в кабинете центра и кода общины в оплате; сбой книгу не мешает создать
    if (org) await linkFamilyToOrg(family.id, org.ref);
    // Ф1 (staging 11.12, флаг accounts_v1): книгу создаёт вошедший пользователь — он владелец сразу, без почты и второго кода.
    // Сбой привязки книгу не мешает создать: на странице книги останется «Сделать меня владельцем».
    let owner: string | null = null;
    const me = await currentAccount().catch(() => null);
    if (me) owner = await me.service.claimForSession(me, family.id).catch((e: unknown) => (console.error("[families] владелец:", e instanceof Error ? e.message : e), reportServerError(e, "families-owner", { route: "/api/families" }), null));
    // Р3а (флаг family_tree): правило А — после владельца. Сбой книгу не мешает создать: людей можно связать руками.
    // claimed | already — владелец новой книги этот аккаунт; обе книги linkNewBook ещё раз ищет среди его книг
    if (me && (owner === "claimed" || owner === "already")) {
      await linkNewBook(me, { personId: get("person")?.trim(), familyId: family.id, storytellerId: storyteller.id }).catch((e: unknown) => (console.error("[families] скрепка:", e instanceof Error ? e.message : e), reportServerError(e, "families-link", { route: "/api/families" })));
    }
    // согласие не записалось (база не ответила) — книга уже создана, согласие спросит запасной экран перед записью
    let consent = false;
    if (isAgreed(get("consent"))) {
      consent = await giveConsent(family.id, storyteller.id, "start").then(
        () => true,
        (e: unknown) => (console.error("[families] согласие:", e instanceof Error ? e.message : e), reportServerError(e, "families-consent", { route: "/api/families" }), false),
      );
    }
    return ok(
      { familyId: family.id, storytellerId: storyteller.id, token: family.access_token, url: `/f/${family.access_token}`, ...(consent ? { consent } : {}), ...(owner ? { owner } : {}) },
      201,
    );
  } catch (e) {
    return errorResponse(e);
  }
}
