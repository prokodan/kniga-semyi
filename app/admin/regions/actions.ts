"use server";
// А5-1 (флаг staff_v1): регион по умолчанию по стране — правка region_defaults (страна → регион) только из активных регионов
// реестра. Право platform_manage (суперадмин). Только данные: куда смотрит регион (база, бакеты, ключи) — окружение.
// Каждая правка — строка в бот (обезличенно: страна и регион). Применяется к НОВЫМ семьям; старые — «Перевезти семью» (А6).
import { revalidatePath } from "next/cache";
import { platformStore } from "@/lib/db/staff";
import { resetRegionDefaultsCache } from "@/lib/db/regions";
import { regionOptions } from "@/lib/family-region";
import { countryGateOn } from "@/lib/regions/country-gate-server";
import { envLabel, sendAccessAlert } from "@/lib/privacy/server";
import { activeRegions } from "@/lib/regions";
import { backWith, superAction } from "../_lib/super";

const PATH = "/admin/regions";

export async function setRegionDefaultAction(fd: FormData) {
  await superAction(PATH, { action: "platform_manage" });
  const country = String(fd.get("country") ?? "").trim().toUpperCase();
  const region = String(fd.get("region") ?? "").trim();
  if (!regionOptions(countryGateOn()).some((o) => o.id === country)) backWith(PATH, "err", "Неизвестная страна.", "defaults");
  if (!activeRegions().some((r) => r.id === region)) backWith(PATH, "err", "Можно выбрать только работающий регион.", "defaults");
  const store = platformStore();
  if (!store) backWith(PATH, "err", "Хранилище суперадминки не настроено (нужен DATABASE_URL).", "defaults");
  await store.setRegionDefault(country, region, new Date().toISOString());
  resetRegionDefaultsCache();
  await sendAccessAlert(`🌍 Суперадминка (${envLabel()}): новые семьи из ${country} → регион ${region}`).catch(() => undefined);
  revalidatePath(PATH);
  backWith(PATH, "ok", `Новые семьи из ${country} — в регион ${region}. Другие экземпляры сервера подхватят в течение минуты.`, "defaults");
}
