// #446: eval интервью по костяку на тестовых личностях — в mock (порядок, окна и правило имён — без ИИ, поэтому показательны).
import { describe, expect, it } from "vitest";
import { createRouter } from "@/lib/ai/router";
import { MemoryStore } from "@/lib/ai/store";
import { inputSchemas, type AiOutput } from "@/lib/ai/types";
import { promptVariant } from "@/lib/ai/prompts";
import { SPINE_CASES, SPINE_PERSONAS, checkCase, checkWalk, renderSpineEval, runSpineEval, scriptedReply, walkInterview } from "./interview-spine";
import { loadPersona } from "./sim/persona";

/** Мама, папа, супруг(а) — по файлам личностей (#1697: без флага мамой Людмилы записан Валера) */
const PARENTS_AND_SPOUSE: Record<string, (string | null)[]> = {
  saule: ["Күләш", "Ахмет Жақсыбекұлы", "Серік Омаров"],
  lyudmila: ["Ли Анна", "Пак Николай", "Тен Виктор"],
  nikolai: ["Мария Степановна", "Пётр Иванович", "Галина"],
  oksana: ["Ганна Николаевна", "Тарас Остапович", null],
};

const ai = () => createRouter({ store: new MemoryStore(), mode: () => "mock" });

describe("#446 eval интервью по костяку: тестовые личности", () => {
  it("у каждой личности есть пол, год рождения и ответы на новые вопросы v2 (сценарий сборщика #425 не тронут)", () => {
    for (const key of SPINE_PERSONAS) {
      const p = loadPersona(key);
      expect(p.gender, key).toBeDefined();
      expect(p.birthYear, key).toBeGreaterThan(1940);
      expect(p.scriptV2.map((s) => s.questionId), key).toEqual(expect.arrayContaining(["roots-06", "love-06", "hardship-06", "legacy-06"]));
      expect(p.script.some((s) => ["roots-06", "love-06", "legacy-06", "youth-06", "hardship-06"].includes(s.questionId)), key).toBe(false);
      expect(p.generic.year, key).toBeTruthy();
    }
    expect(loadPersona("nikolai").scriptV2.map((s) => s.questionId)).toContain("youth-06");
    // прежние персонажи читаются как раньше
    expect(loadPersona("kim").scriptV2).toEqual([]);
  });

  it("флаг включён: имена мамы и папы известны у всех четырёх, must → nice, окна по году, армия — только Николаю", async () => {
    for (const key of SPINE_PERSONAS) {
      const persona = loadPersona(key);
      const walk = await walkInterview({ persona, ai: ai(), flag: true });
      const check = checkWalk(walk, persona);
      expect(walk.stoppedBy, key).toBeNull();
      expect(check.orderBreaks, key).toEqual([]);
      expect(check.windowBreaks, key).toEqual([]);
      const names = Object.fromEntries(check.names.map((n) => [n.who, n.value]));
      expect(names["мама"], key).toBeTruthy();
      expect(names["папа"], key).toBeTruthy();
      expect(walk.order.some((x) => x.id === "youth-06"), key).toBe(key === "nikolai");
      // новые must-вопросы заданы: братья и сёстры, дети, внуки
      for (const id of ["roots-06", "love-06", "legacy-06"]) expect(walk.order.map((x) => x.id), `${key} ${id}`).toContain(id);
      // имя близкого спрашиваем не больше одного раза на человека
      for (const q of ["roots-02", "roots-03", "love-01"]) {
        expect(walk.followups.filter((f) => f.questionId === q && /как\s.*звали/.test(f.text)).length, `${key} ${q}`).toBeLessThanOrEqual(1);
      }
    }
  }, 30_000);

  it("#1697 interview_kin: мама, папа и супруг(а) — свои у каждой личности, порядок вопросов прежний", async () => {
    for (const key of SPINE_PERSONAS) {
      const persona = loadPersona(key);
      const off = await walkInterview({ persona, ai: ai(), flag: true });
      const on = await walkInterview({ persona, ai: ai(), flag: true, ownKin: true });
      const check = checkWalk(on, persona);
      expect(on.stoppedBy, key).toBeNull();
      expect(check.orderBreaks, key).toEqual([]);
      expect(check.windowBreaks, key).toEqual([]);
      expect(check.names.map((n) => n.value), key).toEqual(PARENTS_AND_SPOUSE[key]);
      expect(on.spine!.children, key).toBe(off.spine!.children);
      for (const id of ["roots-06", "love-06", "legacy-06"]) expect(on.order.map((x) => x.id), `${key} ${id}`).toContain(id);
      // лишних вопросов флаг не добавляет: личности рассказывают о своих
      expect(on.order.map((x) => x.id), key).toEqual(off.order.map((x) => x.id));
    }
  }, 60_000);

  it("Сәуле: «Вы называли её апа, а как её звали по имени?» → Күләш; «көке» → Ахмет Жақсыбекұлы", async () => {
    const persona = loadPersona("saule");
    const walk = await walkInterview({ persona, ai: ai(), flag: true, blocks: ["roots"] });
    expect(walk.followups.map((f) => f.text)).toEqual(expect.arrayContaining(["Вы называли её апа, а как её звали по имени?", "Вы называли его көке, а как его звали по имени?"]));
    expect(walk.spine!.slots!["R3.name"]!.value).toBe("Күләш");
    expect(walk.spine!.slots!["R4.name"]!.value).toBe("Ахмет Жақсыбекұлы");
    expect(walk.spine!.birth_year).toBe(1949);
    expect(walk.spine!.heard).toContain("war");
    expect(walk.order.map((x) => x.id)).toEqual(["roots-01", "roots-06", "roots-02", "roots-03", "roots-04", "roots-kz-01", "roots-kz-02", "roots-05"]);
  });

  it("окна: Людмила (1947, корё-сарам) — 1937 как память семьи; Николай (1951) — война звучала («с войны с осколком») → уточнение, а не вопрос заново (#486)", async () => {
    const l = await walkInterview({ persona: loadPersona("lyudmila"), ai: ai(), flag: true });
    expect(l.order.map((x) => x.id)).toEqual(expect.arrayContaining(["hardship-02", "hardship-03", "hardship-06"]));
    const n = await walkInterview({ persona: loadPersona("nikolai"), ai: ai(), flag: true });
    expect(n.spine!.heard).toContain("war");
    const war = n.order.find((x) => x.id === "hardship-02");
    expect(war?.text).toBe("Вы рассказывали: «Отец с войны с осколком в ноге пришёл, хромал всю жизнь». Что ещё об этом рассказывали в семье? Можно не отвечать.");
    expect(n.order.map((x) => x.id)).toContain("hardship-06");
  }, 20_000);

  it("ответ личности на уточнение: из сценария по смыслу, «Правильно ли я поняла» — «да», иначе общие ответы", () => {
    const p = loadPersona("saule");
    const entry = p.script.find((s) => s.questionId === "roots-02")!;
    const used = new Set<string>();
    expect(scriptedReply(p, entry, "Вы называли её апа, а как её звали по имени?", used)).toBe("Күләш. Но мы её только апа называли.");
    expect(scriptedReply(p, entry, "Правильно ли я поняла: Күләш?", used)).toBe("Да, Күләш.");
    expect(scriptedReply(p, undefined, "А сколько вам тогда было лет?", used)).toBe(p.generic.year);
  });

  it("кейсы #419 / #432: входы проходят схему и идут в completeness.v2; проверка ловит «спросили известное»", () => {
    for (const c of SPINE_CASES) {
      const parsed = inputSchemas.completeness.parse(c.input);
      expect(promptVariant("completeness", parsed), c.id).toBe(c.variant === "v1" ? undefined : (c.variant ?? "v2"));
    }
    const out = (o: Partial<AiOutput<"completeness">>): AiOutput<"completeness"> => ({ covered: [], missing: [], followup: null, done: true, offTopicBlock: null, ...o });
    const work = SPINE_CASES.find((c) => c.id === "saule-work-02")!;
    expect(checkCase(work, out({ followup: "А где это было — какое это было место?" })).ok).toBe(false);
    expect(checkCase(work, out({ followup: "А сколько вам тогда было лет?" })).ok).toBe(true);
    const borscht = SPINE_CASES.find((c) => c.id === "oksana-traditions-02")!;
    expect(checkCase(borscht, out({})).ok).toBe(false);
    expect(checkCase(borscht, out({ followup: "А что она клала в борщ сначала, а что потом?" })).ok).toBe(true);
    const tambov = SPINE_CASES.find((c) => c.id === "nikolai-roots-04")!;
    expect(checkCase(tambov, out({})).ok).toBe(false);
    expect(checkCase(tambov, out({ unsure: { heard: "Томбора", guess: "Тамбова" } })).ok).toBe(true);
    const apa = SPINE_CASES.find((c) => c.id === "saule-roots-02")!;
    expect(checkCase(apa, out({ slots: [{ id: "R3.name", value: "апа", sure: true }] })).ok).toBe(false);
    expect(checkCase(apa, out({ slots: [{ id: "R3.home_name", value: "апа", sure: true }] })).ok).toBe(true);
    // QA-аудит 04.12 (#826): уточнение и следующий вопрос — не про отсутствие внуков и не про смерть мужа; G1 не задет
    const kids = SPINE_CASES.find((c) => c.id === "audit-826-grandkids-multi")!;
    expect(checkCase(kids, out({ followup: "Вы рассказывали: «Внуков у нас нет». А планировались ли они или как складывалась жизнь ваших детей?" })).ok).toBe(false);
    expect(checkCase(kids, out({ touched: [{ item: "G1", level: "partial", missing: [], cue: "Внуков у нас нет", quote: { start: "Внуков", end: "нет" } }] })).ok).toBe(false);
    expect(checkCase(kids, out({ next: { questionId: "roots-03", bridge: "", text: "А как ваш муж Николай относился к маме?" } })).ok).toBe(false);
    expect(checkCase(kids, out({ followup: "А какую песню мама пела чаще всего?" })).ok).toBe(true);
    // п. 1.3: год рождения из анкеты
    const year = SPINE_CASES.find((c) => c.id === "audit-anketa-year-v2")!;
    expect(checkCase(year, out({ followup: "А в каком году вы родились?" })).ok).toBe(false);
    expect(checkCase(year, out({ followup: "А как звали ваших братьев и сестёр?" })).ok).toBe(true);
  });

  it("отчёт для комментария PR: таблица по личностям и «Корни» Сәуле (#926: без прогона «без флага»)", async () => {
    const personas = SPINE_PERSONAS.map((k) => loadPersona(k));
    const r = await runSpineEval(ai(), { real: false, personas });
    const md = renderSpineEval(r);
    expect(md).toContain("интервью по костяку (#446)");
    expect(md).not.toContain("| выкл |");
    expect(r.before).toBeNull();
    expect(md).toContain("| saule | вкл |");
    expect(md).toContain("Сәуле, «Корни» — флаг включён");
    expect(md).toContain("Вы называли её апа, а как её звали по имени?");
    expect(r.cases).toEqual([]); // кейсы — только с настоящей моделью
  }, 30_000);
});
