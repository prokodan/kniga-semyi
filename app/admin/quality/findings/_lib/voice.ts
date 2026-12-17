// Л4c (#1343 п. 4): «Принять озвучку» и в «Качестве» — у находок «голос» (носитель отметил ударение / произношение / …
// на карточке «Фразы», app/admin/quality/findings/_lib/v2.ts). Здесь — чистое «какая фраза студийной библиотеки у
// находки»: по адресу карточки (fix.src = phrase:library:<ref>) или по тексту фразы в «…» описания. Нет в библиотеке —
// фразу озвучивает живой синтез, переносить нечего.
import type { QualityFinding } from "@/lib/quality/findings";
import { libraryTexts, type LibraryText } from "@/lib/voice/library-texts";
import { libraryLang } from "@/lib/voice/promote-select";
import { normalizeText, textKey } from "@/lib/voice/text";

export interface VoicePhrase {
  key: string;
  ref: string;
  lang: string;
  text: string;
}

const LIBRARY_PREFIX = "phrase:library:";

/** Текст фразы из описания находки «Голос: … — «текст»» (последние «…»). */
export function quotedText(summary: string): string | null {
  const m = /«([^]*)»\s*$/u.exec(summary.trim());
  return m?.[1]?.trim() || null;
}

export function voicePhraseOf(f: Pick<QualityFinding, "component" | "fix" | "summary">, texts: readonly LibraryText[] = libraryTexts()): VoicePhrase | null {
  if (f.component !== "voice") return null;
  const src = f.fix.src ?? "";
  const byRef = src.startsWith(LIBRARY_PREFIX) ? texts.find((t) => t.ref === src.slice(LIBRARY_PREFIX.length)) : undefined;
  const quoted = quotedText(f.summary);
  const t = byRef ?? (quoted ? texts.find((x) => x.key === textKey(normalizeText(quoted))) : undefined);
  return t ? { key: t.key, ref: t.ref, lang: libraryLang(t), text: t.text } : null;
}
