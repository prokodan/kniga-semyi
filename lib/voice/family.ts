import "server-only";
// #572: семья по токену ссылки — для озвучки нужен только id и labs (флаг question_voice), без историй и рассказчиков.
import { getDbOrNull } from "@/lib/db";
import { getFamilyByToken, isTokenShape } from "@/lib/db/access";
import { flag } from "@/lib/flags";

export interface VoiceFamily {
  id: string;
  labs: string[] | null;
}

export async function voiceFamily(token: string | null | undefined): Promise<VoiceFamily | null> {
  if (!token || !isTokenShape(token)) return null;
  const db = getDbOrNull();
  if (db) {
    const { data } = await db.from("families").select("id, labs").eq("access_token", token).maybeSingle();
    return data ? { id: String(data.id), labs: (data.labs as string[] | null) ?? null } : null;
  }
  const view = await getFamilyByToken(token);
  return view ? { id: view.family.id, labs: view.family.labs ?? null } : null;
}

/** Флаг question_voice для семьи. Выключен — всё как раньше: голос браузера. */
export function voiceOn(family: VoiceFamily | null): family is VoiceFamily {
  return Boolean(family) && flag("question_voice", { familyId: family!.id, labs: family!.labs });
}
