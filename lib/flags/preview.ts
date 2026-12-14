import "server-only";
// Д6c: предпросмотр design_v3 в браузере сотрудника. Только экраны: письма (lib/mail) и сборка PDF (lib/book) зовут flag()
// без предпросмотра — сюда не ходят, даже когда действие запустил сотрудник с cookie.
import { cookies } from "next/headers";
import { unstable_rethrow } from "next/navigation";
import { cache } from "react";
import { flag } from ".";
import { PREVIEW_COOKIE, previewSecret, readPreview, type Preview } from "./preview-cookie";

/** Действующий предпросмотр этого запроса или null. Читаем один раз на запрос. */
export const currentPreview = cache(async (): Promise<Preview | null> => {
  try {
    const jar = await cookies();
    return readPreview(previewSecret(), jar.get(PREVIEW_COOKIE)?.value);
  } catch (e) {
    unstable_rethrow(e); // сигналы Next (динамический рендер) не глотаем
    return null; // вне запроса cookie нет
  }
});

/** design_v3 на экране без семьи: окружение или предпросмотр сотрудника. */
export async function designV3(): Promise<boolean> {
  return flag("design_v3", { preview: (await currentPreview())?.flags });
}

/**
 * design_v3 на экране семьи по ссылке: окружение, `families.labs` или предпросмотр сотрудника. Каркас такого экрана сам
 * ставит data-design="v3".
 */
export async function designV3For(family: { id: string; labs?: readonly string[] | null }): Promise<boolean> {
  return flag("design_v3", { familyId: family.id, labs: family.labs, preview: (await currentPreview())?.flags });
}
