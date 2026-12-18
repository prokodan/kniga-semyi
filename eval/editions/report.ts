// В2c (#1507): отчёт eval версий книги — таблица в markdown (комментарий к PR / eval/reports). Только числа и id
// вымышленных персонажей — без текстов рассказов.
import type { Edition } from "@/content/editions";
import { BOOK_VERSION_RU } from "@/lib/otk/spec";

export interface MatrixRow {
  persona: string;
  lang: string;
  edition: Edition;
  asked: number;
  expected: number;
  must: number;
  mustAnswered: number;
  followups: number;
  maxFollowups: string;
  chapters: number;
  chaptersExpected: number;
  shownAsChapter: number;
  words: number;
  lengthMin: number;
  lengthMax: number;
  lengthGate: string;
  factsTotal: number;
  factsLost: number;
  kinAsked: number;
  pass: boolean;
}

export interface KinRow {
  lang: string;
  kinPairs: number;
  kinExpected: number;
  verbatim: boolean;
  signatures: boolean;
  kinLost: number;
  hardAsked: number;
  kinGate: string;
  voices: number;
  voicesVerbatim: boolean;
  voiceSignatures: boolean;
  voicesGate: string;
  pass: boolean;
}

export interface UpgradeRow {
  lang: string;
  at: string;
  before: number;
  after: number;
  storiesLost: number;
  added: number;
  addedAsked: number;
  kinAsked: number;
  chaptersBefore: number;
  chaptersAfter: number;
  stale: number;
  factsLost: number;
  pass: boolean;
}

const ok = (b: boolean) => (b ? "✅" : "🔴");
const r2 = (n: number) => (Number.isFinite(n) ? n.toFixed(2) : "—");

export function renderReport(o: { matrix: MatrixRow[]; kin: KinRow[]; upgrade: UpgradeRow[]; notes: string[] }): string {
  const all = [...o.matrix, ...o.kin, ...o.upgrade];
  const red = all.filter((r) => !r.pass).length;
  const lines: string[] = [
    `## eval версий книги (В2c, #1507) — ${red ? `🔴 ${red} из ${all.length}` : `✅ ${all.length} из ${all.length}`}`,
    "",
    "ИИ — заглушка (mock), сборщик глав — настоящий, сборка «абзац на рассказ» дословно. Прогон проверяет код версий (какие вопросы звучат, уточнения, раскладку рассказов по главам, путь фактов до книги), а не качество модели.",
    "",
    "### Персонажи × версии × языки",
    "",
    "| Язык | Версия | Вопросов (звучало / по версии) | Обязательных | Уточнений (всего · макс. на вопрос / лимит) | Глав (есть / по версии · главой) | Слов в книге | Длина главы к рассказам (мин–макс · ворота) | Потерь фактов | Вопросов родных | |",
    "| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |",
  ];
  for (const r of o.matrix)
    lines.push(
      `| ${r.lang} | ${BOOK_VERSION_RU[r.edition]} | ${r.asked} / ${r.expected} | ${r.mustAnswered} / ${r.must} | ${r.followups} · ${r.maxFollowups} | ${r.chapters} / ${r.chaptersExpected} · ${r.shownAsChapter} | ${r.words} | ${r2(r.lengthMin)}–${r2(r.lengthMax)} · ${r.lengthGate} | ${r.factsLost} из ${r.factsTotal} | ${r.kinAsked} | ${ok(r.pass)} |`,
    );
  lines.push(
    "",
    "### «Внуки спрашивают» и «Голоса семьи» (Полная)",
    "",
    "| Язык | Пар «вопрос → ответ» | Ответы дословно | Подписи «имя, возраст» | Потерь в ответах | Трудный вопрос прозвучал | Глава по версии | Голосов (лимит 3) | Голоса дословно | Подписи «имя, кто» | Голоса по версии | |",
    "| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |",
  );
  for (const r of o.kin)
    lines.push(
      `| ${r.lang} | ${r.kinPairs} / ${r.kinExpected} | ${ok(r.verbatim)} | ${ok(r.signatures)} | ${r.kinLost} | ${r.hardAsked} | ${r.kinGate} | ${r.voices} | ${ok(r.voicesVerbatim)} | ${ok(r.voiceSignatures)} | ${r.voicesGate} | ${ok(r.pass)} |`,
    );
  lines.push(
    "",
    "### Апгрейд Короткая → Полная посреди интервью",
    "",
    "| Язык | Апгрейд на вопросе | Рассказов до → после | Потеряно рассказов | Новых вопросов (прозвучало / добавлено) | Вопросов родных после | Глав до → после | Устаревших глав | Потерь фактов | |",
    "| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |",
  );
  for (const r of o.upgrade)
    lines.push(`| ${r.lang} | ${r.at} | ${r.before} → ${r.after} | ${r.storiesLost} | ${r.addedAsked} / ${r.added} | ${r.kinAsked} | ${r.chaptersBefore} → ${r.chaptersAfter} | ${r.stale} | ${r.factsLost} | ${ok(r.pass)} |`);
  if (o.notes.length) lines.push("", "### Заметки", "", ...o.notes.map((n) => `- ${n}`));
  return `${lines.join("\n")}\n`;
}
