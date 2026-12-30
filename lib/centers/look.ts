import "server-only";
// Ц2: какой кабинет показать. Новый (разделы, роли, «Центр: …») — с флагом centers_v1 и таблицами центров; они читаются только через
// DATABASE_URL, и без них остаётся прежний кабинет АКНЦ по общему PIN. Новый кабинет всегда v3; прежний — как решает design_v3.
// Ф3 (закрытый показ, §20): новый — только тому, кому центры показаны; АКНЦ, пока его не перевели, и все остальные видят прежний (centerSide).
import { cache } from "react";
import { centerSide } from "@/lib/authz/server";
import { centerStore } from "@/lib/db/centers";
import { designV3 } from "@/lib/flags/preview";

export const cabinetShown = cache(async (): Promise<boolean> => centerStore() !== null && (await centerSide("center")).on);
export const cabinetV3 = async (): Promise<boolean> => (await cabinetShown()) || (await designV3());
