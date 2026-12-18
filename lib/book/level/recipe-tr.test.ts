// ТР3: «Рецепт семьи» из турецкой истории — правила языка (recipe-native.ts, tr) и перевод на языки книги, как en / uk.
import { describe, expect, it } from "vitest";
import { readStoredRecipe, recipeCards, recipeHash, recipeOf, recipeOutside, recipesToTranslate, type FamilyRecipe } from "./recipe";

const MANTI =
  "Ninem her bayram mantı yapardı. Önce unu, suyu ve tuzu karıştırıp hamur yoğururdu. Hamuru ince açar, küçük kareler keserdi. " +
  "Kıymaya soğan ve karabiber eklerdi. Her kareye biraz kıyma koyup sarardı. Mantıyı tuzlu suda haşlardı, üstüne sarımsaklı yoğurt dökerdi.";

describe("ТР3: «Рецепт семьи» на tr", () => {
  it("рецепт из турецкой истории: продукты и шаги дословно, блюдо и «кто готовил» — слова рассказчика", () => {
    const r = recipeOf({ id: "s1", block: "traditions", title: "Mantı", text: MANTI, lang: "tr" })!;
    expect(r).toMatchObject({ dish: "Mantı", cook: "ninem", lang: "tr" });
    expect(r.ingredients).toEqual(["un", "su", "tuz", "hamur", "kıyma", "soğan", "karabiber", "yoğurt"]);
    expect(r.steps).toEqual([
      "Önce unu, suyu ve tuzu karıştırıp hamur yoğururdu.",
      "Hamuru ince açar, küçük kareler keserdi.",
      "Kıymaya soğan ve karabiber eklerdi.",
      "Her kareye biraz kıyma koyup sarardı.",
      "Mantıyı tuzlu suda haşlardı, üstüne sarımsaklı yoğurt dökerdi.",
    ]);
    for (const step of r.steps) expect(MANTI).toContain(step);
    expect(recipeOutside(r, MANTI)).toEqual([]);
  });

  it("регистр по правилам tr: «İçli köfte», «İçine» — одно слово; заглавная блюда — «İ»", () => {
    const text = "İçli köfteyi anneannem yapardı. İnce bulguru ılık suyla ıslatır, yoğururdu. İçine kıyma, soğan ve ceviz koyardı. Sonra kızgın yağda kızartırdı.";
    const r = recipeOf({ id: "s2", block: "traditions", title: null, text, lang: "tr" })!;
    expect(r).toMatchObject({ dish: "İçli köfte", cook: "anneannem" });
    expect(r.ingredients).toEqual(["bulgur", "su", "kıyma", "soğan", "ceviz", "yağ"]);
    expect(r.steps).toEqual(["İnce bulguru ılık suyla ıslatır, yoğururdu.", "İçine kıyma, soğan ve ceviz koyardı.", "Sonra kızgın yağda kızartırdı."]);
    expect(recipeOutside(r, text)).toEqual([]);
  });

  it("история не про еду — рецепта нет; «koyun» (овца), «kesin» (точно) — не глаголы готовки", () => {
    const text = "Kapıyı açtık ve bahçeye çıktık. Dedem koyun güderdi, kesin olarak hatırlıyorum. Okula yürüyerek giderdik.";
    expect(recipeOf({ id: "s3", block: "childhood", title: null, text, lang: "tr" })).toBeNull();
  });

  it("слово, которого нет в истории, — карточка не проходит проверку", () => {
    const r = recipeOf({ id: "s1", block: "traditions", title: null, text: MANTI, lang: "tr" })!;
    expect(recipeOutside({ ...r, ingredients: [...r.ingredients, "peynir"] }, MANTI)).toEqual(["peynir"]);
  });

  it("перевод на tr ставится в очередь и читается из сохранённого, как en / uk", () => {
    const ru: FamilyRecipe = { storyId: "s1", block: "traditions", storyTitle: null, dish: "пигоди", cook: "омани", ingredients: ["мука", "капуста"], steps: ["Месили тесто.", "Лепили пигоди."] };
    const tr = { dish: "pigodi", cook: "annem", ingredients: ["un", "lahana"], steps: ["Hamuru yoğurduk.", "Pigodileri şekillendirdik."] };
    expect(recipesToTranslate([ru], [], ["ru", "tr"]).map((x) => x.lang)).toEqual(["tr"]);
    const payload = { hash: recipeHash(ru), tr: { tr }, tried: ["tr"] };
    expect(readStoredRecipe(payload)?.tr.tr).toEqual(tr);
    const [card] = recipeCards([ru], [{ kind: "recipe", key: "s1", choice: null, payload }], ["ru", "tr"]);
    expect(card!.tr.tr?.steps).toHaveLength(2);
    // рецепт из турецкой истории на tr не переводится — свой язык
    const own = recipeOf({ id: "s1", block: "traditions", title: null, text: MANTI, lang: "tr" })!;
    expect(recipesToTranslate([own], [], ["tr", "ru"]).map((x) => x.lang)).toEqual(["ru"]);
  });
});
