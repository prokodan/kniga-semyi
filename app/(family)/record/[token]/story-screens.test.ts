// З1 (решение Данила 20.12, флаг interview_lang_full): экраны рассказчика — на языке рассказа через словари. Сторож: каждая
// подпись экранов рассказчика (приветствие, запись, пропущенное, лист языка) есть своим переводом во всех 6 языках — иначе
// рассказчик по-турецки увидел бы русскую строку (translate отдаёт русскую, если перевода нет).
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { hasOwn, type Key } from "@/lib/i18n/translate";
import type { Locale } from "@/lib/i18n/locales";

const SCREENS = [
  "app/(family)/record/[token]/Welcome.tsx",
  "app/(family)/record/[token]/RecordFlow.tsx",
  "app/(family)/record/[token]/PaywallCard.tsx",
  "app/(family)/record/[token]/RecordChooser.tsx",
  "app/(family)/record/[token]/QuestionLangChip.tsx",
  "app/(family)/record/[token]/followup-line.ts",
  "components/recorder/Recorder.tsx",
  "components/recorder/MicHint.tsx",
  "app/(family)/_ui/InterviewProgress.tsx",
  "app/(family)/_ui/progress-line.ts",
  "app/(family)/_ui/ListenLabel.tsx",
  "app/(family)/_ui/WaitSkip.tsx",
  "components/lang/LangSheet.tsx",
  "components/lang/LangChoiceList.tsx",
];
/** Ключи, которые экран берёт выражением (t(cond ? "a" : "b")), — их регулярка не видит. */
const EXTRA = ["iv.saved.followup", "iv.saved.question", "iv.st.current", "iv.st.done", "iv.st.future", "welcome.hello", "welcome.helloName", "welcome.p1", "welcome.p2", "welcome.p3"];

function keysOf(files: readonly string[]): string[] {
  const out = new Set<string>(EXTRA);
  for (const f of files) for (const m of readFileSync(f, "utf8").matchAll(/\bt[rp]?\(\s*"([a-zA-Z0-9_.]+)"/g)) out.add(m[1]!);
  return [...out].sort();
}

describe("З1: экраны рассказчика — свой перевод в 6 языках", () => {
  const keys = keysOf(SCREENS);
  it("ключей больше полусотни (регулярка видит экраны)", () => expect(keys.length).toBeGreaterThan(50));
  for (const l of ["en", "kk", "ko", "uk", "tr"] as const satisfies readonly Locale[]) {
    it(`${l}: нет русских строк на экранах рассказчика`, () => {
      expect(keys.filter((k) => !hasOwn(l, k as Key))).toEqual([]);
    });
  }
});

describe("З1: страница записи оборачивает экраны рассказчика в язык рассказа", () => {
  const page = readFileSync("app/(family)/record/[token]/page.tsx", "utf8");
  it("приветствие и запись — в StoryLocale, пропущенное — locale", () => {
    expect(page).toMatch(/<StoryLocale locale=\{storyLoc\}>\s*<Welcome/);
    expect(page).toMatch(/<StoryLocale locale=\{storyLoc\}>\s*<RecordFlow/);
    expect(page).toContain("locale: skippedLoc");
  });
});
