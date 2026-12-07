import { z } from "zod";
import { giveConsent, isAgreed } from "@/lib/consent";
import { getFamilyStore } from "@/lib/db/access";
import { env } from "@/lib/env";
import { parseRegion } from "@/lib/family-region";
import { flag } from "@/lib/flags";
import { isInviteTicket, type InviteFormFlag } from "@/lib/flags/invite";
import { newFamilyLabs } from "@/lib/flags/presets";
import { parseStartChoices, StartChoiceError } from "@/lib/interview/start-choices";
import { errorResponse, ok } from "../_family/http";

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
// Приглашение команды (решение Данила 01.12): invite — билет из формы /start?invite= (HMAC от TEAM_INVITE_SECRET).
// Верный → флаги казахского и смены языков включены этой семье, семье пишутся labs = newFamilyLabs("family"). Неверный / нет — как без него.
// Чат 2A (07.12): «новая v2+» — единственная версия: семья по приглашению всегда получает labs = newFamilyLabs("family")
// (снимок «новой v2+», lib/flags/presets.ts); app_settings invite_mode больше не читается. Семья без приглашения — без
// labs: флаги v2+ у неё включены по умолчанию (lib/flags/core.ts).
// #577: consent=1 — галочка согласия на /start → строка family_consents (method start,
// версии документов). Без галочки семья создаётся как раньше (скрипты, старые клиенты), а согласие спросит запасной экран.
// Ответ 201: { familyId, storytellerId, token, url: "/f/<token>", consent? }.
export async function POST(req: Request) {
  try {
    const form = await req.formData();
    const get = (k: string) => {
      const v = form.get(k);
      return typeof v === "string" ? v : undefined;
    };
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
        langs = parseStartChoices({ packs, spoken: get("spoken"), book: get("book") }, on("lang_kk"), on("spoken_kk"));
      } catch (e) {
        if (e instanceof StartChoiceError) return ok({ error: "bad_request", message: e.message }, 400);
        throw e;
      }
    }

    // флаг family_region: страна рассказчика с /start; без флага поле игнорируется, region не пишем (колонки может ещё не быть)
    const region = flag("family_region") ? parseRegion(get("region")) : null;
    if (region === "invalid") return ok({ error: "bad_request", message: "Выберите страну из списка" }, 400);

    let photo: { bytes: Uint8Array; contentType: string } | null = null;
    const file = form.get("photo");
    if (file && typeof file !== "string" && file.size > 0) {
      if (!file.type.startsWith("image/")) return ok({ error: "bad_request", message: "Фото должно быть картинкой" }, 400);
      if (file.size > MAX_PHOTO_BYTES) return ok({ error: "bad_request", message: "Фото слишком большое — выберите другое" }, 413);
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
      ...(invited ? { labs: newFamilyLabs("family") } : {}),
      ...(region ? { region } : {}),
    });
    // согласие не записалось (база не ответила) — книга уже создана, согласие спросит запасной экран перед записью
    let consent = false;
    if (isAgreed(get("consent"))) {
      consent = await giveConsent(family.id, storyteller.id, "start").then(
        () => true,
        (e: unknown) => (console.error("[families] согласие:", e instanceof Error ? e.message : e), false),
      );
    }
    return ok({ familyId: family.id, storytellerId: storyteller.id, token: family.access_token, url: `/f/${family.access_token}`, ...(consent ? { consent } : {}) }, 201);
  } catch (e) {
    return errorResponse(e);
  }
}
