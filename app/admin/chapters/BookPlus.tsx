// Волна 5, чат E (#452 #548 #428; флаг book_assembler): блок /admin/chapters «Книга+» — то, что семья видит в «Решениях»
// на своей странице, глазами команды: «Рецепт семьи» (что выбрал код, проверка «каждое слово — из рассказа», перевод и
// почему его нет, не снят ли рецепт семьёй), сверка с анкетой, неразборчивые места и ответы семьи. Только чтение:
// решает семья на /f, текст книги никто не правит.
// А1е: содержимое (рецепты, противоречия, слова рассказчика) — только демо и раскрытым семьям; остальным — числа.
import { Card, Section } from "@/components/admin/ui";
import type { BookLevelView } from "@/lib/book/build";
import { conflictText } from "@/lib/book/level/conflicts";
import { profileConflictText } from "@/lib/book/level/profile";
import { readStoredRecipe, recipeHash } from "@/lib/book/level/recipe";
import { unclearText } from "@/lib/book/level/unclear";
import { conflictKey, profileKey, unclearKey } from "@/lib/decisions/items";
import { loadDecisions, type StoredDecision } from "@/lib/decisions/store";
import { HIDDEN_TEXT } from "@/lib/privacy/label";

const LANG_RU: Record<string, string> = { ko: "корейский", kk: "казахский" };

export async function BookPlus({
  levels,
  names,
  open,
}: {
  levels: readonly { id: string; level: BookLevelView }[];
  names: ReadonlyMap<string, string>;
  /** А1е: семьи, чьё содержимое можно показывать (демо и раскрытые) */
  open: ReadonlySet<string>;
}) {
  const shown = levels.filter(({ level }) => level.recipes.length || level.profile.length || level.unclear.length || level.conflicts.length);
  const decisions = new Map<string, StoredDecision[]>();
  for (const { id } of shown) if (open.has(id)) decisions.set(id, await loadDecisions(id).catch(() => []));
  return (
    <Section
      id="book-plus"
      title="Книга+ · «Решения» семьи и «Рецепт семьи»"
      hint="Что семья видит в блоке «Решения» на своей странице (в PDF его нет): противоречия между главами, расхождения с анкетой, неразборчивые места — и что она ответила. «Рецепт семьи» (подфлаг family_recipe) — слова рассказчика из рассказа о блюде; перевод — только если прошёл проверки перевода главы."
    >
      {shown.length === 0 ? <p className="text-sm text-muted">Вопросов к семьям и рецептов нет.</p> : null}
      {shown.map(({ id, level }) => {
        const stored = decisions.get(id) ?? [];
        const answer = (kind: string, key: string) => stored.find((d) => d.kind === kind && d.key === key)?.choice ?? null;
        const mark = (kind: string, key: string) => (answer(kind, key) === "keep" ? <span className="text-jade"> · семья: оставить как есть</span> : <span className="text-muted"> · ждёт семью</span>);
        return (
          <Card key={`plus-${id}`}>
            <p className="font-medium">{names.get(id) ?? id.slice(0, 8)}</p>
            <p className="text-sm text-muted">
              Рецептов — {level.recipes.length} (в книгу идёт {level.recipeCards.length}) · противоречий между главами — {level.conflicts.length} · расхождений с анкетой — {level.profile.length} ·
              неразборчивых мест — {level.unclear.length}
            </p>
            {!open.has(id) ? <p className="text-sm text-muted">Рецепты, вопросы и ответы семьи — {HIDDEN_TEXT}</p> : null}
            {(open.has(id) ? level.recipes : []).map((r) => {
              const row = stored.find((d) => d.kind === "recipe" && d.key === r.storyId);
              const saved = readStoredRecipe(row?.payload);
              const fresh = saved?.hash === recipeHash(r) ? saved : null;
              return (
                <div key={r.storyId} className="text-sm">
                  <p>
                    <span className="font-medium">Рецепт: {r.dish ?? "блюдо не названо"}</span>
                    {r.cook ? ` · кто готовил: ${r.cook}` : ""} · из рассказа «{r.storyTitle ?? r.storyId.slice(0, 8)}»
                    {row?.choice === "hide" ? <span className="text-seal"> · семья: не печатать</span> : null}
                  </p>
                  <p className="text-muted">Что нужно: {r.ingredients.join(", ")}</p>
                  <ol className="list-decimal pl-5 text-muted">
                    {r.steps.map((s, i) => (
                      <li key={i}>{s}</li>
                    ))}
                  </ol>
                  <p className="text-muted">
                    Перевод:{" "}
                    {fresh?.tried.length
                      ? fresh.tried.map((l) => `${LANG_RU[l] ?? l} — ${fresh.tr[l as "ko" | "kk"] ? "годен" : `нет (${fresh.reasons?.[l] ?? "не прошёл проверки"}), рецепт только по-русски`}`).join("; ")
                      : "ещё не делали — запустится, когда семья откроет свою страницу"}
                  </p>
                </div>
              );
            })}
            {open.has(id) && level.conflicts.length ? (
              <ul className="list-disc pl-5 text-sm">
                {level.conflicts.map((c, i) => (
                  <li key={`c${i}`}>
                    {conflictText(c)}
                    {mark("conflict", conflictKey(c))}
                  </li>
                ))}
              </ul>
            ) : null}
            {open.has(id) && level.profile.length ? (
              <ul className="list-disc pl-5 text-sm">
                {level.profile.map((c, i) => (
                  <li key={`p${i}`}>
                    {profileConflictText(c)} <span className="text-muted">(в рассказе: «{c.story.said}»)</span>
                    {mark("profile", profileKey(c))}
                  </li>
                ))}
              </ul>
            ) : null}
            {open.has(id) && level.unclear.length ? (
              <ul className="list-disc pl-5 text-sm">
                {level.unclear.map((p) => (
                  <li key={`u${p.storyId}`}>
                    {unclearText(p)}
                    {p.around.length ? <span className="text-muted"> Вокруг: {p.around.map((a) => `«${a}»`).join(", ")}</span> : null}
                    {mark("unclear", unclearKey(p))}
                  </li>
                ))}
              </ul>
            ) : null}
          </Card>
        );
      })}
    </Section>
  );
}
