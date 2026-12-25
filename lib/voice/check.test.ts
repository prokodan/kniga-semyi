// Г2: автопроверка дубля — сравнение распознанного с текстом фразы (чистые функции).
import { describe, expect, it } from "vitest";
import { canVouch, checkHeard, checkOf, checkReason, compareHeard, detectLang, isListen, isVouched, passedCheck, retakeIndex, retakeNumber, sameLang, tokens, vouchedCheck } from "./check";

describe("Г2 язык распознанного", () => {
  it("по письму и буквам языка", () => {
    expect(detectLang("How did your family celebrate?")).toBe("en");
    expect(detectLang("Ailenizde bayramlar nasıl kutlanırdı?")).toBe("tr");
    expect(detectLang("어린 시절 어디에서 사셨어요?")).toBe("ko");
    expect(detectLang("Сіздің балалық шағыңыз қайда өтті?")).toBe("kk");
    expect(detectLang("Де минуло ваше дитинство і юність?")).toBe("uk");
    expect(detectLang("Где прошло ваше детство?")).toBe("ru");
    expect(detectLang("…")).toBe("other");
  });

  it("брак: английская фраза прозвучала по-русски — язык не тот", () => {
    expect(sameLang("Tell me about your mother.", "Расскажите о вашей маме.", "en").ok).toBe(false);
    expect(sameLang("Tell me about your mother.", "Tell me about your mother.", "en").ok).toBe(true);
  });

  it("брак: казахская фраза прозвучала по-русски (казахские буквы потерялись)", () => {
    const r = sameLang("Әкеңіз туралы айтып беріңізші.", "Экениз туралы айтып бериниз.", "kk");
    expect(r.ok).toBe(false);
    expect(r.heardLang).toBe("ru");
  });

  it("брак: украинская фраза с русскими буквами (ы э ъ ё)", () => {
    expect(sameLang("Розкажіть про маму.", "Расскажыте про маму.", "uk").ok).toBe(false);
  });

  it("фраза без своих букв: хватает того же письма; распознанное со своими буквами — тоже свой язык", () => {
    expect(sameLang("Rahmet.", "Rahmet.", "tr").ok).toBe(true);
    expect(sameLang("Anne", "Anneniz", "tr").ok).toBe(true);
    expect(sameLang("Рахмет.", "Рахмет.", "kk").ok).toBe(true);
  });
});

describe("Г2 сравнение слов", () => {
  it("без пунктуации и регистра; турецкий нижний регистр (İ → i, I → ı)", () => {
    expect(tokens("Hello, World! — it's me.", "en")).toEqual(["hello", "world", "it's", "me"]);
    expect(tokens("İstanbul'da IŞIK", "tr")).toEqual(["istanbul'da", "ışık"]);
    expect(tokens("Ещё раз", "kk")).toEqual(["еще", "раз"]);
  });

  it("корейский — по слогам, пробелы распознавания не важны", () => {
    const r = compareHeard("어린 시절 어디에서 사셨어요?", "어린시절 어디에서 사셨어요", "ko");
    expect(r.ok).toBe(true);
    expect(r.match).toBe(1);
  });

  it("совпадение ≥ 90 % проходит; потеряно слово в короткой фразе — нет", () => {
    expect(compareHeard("Tell me about your mother.", "tell me about your mother", "en").ok).toBe(true);
    const r = compareHeard("Tell me about your mother.", "Tell me about mother.", "en");
    expect(r.ok).toBe(false);
    expect(r.reason).toMatch(/совпадение 81 %/);
  });

  it("лишние слова — брак; из инструкции стиля — помечены", () => {
    const style = "Speak warmly and slowly, like a caring interviewer.";
    const r = compareHeard("Tell me about your mother.", "Speak warmly. Tell me about your mother.", "en", style);
    expect(r.ok).toBe(false);
    expect(r.extra).toEqual(["speak", "warmly"]);
    expect(r.fromStyle).toEqual(["speak", "warmly"]);
    expect(r.reason).toMatch(/лишние слова: «speak», «warmly» \(есть из инструкции стиля\)/);
  });

  it("число цифрой может прозвучать словами — не лишнее", () => {
    expect(compareHeard("Chapter 3.", "Chapter three.", "en").ok).toBe(true);
    expect(compareHeard("Chapter 21.", "Chapter twenty one.", "en").ok).toBe(true);
    // до двух слов на число — не лишние (число словами); больше — лишние
    expect(compareHeard("Chapter 3.", "Chapter three. Please say it.", "en").ok).toBe(false);
  });

  it("распознано пусто — брак", () => {
    const r = compareHeard("Hello.", "  ", "en");
    expect(r.ok).toBe(false);
    expect(r.empty).toBe(true);
  });

  it("брак языка ловится и при совпадении слов транслитом", () => {
    const r = compareHeard("Әже туралы айтыңызшы.", "Әже туралы айтыңызшы.", "kk");
    expect(r.ok).toBe(true);
    expect(compareHeard("Әже туралы айтыңызшы.", "Аже туралы айтынызшы.", "kk").ok).toBe(false);
  });
});

describe("Г2 итог в строке клипа", () => {
  it("ok / fail, причина и распознанный текст", () => {
    const ok = checkOf(compareHeard("Hello there.", "Hello there", "en"), "Hello there");
    expect(ok.check_status).toBe("ok");
    expect(ok.check_score).toBeNull();
    expect(checkHeard(ok.check_note)).toBe("Hello there");
    const bad = checkOf(compareHeard("Hello there.", "Привет", "en"), "Привет");
    expect(bad.check_status).toBe("fail");
    expect(checkReason(bad.check_note)).toMatch(/язык: ru вместо en/);
  });

  it("оценка носителя ниже 3 — брак (когда оценка будет)", () => {
    expect(checkOf(compareHeard("Hello.", "Hello", "en"), "Hello", 2).check_status).toBe("fail");
    expect(checkOf(compareHeard("Hello.", "Hello", "en"), "Hello", 4).check_status).toBe("ok");
  });

  it("номер повтора дубля в слоте", () => {
    expect(retakeIndex(4, 4)).toBe(0);
    expect(retakeIndex(retakeNumber(4, 1), 4)).toBe(1);
    expect(retakeIndex(retakeNumber(4, 2), 4)).toBe(2);
  });
});

describe("[П3] буквы без пробелов", () => {
  it("казахские составные слова и слитное написание — не брак", () => {
    expect(compareHeard("Бірнеше сөз айтыңызшы, қолжазба бар ма?", "Бір неше сөз айтыңызшы, қол жазба бар ма?", "kk")).toMatchObject({ ok: true, match: 1 });
    expect(compareHeard("«Салт-дәстүр мен ас» тарауы жиналды.", "Салт дәстүрмен ас тарауы жиналды", "kk").ok).toBe(true);
    expect(compareHeard("Әрқайсысынан қанша алатын — шамамен, үйреншікті түрде?", "Әр қайсысынан қаншалатын шамамен үйреншікті түрде", "kk").ok).toBe(true);
  });
  it("«рахмет» и «рақмет» — одно слово; «і» без ї є ґ — не украинский", () => {
    expect(compareHeard("Айтып бергеніңізге рақмет.", "Айтып бергеніңізге рахмет", "kk")).toMatchObject({ ok: true, langOk: true });
    expect(sameLang("Бір минут.", "Бір минут", "kk").ok).toBe(true);
    expect(sameLang("Сізге рақмет", "Сьогодні її немає", "kk").ok).toBe(false);
  });
  it("корейский: одна буква в слоге — не брак, другое слово — брак", () => {
    expect(compareHeard("말씀하기 힘드시면 건너뛰셔도 괜찮아요.", "말씀하기 힘들시면 건너뛰셔도 괜찮아요.", "ko").ok).toBe(true);
    expect(compareHeard("할머니 이야기를 들려주세요.", "아버지 이야기를 들려주세요.", "ko").ok).toBe(false);
  });
  it("подменённое, лишнее и потерянное слово в длинной фразе — по-прежнему брак", () => {
    const text = "Tell me about your mother and the house where your whole family lived for many happy years.";
    expect(compareHeard(text, text.replace("mother", "father"), "en")).toMatchObject({ ok: false, wrong: ["father"] });
    expect(compareHeard(text, text.replace("happy", "happy and warm"), "en").reason).toMatch(/лишние слова: «and», «warm»|лишние слова/);
    expect(compareHeard("Анаңыз туралы айтып беріңізші.", "Әкеңіз туралы айтып беріңізші.", "kk").ok).toBe(false);
    expect(compareHeard("How are you?", "How you?", "en").ok).toBe(false);
  });
  it("число словами — не лишнее, даже рядом с буквами", () => {
    expect(compareHeard("Bölüm 3.", "Bölüm üç.", "tr").ok).toBe(true);
    expect(compareHeard("How did your family get through the 1990s?", "How did your family get through the nineteen nineties?", "en").ok).toBe(true);
  });
});

describe("[П3] культурные слова — на слух", () => {
  const en = "What holidays did your family celebrate — asyandi, hwangap, Hanshik?";
  it("не совпало только культурное слово — listen, не брак и не ok", () => {
    const heard = "What holidays did your family celebrate? Us yandi, one gap, hang shake?";
    const r = compareHeard(en, heard, "en");
    expect(r).toMatchObject({ ok: false, langOk: true });
    expect(r.listen).toMatch(/asyandi/);
    const c = checkOf(r, heard);
    expect(c.check_status).toBe("fail");
    expect(isListen(c)).toBe(true);
    expect(compareHeard("Як у вашій родині зустрічали Науриз?", "Як у вашій родині зустрічали на урок?", "uk").listen).toMatch(/науриз/);
  });
  it("культурное слово распознано почти так же — просто ok", () => {
    expect(compareHeard("Tell me about your mother's side of the family — your nagashy.", "Tell me about your mother's side of the family, your Nagashi.", "en").ok).toBe(true);
  });
  it("слово потеряно, рядом другая ошибка или нет культурного слова — брак", () => {
    expect(compareHeard("What was your wedding like — your toi?", "What was your wedding like?", "en").listen).toBeNull();
    expect(compareHeard(en, "What cars did your neighbour celebrate? Us yandi, one gap?", "en").listen).toBeNull();
    expect(compareHeard("Tell me about your mother.", "Tell me about your brother Tom.", "en").listen).toBeNull();
  });
  it("голос съехал — брак, даже если слово «на слух»", () => {
    const heard = "What holidays did your family celebrate? Us yandi, one gap, hang shake?";
    const c = checkOf(compareHeard(en, heard, "en"), heard, null, "тембр: 110 Гц");
    expect(isListen(c)).toBe(false);
    expect(checkReason(c.check_note)).toBe("тембр: 110 Гц");
  });
});

describe("[П3] междометия в начале фразы", () => {
  it.each([
    ["en", "Mm-hm…", "Mhm."],
    ["en", "Mm-hm… one sec.", "Mhm. One sec."],
    ["tr", "Hı hı, teşekkürler.", "Hı hı, teşekkürler."],
  ] as const)("%s: «%s» — «%s»: прошло", (lang, text, heard) => {
    expect(compareHeard(text, heard, lang)).toMatchObject({ ok: true, listen: null });
  });

  it.each([
    ["en", "Mm-hm… I'll ask now.", "Ugh. I'll ask now.", "mm hm → ugh"],
    ["tr", "Hı… hemen.", "Hemen.", "hı → не расслышано"],
    ["tr", "Hı hı… hemen.", "Hmm, hemen.", "hı hı → hmm"],
    ["tr", "Hı hı…", "Hım", "hı hı → hım"],
    ["uk", "Мгм… зараз.", "Угу. Зараз.", "мгм → угу"],
    ["kk", "Ә… қазір.", "Иә, қазір.", "ә → иә"],
  ] as const)("%s: «%s» — «%s»: на слух", (lang, text, heard, said) => {
    const r = compareHeard(text, heard, lang);
    expect(r).toMatchObject({ ok: false, listen: said });
    expect(checkOf(r, heard).check_note).toMatch(/^на слух: междометие: /);
  });

  it.each([
    ["tr", "Hı… hemen.", "Mehmet."],
    ["tr", "Hı hı… hemen.", "hı hı, evet."],
    ["en", "Mm-hm…", "Thank you."],
    ["kk", "Иә… қазір.", "Жоқ, қазір."],
    ["kk", "Ә… қазір.", "Әзр"],
  ] as const)("%s: «%s» — «%s»: по-прежнему брак", (lang, text, heard) => {
    expect(compareHeard(text, heard, lang)).toMatchObject({ ok: false, listen: null });
  });
});

describe("#1822 число словами, распознанное цифрами", () => {
  const TR = "Aileniz doksanlı yıllarda nasıl yaşadı? Neyi iyi hatırlıyorsunuz?";
  const ok = (text: string, heard: string, lang: "tr" | "en" | "kk" | "uk") => compareHeard(text, heard, lang).ok;

  it("то же число — не брак, на каждом языке", () => {
    expect(ok(TR, "Aileniz 90'lı yıllarda nasıl yaşadı? Neyi iyi hatırlıyorsunuz?", "tr")).toBe(true);
    expect(ok("How did your family live through the nineties?", "How did your family live through the 90s?", "en")).toBe(true);
    expect(ok("Were you born in nineteen fifty?", "Were you born in 1950?", "en")).toBe(true);
    expect(ok("Отбасыңыз тоқсаныншы жылдары қалай өмір сүрді?", "Отбасыңыз 90-шы жылдары қалай өмір сүрді?", "kk")).toBe(true);
    expect(ok("Як ваша родина жила в дев'яності роки?", "Як ваша родина жила в 90-ті роки?", "uk")).toBe(true);
  });

  it("другое число или пропавшее слово — по-прежнему брак", () => {
    expect(ok(TR, "Aileniz 80'li yıllarda nasıl yaşadı? Neyi iyi hatırlıyorsunuz?", "tr")).toBe(false);
    expect(ok(TR, "Aileniz yıllarda nasıl yaşadı? Neyi iyi hatırlıyorsunuz?", "tr")).toBe(false);
    expect(ok("How did your family live through the nineties?", "How did your family live through the 60s?", "en")).toBe(false);
  });
});

describe("#1822 «Звучит верно»", () => {
  const listen = { check_status: "fail", check_note: "на слух: культурное слово: toi → twiila · распознано: «your twiila?»" };
  const word = { check_status: "fail", check_note: "совпадение 60 % · распознано: «Something»" };

  it("можно сказать про «на слух» и брак по словам; про голос и шёпот — нет", () => {
    expect(canVouch(listen)).toBe(true);
    expect(canVouch(word)).toBe(true);
    expect(canVouch({ check_status: "fail", check_note: "тембр: 112 Гц при норме диктора 141 Гц · распознано: «ok»" })).toBe(false);
    expect(canVouch({ check_status: "fail", check_note: "дыхание: шёпот · распознано: «ok»" })).toBe(false);
    expect(canVouch({ check_status: "ok", check_note: null })).toBe(false);
    expect(canVouch({ check_status: null, check_note: null })).toBe(false);
    expect(canVouch(null)).toBe(false);
  });

  it("итог — ok, в заметке кто и когда, распознанное осталось", () => {
    const v = vouchedCheck({ ...listen, check_score: 0.8 }, "lab:1234abcd", "25.12.2026");
    expect(v).toEqual({ check_status: "ok", check_score: 0.8, check_note: "послушано: lab:1234abcd, 25.12.2026 · распознано: «your twiila?»" });
    expect(isVouched(v)).toBe(true);
    expect(checkHeard(v.check_note)).toBe("your twiila?");
    expect(passedCheck("en", v)).toBe(true);
    expect(isVouched({ check_status: "ok", check_note: "распознано: «послушано: да»" })).toBe(false);
  });
});
