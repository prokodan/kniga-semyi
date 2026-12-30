import "server-only";
// #1840: на каком языке планшет центра спрашивает старейшину. Решение то же, что у экрана записи семьи (app/(family)/record/[token]/page.tsx):
// вопросы на этот язык переводит движок, здесь — чем их озвучить и какие строки показать под вопросом. Общий PIN этого не зовёт.
import { flagFor } from "@/lib/source-flag";
import { familyShowLangs } from "@/lib/pipeline/book-langs";
import { kkQuestionVoice, tellsInKkOnly } from "@/lib/voice/kk";
import { askVoiced, isNativeAskLang, isTextOnlyAskLang, recordAskLang, type NativeAskLang } from "@/lib/voice/lang-voice";

export interface TabletAsk {
  /** Язык речи экрана; нет — русский, как было */
  askLang?: NativeAskLang;
  /** У языка вопросов нет голоса: вопросы только текстом */
  textOnly?: boolean;
  /** Строки перевода под вопросом: корейская — книге с корейским, казахская — рассказчику по-казахски */
  lines: ("ko" | "kk")[];
  kkVoice?: Record<string, string>;
}

type Family = Parameters<typeof familyShowLangs>[0] & { id: string; labs?: readonly string[] | null; source?: string | null };

export async function tabletAsk(family: Family, spoken: readonly string[] | null | undefined): Promise<TabletAsk> {
  const ctx = { familyId: family.id, labs: family.labs ?? null, source: family.source } as Parameters<typeof flagFor>[1];
  const lang = recordAskLang(spoken, (f) => flagFor(f, ctx));
  const native = isNativeAskLang(lang) ? lang : null;
  const showKk = flagFor("spoken_kk", ctx) && Boolean(spoken?.includes("kk"));
  const kkVoice = showKk && tellsInKkOnly(spoken) ? await kkQuestionVoice().catch(() => undefined) : undefined;
  return {
    ...((native && !askVoiced(native)) || isTextOnlyAskLang(lang) ? { textOnly: true } : native ? { askLang: native } : {}),
    lines: [...(familyShowLangs(family).includes("ko") && native !== "ko" ? (["ko"] as const) : []), ...(showKk ? (["kk"] as const) : [])],
    ...(kkVoice ? { kkVoice } : {}),
  };
}
