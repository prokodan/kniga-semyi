// Р1а: семьи, чьё древо автоматика собирает из глав, — такие, какими их отдаёт база: вопрос и текст главы на месте,
// `assembler: true` (lib/db/tree). Ким и Ли — примеры из fixtures/sample; третья семья — казахские обращения, муж из ответа
// «как познакомились» и предки без связей (жеті ата). Все вымышленные; только тесты.
import {
  FIXTURE_ENTITIES,
  FIXTURE_FAMILY,
  FIXTURE_KIOSK_ENTITIES,
  FIXTURE_KIOSK_FAMILY,
  FIXTURE_KIOSK_STORY_SEEDS,
  FIXTURE_KIOSK_STORYTELLER,
  FIXTURE_STORY_SEEDS,
  FIXTURE_STORYTELLER,
} from "@/fixtures/sample/family";
import type { TreeChapter, TreePerson, TreeSource } from "../build";

const uuid = (n: number) => `00000000-0000-4000-8000-${n.toString(16).padStart(12, "0")}`;

function fromSample(
  family: { id: string },
  storyteller: typeof FIXTURE_STORYTELLER | typeof FIXTURE_KIOSK_STORYTELLER,
  seeds: typeof FIXTURE_STORY_SEEDS,
  words: typeof FIXTURE_ENTITIES,
  base: number,
): TreeSource {
  const byKey = new Map(seeds.map((s) => [s.key, s.id]));
  return {
    familyId: family.id,
    assembler: true,
    storytellers: [{ ...storyteller, created_at: "2026-11-20T10:00:00Z", entity_id: null }],
    chapters: seeds.map((s) => ({ id: s.id, storyteller_id: storyteller.id, facts: s.facts, question_id: s.question_id, text_ru: s.edit.text_ru })),
    entities: words.map((e, i) => ({
      id: uuid(base + i),
      family_id: family.id,
      kind: e.kind,
      name_ru: e.name_ru,
      name_ko: e.name_ko,
      description: e.description,
      story_ids: e.stories.map((k) => byKey.get(k)!).filter(Boolean),
      source: "auto",
      birth_year: null,
      death_year: null,
      gender: null,
      same_as: null,
    })),
    relations: [],
  };
}

/** Семья Ким: рассказчик, жена, отец и мать без имён, брат; учительница — не на древе */
export const kimFamily = () => fromSample(FIXTURE_FAMILY, FIXTURE_STORYTELLER, FIXTURE_STORY_SEEDS, FIXTURE_ENTITIES, 0xa1700);
/** Ли Нина (киоск): рассказчица, муж, дети, внучка */
export const liFamily = () => fromSample(FIXTURE_KIOSK_FAMILY, FIXTURE_KIOSK_STORYTELLER, FIXTURE_KIOSK_STORY_SEEDS, FIXTURE_KIOSK_ENTITIES, 0xa1800);

const KZ_FAMILY = uuid(0xa166);
const KZ_STORYTELLER = uuid(0xa167);
const person = (value: string, relation?: string) => ({ type: "person" as const, value, ...(relation ? { relation } : {}) });

const KZ_CHAPTERS: Omit<TreeChapter, "storyteller_id">[] = [
  {
    id: "kz-roots",
    question_id: "roots-01",
    text_ru: "Родилась я весной 1951 года. Көке пас табун, апа ткала ковры, а әже Рабиға знала все песни.",
    facts: [person("Оспан", "отец"), person("Рабиға", "бабушка"), person("Тілеу", "дед"), person("Мырзабек", "предок"), person("Қожан", "предок"), person("Шоқай", "предок")],
  },
  { id: "kz-love", question_id: "love-01", text_ru: "На свадьбе у соседей Болат играл на домбре, а я подпевала.", facts: [person("Болат")] },
  { id: "kz-kids", question_id: "legacy-03", text_ru: "Сәуле — архитектор, Марат водит поезда.", facts: [person("Сәуле", "ребенок"), person("Марат", "ребенок")] },
  { id: "kz-grandkids", question_id: "legacy-05", text_ru: "Марат привёз Алину и Тимура на каникулы.", facts: [person("Марат"), person("Алина", "внучка"), person("Тимур", "внук")] },
];

/** Казахская семья: «апа» и «көке» без имён, муж из ответа о знакомстве, предки по порядку упоминания */
export function kazakhFamily(): TreeSource {
  const entities = new Map<string, TreePerson>();
  for (const ch of KZ_CHAPTERS) {
    for (const f of ch.facts ?? []) {
      const cur = entities.get(f.value);
      if (cur) cur.story_ids = [...(cur.story_ids ?? []), ch.id];
      else
        entities.set(f.value, {
          id: uuid(0xa1900 + entities.size),
          family_id: KZ_FAMILY,
          kind: "person",
          name_ru: f.value,
          name_ko: null,
          description: f.relation ?? null,
          story_ids: [ch.id],
          source: "auto",
          birth_year: null,
          death_year: null,
          gender: null,
          same_as: null,
        });
    }
  }
  return {
    familyId: KZ_FAMILY,
    assembler: true,
    storytellers: [{ id: KZ_STORYTELLER, name: "Гүлсім Оспанқызы", name_ko: null, birth_year: 1951, death_year: null, photo_url: null, created_at: "2026-11-29T12:00:00Z", entity_id: null }],
    entities: [...entities.values()],
    chapters: KZ_CHAPTERS.map((c) => ({ ...c, storyteller_id: KZ_STORYTELLER })),
    relations: [],
  };
}
