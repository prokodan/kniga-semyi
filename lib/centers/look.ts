import "server-only";
// Ц2: какой кабинет показать. Новый (разделы, роли, «Центр: …») — с флагом centers_v1 и таблицами центров; они читаются только через
// DATABASE_URL, и без них остаётся прежний кабинет АКНЦ по общему PIN. Новый кабинет всегда v3; прежний — как решает design_v3.
import { centerStore } from "@/lib/db/centers";
import { designV3 } from "@/lib/flags/preview";
import { centersOn } from "./on";

export const cabinetOn = (): boolean => centersOn() && centerStore() !== null;
export const cabinetV3 = async (): Promise<boolean> => cabinetOn() || (await designV3());
