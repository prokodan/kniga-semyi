import "server-only";
// #572: семья по токену ссылки — для озвучки нужен только id и labs (флаг question_voice), без историй и рассказчиков.
import { familyRefByToken, isTokenShape } from "@/lib/db/access";
import { flag } from "@/lib/flags";

export interface VoiceFamily {
  id: string;
  labs: string[] | null;
}

export async function voiceFamily(token: string | null | undefined): Promise<VoiceFamily | null> {
  if (!token || !isTokenShape(token)) return null;
  // А1б: по хэшу ссылки (lib/db/tokens.ts)
  return familyRefByToken(token).catch(() => null);
}

/** Флаг question_voice для семьи. Выключен — всё как раньше: голос браузера. */
export function voiceOn(family: VoiceFamily | null): family is VoiceFamily {
  return Boolean(family) && flag("question_voice", { familyId: family!.id, labs: family!.labs });
}
