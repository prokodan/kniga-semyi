// ОТК с флагом multi_topic (#677): чужие куски глазами читателя — две строки отчёта из #745:
//   «Глав открывается чужим куском» и «Кусков из одного предложения». По ним видно, что меняют правки раскладки
// (lib/book/assemble/fragments.ts): кусок-одно-предложение в начале главы держится на фразе, оставшейся в другой главе.
// Считает прогон (eval/otk/run.ts, MultiTopicPieces.foreign); в матрице числа личности едут файлом parts/<личность>.pieces,
// раздел отчёта собирает CLI (журнал задачи, summary, комментарий PR). Только личности eval.
import { blockRu } from "./diag";
import type { MultiTopicPieces } from "./run";

/** Сколько примеров (глава и текст куска) печатаем под таблицей. */
const EXAMPLES = 12;

const of = (n: number, m: number) => `${n} из ${m}`;

export interface PiecesTotals {
  /** глав, которые открываются чужим куском / глав, куда пришёл хотя бы один кусок */
  opened: number;
  chaptersWith: number;
  /** кусков из одного предложения / кусков, пришедших в главы */
  oneSentence: number;
  total: number;
}

export function piecesTotals(list: readonly Pick<MultiTopicPieces, "foreign">[]): PiecesTotals {
  return list.reduce<PiecesTotals>(
    (t, p) => ({ opened: t.opened + p.foreign.openedBy.length, chaptersWith: t.chaptersWith + p.foreign.chaptersWith, oneSentence: t.oneSentence + p.foreign.oneSentence.length, total: t.total + p.foreign.total }),
    { opened: 0, chaptersWith: 0, oneSentence: 0, total: 0 },
  );
}

/** Строка журнала задачи личности. */
export function piecesLogLine(p: MultiTopicPieces): string {
  const f = p.foreign;
  return `    чужие куски (#745): глав открывается чужим куском — ${of(f.openedBy.length, f.chaptersWith)} глав с кусками · кусков из одного предложения — ${of(f.oneSentence.length, f.total)}`;
}

/** Раздел отчёта: две строки (#745) по всем личностям прогона с флагом и по каждой, ниже — какие главы и какие куски. Пусто — "". */
export function renderPiecesMarkdown(list: readonly MultiTopicPieces[]): string {
  const rows = [...list].sort((a, b) => a.persona.localeCompare(b.persona));
  if (!rows.length) return "";
  const t = piecesTotals(rows);
  const L: string[] = [
    "### 🧩 Чужие куски глазами читателя (флаг `multi_topic`, #745)",
    "",
    `| | Всего | ${rows.map((p) => p.persona).join(" | ")} |`,
    `| --- | --- | ${rows.map(() => "---").join(" | ")} |`,
    `| **Глав открывается чужим куском** (из глав, куда пришли куски) | **${of(t.opened, t.chaptersWith)}** | ${rows.map((p) => of(p.foreign.openedBy.length, p.foreign.chaptersWith)).join(" | ")} |`,
    `| **Кусков из одного предложения** (из перенесённых) | **${of(t.oneSentence, t.total)}** | ${rows.map((p) => of(p.foreign.oneSentence.length, p.foreign.total)).join(" | ")} |`,
    "",
    "Чем меньше, тем лучше: кусок из одного предложения в начале главы держится на фразе, оставшейся в другой главе («он», «хотя», «помните, я рассказывала»).",
  ];
  const opened = rows.flatMap((p) => p.foreign.openedBy.map((o) => `- ${p.persona} · «${blockRu(o.block)}» (${o.shown === "chapter" ? "главой" : o.shown === "stories" ? "рассказами" : "не оценено"}) открывается куском из «${blockRu(o.from)}» (${o.items.join(", ")}; предложений: ${o.sentences}): «${o.text}»`));
  const openedKeys = new Set(rows.flatMap((p) => p.foreign.openedBy.map((o) => `${p.persona}|${o.block}|${o.text}`)));
  const single = rows.flatMap((p) => p.foreign.oneSentence.filter((o) => !openedKeys.has(`${p.persona}|${o.to}|${o.text}`)).map((o) => `- ${p.persona} · одно предложение из «${blockRu(o.from)}» в «${blockRu(o.to)}» (${o.items.join(", ")}): «${o.text}»`));
  const examples = [...opened, ...single];
  if (examples.length) L.push("", ...examples.slice(0, EXAMPLES), ...(examples.length > EXAMPLES ? [`- … и ещё ${examples.length - EXAMPLES}`] : []));
  return L.join("\n");
}
