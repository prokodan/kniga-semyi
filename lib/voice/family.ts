import "server-only";
// #572: семья по токену ссылки — для озвучки нужен только id, без историй и рассказчиков. Чат 2C-7: озвучка вопросов у всех.
import { familyRefByToken, isTokenShape } from "@/lib/db/access";

export interface VoiceFamily {
  id: string;
  labs: string[] | null;
}

export async function voiceFamily(token: string | null | undefined): Promise<VoiceFamily | null> {
  if (!token || !isTokenShape(token)) return null;
  // А1б: по хэшу ссылки (lib/db/tokens.ts)
  return familyRefByToken(token).catch(() => null);
}

/** Семья найдена — озвучка ей доступна (чат 2C-7: флага question_voice больше нет). Не найдена — голос браузера. */
export function voiceOn(family: VoiceFamily | null): family is VoiceFamily {
  return Boolean(family);
}
