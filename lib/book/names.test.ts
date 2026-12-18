import { describe, expect, it } from "vitest";
import { replaceRu } from "@/lib/entities/replace";
import { countName, mentionsName, nameBase, nameSpans, replaceName } from "./names";

// Л5b (#1375): переименование имени меняет все формы и не задевает похожие слова — по каждому языку рассказа.

describe("replaceName · ru — как было (replaceRu)", () => {
  it("тот же результат, что replaceRu", () => {
    const t = "Вова пришёл. У Вовы был Вовчик. Вову ждали.";
    expect(replaceName(t, "Вова", "Володя", "ru")).toEqual(replaceRu(t, "Вова", "Володя"));
    expect(replaceName(t, "Вова", "Володя", "ru").text).toBe("Володя пришёл. У Володи был Вовчик. Володю ждали.");
  });
});

describe("replaceName · uk — падежи", () => {
  it("все формы имени на -а, похожие слова целы", () => {
    const t = "Оксана прийшла. Без Оксани нудно, Оксані дали квіти, бачили Оксану з Оксаною. Оксанка і Оксаненко — інші.";
    const r = replaceName(t, "Оксана", "Олеся", "uk");
    expect(r.text).toBe("Олеся прийшла. Без Олесі нудно, Олесі дали квіти, бачили Олесю з Олесею. Оксанка і Оксаненко — інші.");
    expect(r.count).toBe(5);
  });

  it("чоловіче ім'я на приголосну: Тарас → Богдан, Тарасенко не чіпаємо", () => {
    const t = "Тарас і Тарасові брати; з Тарасом пішов. Тарасенко лишився.";
    expect(replaceName(t, "Тарас", "Богдан", "uk").text).toBe("Богдан і Богданові брати; з Богданом пішов. Тарасенко лишився.");
  });

  it("Андрій → Василь: формы на -ій без таблицы — только точная форма", () => {
    const t = "Андрій прийшов, Андрія чекали.";
    expect(replaceName(t, "Андрій", "Василь", "uk").text).toBe("Василь прийшов, Андрія чекали.");
  });

  it("ім'я з великої не задіває слово з малої", () => {
    expect(replaceName("Надія сказала: надія є.", "Надія", "Віра", "uk").text).toBe("Віра сказала: надія є.");
  });
});

describe("replaceName · kk — аффиксы после имени", () => {
  it("все падежи, аффикс пересчитан по гармонии и последнему звуку", () => {
    const t = "Асан келді. Асанның үйі, Асанға хат, Асанды көрдім, Асанда, Асаннан, Асанмен бірге. Асандарға сәлем.";
    const r = replaceName(t, "Асан", "Әлібек", "kk");
    expect(r.text).toBe("Әлібек келді. Әлібектің үйі, Әлібекке хат, Әлібекті көрдім, Әлібекте, Әлібектен, Әлібекпен бірге. Әлібектерге сәлем.");
    expect(r.count).toBe(8);
  });

  it("на гласную и на сонорный", () => {
    expect(replaceName("Айгүлдің кітабы, Айгүлге", "Айгүл", "Сара", "kk").text).toBe("Сараның кітабы, Сараға");
    expect(replaceName("Сараның кітабы, Сарамен", "Сара", "Нұрлан", "kk").text).toBe("Нұрланның кітабы, Нұрланмен");
  });

  it("похожие слова не трогаем", () => {
    const t = "Асанов, Асанәлі және асан — басқа.";
    expect(replaceName(t, "Асан", "Әлібек", "kk")).toEqual({ text: t, count: 0 });
  });

  it("короткое имя — только точная форма (Ай не задевает Айдар)", () => {
    expect(replaceName("Ай келді, Айдар кетті.", "Ай", "Күн", "kk").text).toBe("Күн келді, Айдар кетті.");
  });
});

describe("replaceName · ko — 조사 по 받침", () => {
  it("с 받침 на без 받침: 이 → 가, 은 → 는, 을 → 를, 과 → 와, 이 имени уходит", () => {
    const t = "영숙이 왔다. 영숙은 웃었고 영숙을 불렀다. 영숙과 함께, 영숙이가 말했다. 영숙아!";
    expect(replaceName(t, "영숙", "영수", "ko").text).toBe("영수가 왔다. 영수는 웃었고 영수를 불렀다. 영수와 함께, 영수가 말했다. 영수야!");
  });

  it("без 받침 на 받침; 으로 / 로 — с ㄹ", () => {
    expect(replaceName("영수가 영수로 불렸다. 영수에게서", "영수", "영숙", "ko").text).toBe("영숙이 영숙으로 불렸다. 영숙에게서");
    expect(replaceName("영수로 불렸다", "영수", "철", "ko").text).toBe("철로 불렸다");
  });

  it("похожие слова не трогаем: 영수증", () => {
    const t = "영수증을 받았다.";
    expect(replaceName(t, "영수", "영숙", "ko")).toEqual({ text: t, count: 0 });
  });
});

describe("replaceName · en — притяжательное 's", () => {
  it("имя и Harold's, похожие слова целы", () => {
    const t = "Harold came home. Harold's dog barked. Haroldson and Harolds stayed.";
    expect(replaceName(t, "Harold", "Harald", "en").text).toBe("Harald came home. Harald's dog barked. Haroldson and Harolds stayed.");
  });

  it("имя на -s: James' → Jim's, Harold's → James's", () => {
    expect(replaceName("James' hat and James’s coat", "James", "Jim", "en").text).toBe("Jim's hat and Jim’s coat");
    expect(replaceName("Harold's hat", "Harold", "James", "en").text).toBe("James's hat");
  });

  it("заглавное имя не задевает слово со строчной", () => {
    expect(replaceName("Rose picked a rose.", "Rose", "Rosa", "en").text).toBe("Rosa picked a rose.");
  });

  it("часть двойного имени не трогаем", () => {
    expect(replaceName("Mary-Ann and Mary", "Mary", "Maria", "en").text).toBe("Mary-Ann and Maria");
  });
});

// ТР3: турецкий — суффикс после имени через апостроф, регистр по правилам tr (İ i / I ı)
describe("replaceName · tr — суффикс через апостроф", () => {
  it("находит имя с суффиксом (' и ’), без него и заглавными буквами", () => {
    const t = "Ahmet geldi. Ahmet'in evi, Ahmet’e mektup. AHMET'İN adı. Ahmetcan ve ahmet kaldı.";
    expect(countName(t, "Ahmet", "tr")).toBe(4);
    expect(nameSpans("Kızılorda'da doğdum", "Kızılorda", "tr")).toEqual([{ start: 0, end: 12 }]);
    expect(countName("İSTANBUL'DA ve İstanbul'dan, istanbul değil", "İstanbul", "tr")).toBe(2);
    // «I» без точки — другая буква: «ISPARTA» — это не «İsparta»
    expect(countName("ISPARTA'DA", "İsparta", "tr")).toBe(0);
    expect(countName("ISPARTA'DA", "Isparta", "tr")).toBe(1);
    expect(mentionsName("Ayşe'ye çiçek aldım", "Ayşe", "tr")).toBe(true);
  });

  it("падежный суффикс — по гармонии и последнему звуку нового имени", () => {
    const t = "Ahmet'in evi. Ahmet'e yazdım. Ahmet'te kaldık. Ahmet'ten aldım. Ahmet'i gördüm. Ahmet'le gittik.";
    expect(replaceName(t, "Ahmet", "Ayşe", "tr").text).toBe("Ayşe'nin evi. Ayşe'ye yazdım. Ayşe'de kaldık. Ayşe'den aldım. Ayşe'yi gördüm. Ayşe'yle gittik.");
    expect(replaceName("Ayşe'ye ve Ayşe'nin", "Ayşe", "Mehmet", "tr").text).toBe("Mehmet'e ve Mehmet'in");
    expect(replaceName("Oğuz'un kitabı", "Oğuz", "Kemal", "tr").text).toBe("Kemal'in kitabı");
    expect(replaceName("AHMET'İN EVİ", "Ahmet", "Murat", "tr").text).toBe("Murat'IN EVİ");
  });

  it("другой суффикс: тот же класс слова — как есть, иначе форму не трогаем", () => {
    expect(replaceName("Ahmet'lerde kaldık", "Ahmet", "Mehmet", "tr").text).toBe("Mehmet'lerde kaldık");
    expect(replaceName("Ahmet'lerde kaldık", "Ahmet", "Ayşe", "tr").text).toBe("Ahmet'lerde kaldık");
    expect(nameBase("Ahmet’in", "tr")).toBe("Ahmet");
  });
});

describe("nameSpans / countName / limit", () => {
  it("спан — имя с формой", () => {
    const t = "Мен Асанға бардым";
    expect(nameSpans(t, "Асан", "kk")).toEqual([{ start: 4, end: 10 }]);
    expect(countName("영숙은 영숙이가", "영숙", "ko")).toBe(2);
  });

  it("limit — только первые вхождения", () => {
    expect(replaceName("Harold, Harold", "Harold", "Harald", "en", { limit: 1 }).text).toBe("Harald, Harold");
  });
});

describe("ko — общие частицы Л5a (pickJosa)", () => {
  it("이에요 / 예요, 이었어요 / 였어요 после имени; «이야» у имени без 받침 — «야»", () => {
    expect(replaceName("영숙이에요. 영숙이었어요.", "영숙", "영수", "ko").text).toBe("영수예요. 영수였어요.");
    expect(replaceName("영숙이야.", "영숙", "영수", "ko").text).toBe("영수야.");
    expect(replaceName("영수야, 영수예요.", "영수", "영숙", "ko").text).toBe("영숙아, 영숙이에요.");
  });
});
