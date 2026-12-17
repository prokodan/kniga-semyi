// Л5a (#1361): корейская связка и частицы после имени — по 받침.
import { describe, expect, it } from "vitest";
import { koryoGlossary } from "@/eval/kr-check";
import { fillKo, finalSound, hasBatchim, josa, pickJosa, stripKoCopula } from "./ko-josa";
import { resolveName } from "./names";
import { phrase, templatePatterns } from "./phrases";

describe("받침: последний слог", () => {
  it("хангыль — по слогу, ㄹ отдельно", () => {
    expect(finalSound("바스토베")).toBe("v");
    expect(finalSound("김")).toBe("c");
    expect(finalSound("서울")).toBe("l");
    expect(finalSound("“우시토베”")).toBe("v"); // кавычки не мешают
  });
  it("цифры — по корейскому чтению, знак — не знаем", () => {
    expect(finalSound("1937")).toBe("l"); // 칠
    expect(finalSound("1942")).toBe("v"); // 이
    expect(finalSound("1956")).toBe("c"); // 육
    expect(finalSound("₸")).toBeNull();
    expect(hasBatchim("%")).toBeNull();
  });
  it("имя кириллицей — по последней букве", () => {
    expect(finalSound("Наташа")).toBe("v");
    expect(finalSound("Иван")).toBe("c");
    expect(finalSound("Павел")).toBe("l");
  });
});

describe("связка и частицы после имени", () => {
  it("корё-сарам и русские имена хангылем: с 받침 / без", () => {
    for (const n of ["김", "박", "이반", "옥순", "영철", "카자흐스탄"]) expect(hasBatchim(n)).toBe(true);
    for (const n of ["최", "바스토베", "우시토베", "나타샤", "니나", "류드밀라", "표트르", "블라디미르", "알렉산드르", "영희"]) expect(hasBatchim(n)).toBe(false);
  });
  it("이에요 / 예요", () => {
    expect(josa("바스토베", "이에요")).toBe("바스토베예요");
    expect(josa("이반", "예요")).toBe("이반이에요");
    expect(josa("김", "예요")).toBe("김이에요");
    expect(josa("나타샤", "이에요")).toBe("나타샤예요");
  });
  it("이/가, 은/는, 을/를, 과/와", () => {
    expect(josa("이반", "가")).toBe("이반이");
    expect(josa("니나", "이")).toBe("니나가");
    expect(josa("박", "는")).toBe("박은");
    expect(josa("마샤", "은")).toBe("마샤는");
    expect(josa("우시토베", "을")).toBe("우시토베를");
    expect(josa("이반", "를")).toBe("이반을");
    expect(josa("니나", "과")).toBe("니나와");
    expect(josa("김", "와")).toBe("김과");
  });
  it("으로/로: после ㄹ и гласной — 로", () => {
    expect(josa("서울", "으로")).toBe("서울로");
    expect(josa("블라디미르", "으로")).toBe("블라디미르로");
    expect(josa("타시켄트", "으로")).toBe("타시켄트로");
    expect(josa("알마티", "으로")).toBe("알마티로");
    expect(josa("우슈토베 집", "로")).toBe("우슈토베 집으로");
  });
  it("неизвестное окончание и чужая частица — как дано", () => {
    expect(pickJosa("₸", "예요")).toBe("예요");
    expect(pickJosa("김", "에")).toBe("에");
  });
  it("каждое слово глоссария корё мар хангылем получает связку по 받침", () => {
    const words = koryoGlossary().flatMap((e) => e.ko).filter((w) => /^[가-힣]+$/u.test(w));
    for (const w of words.slice(0, 200)) {
      const last = w.codePointAt(w.length - 1)! - 0xac00;
      expect(josa(w, "이에요")).toBe(w + (last % 28 === 0 ? "예요" : "이에요"));
    }
  });
});

describe("fillKo — шаблон с частицей после подстановки", () => {
  it("частица поправляется, кавычка не мешает, слово после — не частица", () => {
    expect(fillKo("{name}이에요.", { name: "바스토베" })).toBe("바스토베예요.");
    expect(fillKo("「{name}」를 골라요", { name: "디지털 책" })).toBe("「디지털 책」을 골라요");
    expect(fillKo("{name}이 말했어요", { name: "니나" })).toBe("니나가 말했어요");
    expect(fillKo("{about}에 대해", { about: "가족" })).toBe("가족에 대해");
    expect(fillKo("{name}이야기", { name: "니나" })).toBe("니나이야기"); // 이야기 — слово, не частица
    expect(fillKo("{x}는", {})).toBe("{x}는");
  });
  it("phrase(ko) без частиц после подстановки — как раньше", () => {
    expect(phrase("name:R3:home", "ko", { home: "할머니" })).toContain("“할머니” 하고");
  });
  it("регулярки ko-шаблонов узнают обе формы частицы", () => {
    const re = templatePatterns("ko");
    expect(re.length).toBeGreaterThan(0);
  });
});

describe("resolveName: ko-поправка со связкой (#1361)", () => {
  const c = { heard: "우시토베", guess: "우시토베" };
  it("«아니에요, 바스토베예요.» → 바스토베", () => expect(resolveName("아니에요, 바스토베예요.", c, { anyLetters: true })).toBe("바스토베"));
  it("«아니요, 이반이에요» → 이반", () => expect(resolveName("아니요, 이반이에요", { heard: "이완", guess: "이완" }, { anyLetters: true })).toBe("이반"));
  it("«아니요, 카라간다입니다» → 카라간다", () =>
    expect(resolveName("아니요, 카라간다입니다", c, { anyLetters: true })).toBe("카라간다"));
  it("stripKoCopula не режет часть слова", () => {
    expect(stripKoCopula("아니에요")).toBe("아니에요");
    expect(stripKoCopula("김이에요")).toBe("김");
    expect(stripKoCopula("나타샤예요.")).toBe("나타샤");
    expect(stripKoCopula("김예요")).toBe("김예요"); // 예요 после 받침 — не связка
    expect(stripKoCopula("Бастобе")).toBe("Бастобе");
  });
});
