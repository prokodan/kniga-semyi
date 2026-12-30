import { z } from "zod";
import { CENTER_REGION, parseRegion } from "@/lib/family-region";
import { flag } from "@/lib/flags";
import { readAnswers, readIdem, screenSpoken, tabletEntry } from "@/lib/centers/start";
import { CenterBookError } from "@/lib/db/centers/types";
import { RepeatGoneError } from "@/lib/db/family/repeat";
import { translate } from "@/lib/i18n/translate";
import { countryRefusal, refusalStatus } from "@/lib/regions/country-gate";
import { countryGateOn } from "@/lib/regions/country-gate-server";
import { setCurrentVolunteer } from "../_lib/session";
import { getKioskStore, KioskError } from "../_lib/store";
import { kioskError, ok, requireKioskApi } from "../_lib/http";

export const dynamic = "force-dynamic";

const MAX_PHOTO_BYTES = 4 * 1024 * 1024; // браузер ужимает фото до ~300 КБ
const thisYear = new Date().getFullYear();

const optionalText = (max: number) =>
  z
    .string()
    .trim()
    .max(max)
    .optional()
    .transform((v) => (v ? v : null));

const Fields = z.object({
  name: z.string().trim().min(1, "Как зовут старейшину?").max(120),
  nameKo: optionalText(120),
  birthYear: z
    .string()
    .trim()
    .optional()
    .transform((v) => (v ? Number(v) : null))
    .pipe(z.number().int().min(1900).max(thisYear).nullable()),
  birthPlace: optionalText(160),
  volunteerId: optionalText(80),
  volunteerName: optionalText(80),
  /** #728 (флаг storyteller_gender у новой семьи): «Пол рассказчика» — f | m, необязательно */
  storytellerGender: z.enum(["f", "m"]).optional(),
});

// POST /api/kiosk/families — карточка старейшины (multipart/form-data):
// name, nameKo?, birthYear?, birthPlace?, photo? (image/*), volunteerId? | volunteerName? (новый волонтёр),
// storytellerGender? (f | m — #728), region (страна рассказчика — обязательно с флагом country_gate_v1, без флага не читается).
// Создаёт книгу центра этого планшета (KioskStore.createElder) и рассказчика. Ответ 201: { familyId, storytellerId, volunteerId, url }.
// Ц5 (флаг centers_v1): планшет центра присылает и ответы рассказчика — consent (yes), plan (now | later | center), showStaff и showScreen
// (yes | no), elderId?; волонтёр — тот, чей день открыт. Нет consent=yes — 403, книга не создаётся. Idempotency-Key: повтор — та же книга.
// Чат 2C-7: labs новой семье не пишутся — флагов v2+ нет, языки киоска закрывает правило по источнику (lib/source-rules.ts).
export async function POST(req: Request) {
  try {
    const orgId = await requireKioskApi();
    const form = await req.formData().catch(() => null);
    if (!form) throw new KioskError("bad_request", translate("ru", "api.families.badForm")); // #1744: прислали не форму
    const get = (k: string) => {
      const v = form.get(k);
      return typeof v === "string" ? v : undefined;
    };
    // С1 (флаг country_gate_v1): страна рассказчика — до имён и волонтёра; нет страны — 400, страна закрыта — 403
    const gate = countryGateOn();
    const refusal = gate ? countryRefusal(get("region")) : null;
    if (refusal) {
      // планшет центра говорит по-русски
      const message = translate("ru", refusal === "country_closed" ? "api.families.countryClosed" : "api.families.countryRequired");
      return ok({ error: refusal, message }, refusalStatus(refusal));
    }
    const picked = gate ? parseRegion(get("region"), true) : null;
    const f = Fields.parse({
      name: get("name"),
      nameKo: get("nameKo"),
      birthYear: get("birthYear"),
      birthPlace: get("birthPlace"),
      volunteerId: get("volunteerId"),
      volunteerName: get("volunteerName"),
      storytellerGender: get("storytellerGender") || undefined,
    });

    const tablet = await tabletEntry();
    const answers = tablet ? readAnswers(tablet, get) : undefined;
    if (answers === "consent_required") return ok({ error: answers, message: translate("ru", "cb.kiosk.needConsent") }, 403);
    if (answers === "answers_required") return ok({ error: answers, message: translate("ru", "cb.kiosk.needAnswers") }, 400);

    const store = getKioskStore();
    const volunteer = tablet
      ? await store.getVolunteer(orgId, tablet.volunteerId)
      : f.volunteerId
      ? await store.getVolunteer(orgId, f.volunteerId)
      : f.volunteerName && f.volunteerName.length >= 2
        ? await store.addVolunteer(orgId, f.volunteerName)
        : null;
    if (!volunteer) throw new KioskError("bad_request", "Выберите, кто из волонтёров ведёт запись");

    let photo: { bytes: Uint8Array; contentType: string } | null = null;
    const file = form.get("photo");
    if (file && typeof file !== "string" && file.size > 0) {
      if (!file.type.startsWith("image/")) throw new KioskError("bad_request", "Фото должно быть картинкой");
      if (file.size > MAX_PHOTO_BYTES) throw new KioskError("bad_request", "Фото слишком большое — сделайте снимок ещё раз");
      photo = { bytes: new Uint8Array(await file.arrayBuffer()), contentType: file.type };
    }

    const gender = f.storytellerGender ?? null;
    // чат 2C-1 (флаг family_region): регион семьи киоска — страна центра (константа в lib/family-region.ts), IP не используется
    // С1: с country_gate_v1 решает ответ «Где живёт рассказчик?»
    const region = picked && picked !== "invalid" ? picked : flag("family_region") ? CENTER_REGION : undefined;
    const spokenLangs = answers ? await screenSpoken(orgId) : null;
    const { family, storyteller } = await store.createElder(orgId, {
      ...(spokenLangs ? { spokenLangs } : {}),
      volunteerId: volunteer.id,
      ...(region ? { region } : {}),
      ...(gender ? { gender } : {}),
      name: f.name,
      name_ko: f.nameKo,
      birth_year: f.birthYear,
      birth_place: f.birthPlace,
      photo,
      idem: readIdem(req.headers.get("idempotency-key")), // #2076: и по общему PIN
      ...(answers ? { answers } : {}),
    });
    await setCurrentVolunteer(volunteer.id);
    return ok({ familyId: family.id, storytellerId: storyteller.id, volunteerId: volunteer.id, url: `/kiosk/session/${family.id}` }, 201);
  } catch (e) {
    if (e instanceof CenterBookError && e.code === "balance_empty") return ok({ error: e.code, message: translate("ru", "cb.kiosk.balance") }, 409);
    // #2076: карточку этого ключа уже удалили — экран возьмёт новый ключ
    if (e instanceof RepeatGoneError) return ok({ error: "key_used", message: "Не получилось сохранить карточку. Попробуйте ещё раз." }, 409);
    return kioskError(e);
  }
}
