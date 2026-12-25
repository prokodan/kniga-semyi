// Ф10: партии включения флагов — имена есть в реестре, порядок не нарушает зависимостей, план в docs называет те же строки.
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { FLAG_NAMES, FLAGS } from "@/lib/flags/registry";
import { NELZYA, PARTII, PROD, SLUZHEBNYE, nabor } from "./partii.mjs";
import { plan } from "./plan.mjs";

const all = PARTII.flat();
/** Флаг → без чего он не работает. */
const NUZHNO: Record<string, string[]> = {
  tale_names: ["tales_v2"], price_recheck: ["payments_v2"], start_v3: ["design_v3"], start_short: ["start_v3"], account_nav: ["accounts_v1", "design_v3"],
  steps_forward: ["payments_v2"], book_editions: ["payments_v2"], pay_one_screen: ["book_editions"], promo_v1: ["payments_v2"], mail_lifecycle: ["accounts_v1", "jobs_v2"],
  audiobook_v1: ["jobs_v2", "payments_v2"], books_nav: ["design_v3", "payments_v2"], family_tree: ["accounts_v1"], family_names: ["family_tree", "kin_phrases"], kin_one_screen: ["book_editions"],
  book_any_lang: ["interview_lang_full"], lang_tr: ["book_any_lang", "i18n_v1"], third_lang: ["lang_kk", "lang_change"], lang_live: ["design_v3"],
  spoken_ko: ["interview_lang_full"], spoken_en: ["interview_lang_full"], spoken_uk: ["interview_lang_full"], spoken_tr: ["interview_lang_full", "lang_tr"],
  careful_talk: ["spoken_ko", "spoken_en", "spoken_uk", "spoken_tr"], centers_v1: ["accounts_v1"], rod_v1: ["accounts_v1", "family_tree"], rod_discount: ["rod_v1", "payments_v2"],
};

describe("партии флагов", () => {
  it("имена есть в реестре, без повторов и без запрещённых", () => {
    for (const n of [...PROD, ...all, ...SLUZHEBNYE, ...NELZYA]) expect(FLAG_NAMES as readonly string[], n).toContain(n);
    expect(new Set([...PROD, ...all]).size).toBe(PROD.length + all.length);
    for (const n of [...SLUZHEBNYE, ...NELZYA]) expect([...PROD, ...all], n).not.toContain(n);
  });
  it("каждый флаг включается после того, без чего он не работает", () => {
    const on = new Set([...PROD, ...FLAG_NAMES.filter((n) => FLAGS[n].v2plus || FLAGS[n].everyone)]);
    for (const n of all) {
      for (const need of NUZHNO[n] ?? []) expect(on.has(need), `${n} раньше, чем ${need}`).toBe(true);
      on.add(n);
    }
  });
  it("наборы копятся; строки партий в docs/FLAGS_LAUNCH.md — те же", () => {
    expect(nabor("партия 0")).toEqual(PROD);
    expect(nabor("партия 5")).toEqual([...PROD, ...all]);
    expect(nabor("все")).toBeNull();
    expect(() => nabor("партия 9")).toThrow(/партий/);
    const doc = readFileSync("docs/FLAGS_LAUNCH.md", "utf8");
    for (const p of PARTII.slice(0, 4)) expect(doc).toContain(`Строка: \`${p.join(",")}\``);
    for (const n of [...PARTII[4]!, ...SLUZHEBNYE, ...NELZYA]) expect(doc).toContain(`\`${n}\``);
  });
  it("поле запуска: набор уходит на стенд списком; на staging точных наборов нет", () => {
    expect(plan({ flags: "партия 1" }, ["proba"]).flags).toBe([...PROD, ...PARTII[0]!].join(","));
    expect(plan({ flags: "все" }, ["proba"]).flags).toBe("");
    expect(() => plan({ flags: "партия 1", place: "staging-read" }, ["proba"])).toThrow(/mock/);
  });
});
