// #441: правки имён в словаре, сделанные до #412, — восстановить прежнее написание псевдонимом и поправить facts глав.
// До #412 правка написания меняла только текст главы: в `stories.facts` осталось старое имя, и древо (loadTree) или шаг
// edit при пересборке главы возвращают его в словарь отдельной строкой («Зейнеп қызы», staging 29.11). Разбор без ИИ —
// lib/entities/legacy.ts: только однозначные пары «старое → новое» (запись, которую правила семья; новое написание есть в
// тексте главы, в facts — нет; написания похожи). Что делает apply:
//   • старое написание → скрытый псевдоним главной записи (same_as): новой строкой или из «вернувшейся» автоматической;
//   • facts этих глав — на новое написание. Текст глав, переводы и книга не трогаются.
// Неоднозначное не трогаем — строка в отчёте, решает человек («Это тот же…» в словаре семьи). Демо-семья — никогда.
// В лог и Summary — только id и числа, без имён: это семьи, а логи Actions публичные.
// Запуск: Actions → entity-aliases-backfill (target, families: короткие id или all, apply). По умолчанию — dry run.
import { appendFileSync } from "node:fs";
import { chapterText, type StoryTextRow } from "@/lib/book/texts";
import { legacyFacts, planLegacyAliases, type LegacyChapter } from "@/lib/entities/legacy";
import type { FamilyEntity, Story } from "@/lib/types";
import { notSeededFixtureFilter } from "@/lib/fixture"; // 2B: без фикстуры; демо v2+ (is_demo) — со всеми

const SB = (process.env.NEXT_PUBLIC_SUPABASE_URL ?? "").replace(/\/+$/, "");
const KEY = process.env.SUPABASE_SERVICE_ROLE_KEY ?? "";
const SEL = (process.env.BACKFILL_FAMILIES ?? "").trim();
const APPLY = process.env.BACKFILL_APPLY === "1";
const TARGET = process.env.BACKFILL_TARGET ?? "prod";
const H = { apikey: KEY, Authorization: `Bearer ${KEY}`, "content-type": "application/json" };

async function rest<T>(path: string, init: RequestInit = {}): Promise<T> {
  const res = await fetch(`${SB}/rest/v1/${path}`, { ...init, headers: { ...H, ...(init.headers ?? {}) } });
  if (!res.ok) throw new Error(`${path.split("?")[0]}: HTTP ${res.status} ${(await res.text()).slice(0, 160)}`);
  return (res.status === 204 ? null : await res.json()) as T;
}

/** story_texts глав (по 100 id за запрос); нет таблицы / ошибка — пусто: читаем колонки. */
async function storyTexts(ids: readonly string[]): Promise<StoryTextRow[]> {
  const rows: StoryTextRow[] = [];
  try {
    for (let i = 0; i < ids.length; i += 100)
      rows.push(...(await rest<StoryTextRow[]>(`story_texts?select=story_id,lang,title,text,quote&story_id=in.(${ids.slice(i, i + 100).join(",")})`)));
  } catch {
    return [];
  }
  return rows;
}

const short = (id: string) => id.slice(0, 8);
const WHY = { ambiguous: "кандидатов несколько", conflict: "в разных главах — разные записи", taken: "такое написание уже занято другой записью" } as const;

async function main() {
  if (!SB || !KEY || !SEL) throw new Error("Нужны NEXT_PUBLIC_SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY и BACKFILL_FAMILIES (короткие id или all)");
  const out: string[] = [];
  const log = (l = "") => {
    out.push(l);
    console.log(l);
  };
  const all = await rest<{ id: string }[]>(`families?select=id&${notSeededFixtureFilter()}&limit=1000`);
  const want = SEL === "all" ? null : SEL.split(",").map((s) => s.trim()).filter(Boolean);
  const families = want ? all.filter((f) => want.some((w) => f.id.startsWith(w))) : all;
  log(`# entity-aliases-backfill (#441) · ${TARGET} · ${new Date().toISOString()} · ${APPLY ? "ЗАПИСЬ" : "dry run"} · семей: ${families.length}`);
  log("");
  log("| семья | глав | старых написаний | псевдоним: добавить / из строки / уже есть | глав с правкой facts | неясных |");
  log("|---|---|---|---|---|---|");
  const details: string[] = [];
  const total = { renames: 0, chapters: 0, unclear: 0, failed: 0 };
  for (const fam of families) {
    const raw = await rest<Pick<Story, "id" | "title" | "quote" | "text_ru" | "title_ko" | "quote_ko" | "text_ko" | "facts">[]>(
      `stories?select=id,title,quote,text_ru,title_ko,quote_ko,text_ko,facts&family_id=eq.${fam.id}&status=eq.ready&parent_story_id=is.null&order=created_at.asc&limit=500`,
    );
    if (!raw.length) continue;
    const texts = await storyTexts(raw.map((c) => c.id));
    const chapters: LegacyChapter[] = raw.map((c) => {
      const ru = chapterText(c, texts, "ru");
      return { id: c.id, title: ru.title, quote: ru.quote, text_ru: ru.text, facts: Array.isArray(c.facts) ? c.facts : [] };
    });
    const entities = await rest<FamilyEntity[]>(`family_entities?select=*&family_id=eq.${fam.id}&limit=1000`);
    const plan = planLegacyAliases(entities, chapters);
    if (!plan.renames.length && !plan.unclear.length) continue;
    const facts = legacyFacts(plan, chapters);
    const n = (k: "insert" | "convert" | "none") => plan.renames.filter((r) => r.alias.do === k).length;
    log(`| ${short(fam.id)} | ${chapters.length} | ${plan.renames.length} | ${n("insert")} / ${n("convert")} / ${n("none")} | ${facts.size} | ${plan.unclear.length} |`);
    total.renames += plan.renames.length;
    total.chapters += facts.size;
    total.unclear += plan.unclear.length;
    for (const r of plan.renames) {
      const how = r.alias.do === "insert" ? "псевдоним — добавить" : r.alias.do === "convert" ? `строка ${short(r.alias.rowId)} → псевдоним` : "псевдоним уже есть";
      details.push(`- ${short(fam.id)}: запись ${short(r.entityId)} (${r.kind === "person" ? "человек" : "место"}) — ${how}; facts глав: ${r.chapters.map(short).join(", ")}`);
    }
    for (const u of plan.unclear) {
      details.push(`- 🟡 ${short(fam.id)}: неясно — ${WHY[u.why]}; главы: ${u.chapters.map(short).join(", ")}; записи: ${u.candidates.map(short).join(", ") || "—"} → «Это тот же…» в словаре семьи`);
    }
    if (!APPLY) continue;

    for (const r of plan.renames) {
      try {
        if (r.alias.do === "insert") {
          await rest("family_entities", {
            method: "POST",
            headers: { Prefer: "return=minimal" },
            body: JSON.stringify({ family_id: fam.id, kind: r.kind, name_ru: r.from, name_ko: null, description: null, story_ids: [], source: "auto", same_as: r.entityId }),
          });
        } else if (r.alias.do === "convert") {
          // «вернувшаяся строка» → псевдоним главной записи; её главы — главной записи (как «Это тот же…», #412)
          const main = entities.find((e) => e.id === r.entityId)!;
          await rest(`family_entities?id=eq.${r.alias.rowId}`, { method: "PATCH", headers: { Prefer: "return=minimal" }, body: JSON.stringify({ same_as: r.entityId, source: "auto", story_ids: [], description: null, name_ko: null }) });
          const story_ids = [...new Set([...(main.story_ids ?? []), ...r.alias.storyIds, ...r.chapters])];
          await rest(`family_entities?id=eq.${r.entityId}`, { method: "PATCH", headers: { Prefer: "return=minimal" }, body: JSON.stringify({ story_ids }) });
          main.story_ids = story_ids;
        }
      } catch (e) {
        total.failed += 1;
        details.push(`- 🔴 ${short(fam.id)}: запись ${short(r.entityId)} — псевдоним не записан: ${(e as Error).message.slice(0, 120)}`);
      }
    }
    for (const [id, next] of facts) {
      try {
        await rest(`stories?id=eq.${id}`, { method: "PATCH", headers: { Prefer: "return=minimal" }, body: JSON.stringify({ facts: next }) });
      } catch (e) {
        total.failed += 1;
        details.push(`- 🔴 ${short(fam.id)}: глава ${short(id)} — facts не записаны: ${(e as Error).message.slice(0, 120)}`);
      }
    }
  }
  log("");
  log(`Итого: старых написаний **${total.renames}**, глав с правкой facts **${total.chapters}**, неясных **${total.unclear}**${total.failed ? `, ошибок записи **${total.failed}**` : ""}.`);
  if (details.length) {
    log("");
    for (const d of details.slice(0, 200)) log(d);
    if (details.length > 200) log(`… и ещё ${details.length - 200}`);
  }
  if (!APPLY) log("\nDry run: ничего не записано. Запустите с apply = true.");
  if (process.env.GITHUB_STEP_SUMMARY) appendFileSync(process.env.GITHUB_STEP_SUMMARY, out.join("\n") + "\n");
  if (total.failed) process.exit(1);
}

main().catch((e) => {
  console.error(e instanceof Error ? e.message : e);
  process.exit(1);
});
