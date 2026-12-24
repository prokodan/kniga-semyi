// #778 (хвост U3 #781): уже собранные словари семей — через сегодняшние правила. Разбор без ИИ — lib/entities/cleanup.ts
// (сами правила — функции конвейера, словаря и древа: properName / cleanFacts / lowerCommonWords, koryoKin, planTree,
// respell). Что делает apply по семье:
//   • places — место автоматики, ни одно слово которого расшифровка не называет с заглавной («Товарнике», «Рисе»;
//     «шахта имени Ленина» остаётся), — удалить из словаря и из facts его глав;
//   • kin    — «Амани» / «омони» → слово семьи «омани» (добавить, переименовать или дописать главы); в facts
//     «Амани Пак Ён Сук» → «Пак Ён Сук» (relation «мама»);
//   • merge  — человек без имени + названный с той же ролью у того же рассказчика → один человек: безымянный становится
//     скрытым прежним написанием названного (same_as, как «Это тот же…» в словаре, но без замены в текстах). Родство —
//     как в древе этой семьи (флаг kin_phrases, #1702); флаги сайта не прочитались — правило пропускается;
//   • ko     — корейское написание места автоматики пересчитать (глоссарий → прежнее, если похоже → транслитерация),
//     прежнее написание заменить в корейском тексте глав;
//   • text   — слово, убранное из мест как бытовое, с заглавной посреди фразы в готовом русском тексте — со строчной
//     («на Рисе» → «на рисе»); работает вместе с places. Имена и прочие слова с заглавной не трогаем.
// Не трогает: записи «✓ проверено семьёй» (source = family; им только дописываются главы), прежние написания, текст
// главы, который правила семья, и главу с переводом ИИ без колонок (kk — он бы удалился триггером), фикстуру (2B: демо v2+ — как все).
// Меняется текст (ru / ko) — готовая книга семьи помечается «устарела» (status draft), как при правке словаря.
// В лог и Summary — только id, числа и первая буква слова: это семьи, а логи Actions публичные. Слова-«места», которые
// удаляются, целиком показывает вход show_words (по умолчанию выключен) — бытовые слова, не имена людей.
// Запуск: Actions → entities-cleanup (target: staging | prod, families: короткие id или all, apply). По умолчанию dry run.
import { appendFileSync } from "node:fs";
import { chapterText, type StoryTextRow } from "@/lib/book/texts";
import { CLEANUP_RULES, cleanupIsEmpty, planDictionaryCleanup, type CleanupChapter, type CleanupEntity, type CleanupNote, type CleanupRule } from "@/lib/entities/cleanup";
import { attachChildren, fullSource } from "@/lib/pipeline/sources";
import type { TreeEdge, TreeStoryteller } from "@/lib/tree/build";
import type { Story } from "@/lib/types";
import { loadSiteFlags, type FlagFamily } from "./site-flags";
import { notSeededFixtureFilter } from "@/lib/fixture"; // 2B: без фикстуры; демо v2+ (is_demo) — со всеми

const SB = (process.env.NEXT_PUBLIC_SUPABASE_URL ?? "").replace(/\/+$/, "");
const KEY = process.env.SUPABASE_SERVICE_ROLE_KEY ?? "";
const SEL = (process.env.CLEANUP_FAMILIES ?? "").trim();
const APPLY = process.env.CLEANUP_APPLY === "1";
const TARGET = process.env.CLEANUP_TARGET ?? "staging";
/** #1702: сайт той же цели — по его флагам склейка читает родство, как древо */
const SITE = (process.env.CLEANUP_SITE_URL ?? "").trim();
const SHOW_WORDS = process.env.CLEANUP_SHOW_WORDS === "1";
const H = { apikey: KEY, Authorization: `Bearer ${KEY}`, "content-type": "application/json" };
const MINIMAL = { Prefer: "return=minimal" };

function rulesFromEnv(): CleanupRule[] {
  const raw = (process.env.CLEANUP_RULES ?? "").trim();
  if (!raw || raw === "all") return [...CLEANUP_RULES];
  const list = raw.split(",").map((s) => s.trim()).filter(Boolean);
  const bad = list.filter((r) => !(CLEANUP_RULES as readonly string[]).includes(r));
  if (bad.length) throw new Error(`Неизвестные правила: ${bad.join(", ")}. Есть: ${CLEANUP_RULES.join(", ")} или all`);
  return list as CleanupRule[];
}

async function rest<T>(path: string, init: RequestInit = {}): Promise<T> {
  const res = await fetch(`${SB}/rest/v1/${path}`, { ...init, headers: { ...H, ...(init.headers ?? {}) } });
  if (!res.ok) throw new Error(`${path.split("?")[0]}: HTTP ${res.status} ${(await res.text()).slice(0, 160)}`);
  const body = await res.text();
  return (body ? JSON.parse(body) : null) as T;
}

type TextRow = StoryTextRow & { origin?: string | null };

/** story_texts глав (по 100 id за запрос). Ошибка — исключение: без отметки «правила семья» текст трогать нельзя. */
async function storyTexts(ids: readonly string[]): Promise<TextRow[]> {
  const rows: TextRow[] = [];
  for (let i = 0; i < ids.length; i += 100)
    rows.push(...(await rest<TextRow[]>(`story_texts?select=story_id,lang,title,text,quote,origin&story_id=in.(${ids.slice(i, i + 100).join(",")})`)));
  return rows;
}

type StoryRow = Pick<
  Story,
  "id" | "storyteller_id" | "question_id" | "status" | "parent_story_id" | "transcript" | "followups" | "facts" | "title" | "quote" | "text_ru" | "title_ko" | "quote_ko" | "text_ko" | "created_at"
>;

const short = (id: string) => id.slice(0, 8);
/** Слово в отчёте: первая буква и длина — в публичный лог имена не пишем. */
const mask = (s: string) => `«${[...s][0] ?? ""}…» (${[...s].length} букв)`;
const WORD_DO = { insert: "добавить", stories: "дописать главы", rename: "переименовать из варианта", fold: "вариант удалить, главы — слову" } as const;

function noteLine(n: CleanupNote): string {
  switch (n.why) {
    case "kin-stays":
      return `человек ${short(n.id)} — слово родства без имени: названного с той же ролью нет, остаётся на древе (семья впишет имя)`;
    case "word-taken":
      return `запись ${short(n.id)}: слово семьи не добавить — такое написание уже занято другой записью словаря → посмотреть в словаре семьи`;
    case "ko-family":
      return `место ${short(n.id)} (✓ проверено семьёй): корейское не похоже на русское, сами не меняем → поправить в словаре семьи (${n.how === "glossary" ? "есть написание глоссария" : "по правилам транслитерации выходит иначе"})`;
    case "text-locked":
      return `глава ${short(n.id)}: бытовых слов с заглавной — ${n.words}, текст не трогаем (${n.lock === "family" ? "его правила семья" : "есть перевод ИИ без колонок — он бы удалился"})`;
  }
}

async function main() {
  if (!SB || !KEY || !SEL) throw new Error("Нужны NEXT_PUBLIC_SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY и CLEANUP_FAMILIES (короткие id или all)");
  // #1702: склейка пишется в базу и флагом не откатывается. Не узнали, как древо читает родство, — не склеиваем
  const flags = await loadSiteFlags(SITE);
  const wanted = rulesFromEnv();
  const rules = flags ? wanted : wanted.filter((r) => r !== "merge");
  const out: string[] = [];
  const log = (l = "") => {
    out.push(l);
    console.log(l);
  };
  const all = await rest<({ id: string } & FlagFamily)[]>(`families?select=id,labs,source&${notSeededFixtureFilter()}&limit=1000`);
  const want = SEL === "all" ? null : SEL.split(",").map((s) => s.trim()).filter(Boolean);
  const families = want ? all.filter((f) => want.some((w) => f.id.startsWith(w))) : all;
  log(`# entities-cleanup (#778) · ${TARGET} · ${new Date().toISOString()} · ${APPLY ? "ЗАПИСЬ" : "dry run"} · семей: ${families.length} · правила: ${rules.join(", ")}`);
  if (rules.length < wanted.length) log("⚠️ Флаги сайта не прочитаны (/api/health) — правило merge пропущено: без них не понять, как древо читает родство.");
  if (!rules.length) return;
  log("");
  log("| семья | глав | места убрать | facts глав | слова семьи | склеить людей | корейское мест (глав) | тексты глав | человеку |");
  log("|---|---|---|---|---|---|---|---|---|");
  const details: string[] = [];
  const total = { families: 0, places: 0, facts: 0, words: 0, merges: 0, respell: 0, texts: 0, notes: 0, failed: 0 };

  for (const fam of families) {
    const fid = short(fam.id);
    let stories: StoryRow[];
    let texts: TextRow[];
    let entities: CleanupEntity[];
    let storytellers: TreeStoryteller[];
    let relations: TreeEdge[];
    try {
      stories = await rest<StoryRow[]>(
        `stories?select=id,storyteller_id,question_id,status,parent_story_id,transcript,followups,facts,title,quote,text_ru,title_ko,quote_ko,text_ko,created_at&family_id=eq.${fam.id}&order=created_at.asc&limit=2000`,
      );
      const ready = stories.filter((s) => s.status === "ready" && !s.parent_story_id);
      if (!ready.length) continue;
      texts = await storyTexts(ready.map((c) => c.id));
      entities = await rest<CleanupEntity[]>(`family_entities?select=*&family_id=eq.${fam.id}&limit=2000`);
      storytellers = await rest<TreeStoryteller[]>(`storytellers?select=*&family_id=eq.${fam.id}&order=created_at.asc`);
      relations = await rest<TreeEdge[]>(`family_relations?select=from_entity_id,to_entity_id,kind,source&family_id=eq.${fam.id}&limit=5000`);
    } catch (e) {
      total.failed += 1;
      details.push(`- 🔴 ${fid}: не прочитали — ${(e as Error).message.slice(0, 160)}`);
      continue;
    }
    const ready = stories.filter((s) => s.status === "ready" && !s.parent_story_id);
    const chapters: CleanupChapter[] = ready.map((c) => {
      const ru = chapterText(c, texts, "ru");
      const ko = chapterText(c, texts, "ko");
      const mine = texts.filter((t) => t.story_id === c.id);
      const kids = stories.filter((s) => s.parent_story_id === c.id);
      const textLocked = mine.some((t) => t.lang === "ru" && t.origin === "family")
        ? "family"
        : mine.some((t) => t.lang !== "ru" && t.lang !== "ko" && (t.origin ?? "ai") === "ai")
          ? "translations"
          : null;
      return {
        id: c.id,
        storyteller_id: c.storyteller_id,
        question_id: c.question_id ?? null,
        text_ru: ru.text,
        title_ko: ko.title,
        quote_ko: ko.quote,
        text_ko: ko.text,
        facts: Array.isArray(c.facts) ? c.facts : [],
        source: fullSource({ transcript: c.transcript, followups: attachChildren(c.followups ?? [], kids).followups }),
        textLocked,
      };
    });
    const plan = planDictionaryCleanup({ familyId: fam.id, entities, chapters, storytellers, relations, rules, kin: flags?.("kin_phrases", fam) ?? false });
    if (cleanupIsEmpty(plan) && !plan.notes.length) continue;

    const koChapters = new Set(plan.respell.flatMap((r) => r.chapters));
    log(
      `| ${fid} | ${chapters.length} | ${plan.places.length} | ${plan.facts.length} | ${plan.words.length} | ${plan.merges.length} | ${plan.respell.length} (${koChapters.size}) | ${plan.texts.length} | ${plan.notes.length} |`,
    );
    total.families += 1;
    total.places += plan.places.length;
    total.facts += plan.facts.length;
    total.words += plan.words.length;
    total.merges += plan.merges.length;
    total.respell += plan.respell.length;
    total.texts += plan.texts.length;
    total.notes += plan.notes.length;

    for (const p of plan.places) details.push(`- ${fid}: место ${short(p.id)} ${SHOW_WORDS ? `«${p.name}»` : mask(p.name)} — бытовое слово (в расшифровке только со строчной), убрать; главы: ${p.chapters.map(short).join(", ")}`);
    for (const f of plan.facts) details.push(`- ${fid}: глава ${short(f.id)} — facts: мест убрать ${f.places}, людей без слова родства перед именем ${f.people}`);
    for (const w of plan.words) details.push(`- ${fid}: слово семьи «${w.word}» — ${WORD_DO[w.do]}${"id" in w ? ` (запись ${short(w.id)})` : ""}`);
    for (const m of plan.merges) details.push(`- ${fid}: человек без имени ${short(m.id)} → тот же, что ${short(m.into)} (прежнее написание, same_as)`);
    for (const r of plan.respell) details.push(`- ${fid}: место ${short(r.id)} — корейское ${r.how === "glossary" ? "по глоссарию" : "транслитерацией"}${r.from ? "" : " (было пусто)"}; корейский текст глав: ${r.chapters.map(short).join(", ") || "—"}`);
    for (const t of plan.texts) details.push(`- ${fid}: глава ${short(t.id)} — в тексте со строчной: ${t.fixed.length} (${SHOW_WORDS ? [...new Set(t.fixed)].map((w) => `«${w}»`).join(", ") : [...new Set(t.fixed)].map(mask).join(", ")})`);
    for (const n of plan.notes) details.push(`- 🟡 ${fid}: ${noteLine(n)}`);
    if (!APPLY || cleanupIsEmpty(plan)) continue;

    const fail = (what: string, e: unknown) => {
      total.failed += 1;
      details.push(`- 🔴 ${fid}: ${what} — не записано: ${(e as Error).message.slice(0, 140)}`);
    };
    const patchEntity = (id: string, body: Record<string, unknown>) =>
      rest(`family_entities?id=eq.${id}&family_id=eq.${fam.id}`, { method: "PATCH", headers: MINIMAL, body: JSON.stringify(body) });

    // главы: facts, русский текст, корейский текст — одной правкой на главу
    const patches = new Map<string, Record<string, unknown>>();
    const patch = (id: string, body: Record<string, unknown>) => patches.set(id, { ...(patches.get(id) ?? {}), ...body });
    for (const f of plan.facts) patch(f.id, { facts: f.facts });
    for (const t of plan.texts) patch(t.id, { text_ru: t.text_ru });
    for (const k of plan.ko) patch(k.id, { title_ko: k.title_ko, quote_ko: k.quote_ko, text_ko: k.text_ko });
    let textChanged = false;
    for (const [id, body] of patches) {
      try {
        await rest(`stories?id=eq.${id}&family_id=eq.${fam.id}`, { method: "PATCH", headers: MINIMAL, body: JSON.stringify({ ...body, updated_at: new Date().toISOString() }) });
        if ("text_ru" in body || "text_ko" in body) textChanged = true;
      } catch (e) {
        fail(`глава ${short(id)}`, e);
      }
    }
    // слова семьи
    for (const w of plan.words) {
      try {
        if (w.do === "insert") {
          await rest("family_entities", {
            method: "POST",
            headers: MINIMAL,
            body: JSON.stringify({ family_id: fam.id, kind: "word", name_ru: w.word, name_ko: null, description: null, story_ids: w.storyIds, source: "auto" }),
          });
        } else if (w.do === "stories") await patchEntity(w.id, { story_ids: w.storyIds });
        else if (w.do === "rename") await patchEntity(w.id, { name_ru: w.word });
        else {
          await patchEntity(w.into, { story_ids: w.storyIds });
          await rest(`family_entities?id=eq.${w.id}&family_id=eq.${fam.id}`, { method: "DELETE", headers: MINIMAL });
        }
      } catch (e) {
        fail(`слово «${w.word}»`, e);
      }
    }
    // склейка: безымянный — скрытое прежнее написание названного; его главы — названному
    for (const m of plan.merges) {
      try {
        await patchEntity(m.id, { same_as: m.into, source: "auto", story_ids: [], description: null, name_ko: null });
        await patchEntity(m.into, { story_ids: m.storyIds });
      } catch (e) {
        fail(`склейка ${short(m.id)}`, e);
      }
    }
    for (const r of plan.respell) {
      try {
        await patchEntity(r.id, { name_ko: r.to });
      } catch (e) {
        fail(`корейское ${short(r.id)}`, e);
      }
    }
    // места — только записи автоматики (условие и в запросе: вдруг семья подтвердила запись, пока шёл скрипт)
    for (const p of plan.places) {
      try {
        await rest(`family_entities?id=eq.${p.id}&family_id=eq.${fam.id}&source=eq.auto&kind=eq.place`, { method: "DELETE", headers: MINIMAL });
      } catch (e) {
        fail(`место ${short(p.id)}`, e);
      }
    }
    // текст глав поменялся — готовая книга устарела (как markBookOutdated при правке словаря)
    if (textChanged) {
      try {
        const [book] = await rest<{ id: string; status: string }[]>(`books?select=id,status&family_id=eq.${fam.id}&order=created_at.desc&limit=1`);
        if (book?.status === "ready") {
          await rest(`books?id=eq.${book.id}`, { method: "PATCH", headers: MINIMAL, body: JSON.stringify({ status: "draft" }) });
          details.push(`- ${fid}: книга помечена «устарела» — пересоберётся при следующем открытии / сборке`);
        }
      } catch (e) {
        fail("книга (отметка «устарела»)", e);
      }
    }
  }

  log("");
  log(
    `Итого: семей с изменениями **${total.families}** · мест убрать **${total.places}** · глав с правкой facts **${total.facts}** · слов семьи **${total.words}** · склеек **${total.merges}** · корейских написаний **${total.respell}** · текстов глав **${total.texts}** · человеку **${total.notes}**${total.failed ? ` · ошибок **${total.failed}**` : ""}.`,
  );
  if (details.length) {
    log("");
    for (const d of details.slice(0, 300)) log(d);
    if (details.length > 300) log(`… и ещё ${details.length - 300}`);
  }
  if (!APPLY) log("\nDry run: ничего не записано. Запустите с apply = true.");
  if (process.env.GITHUB_STEP_SUMMARY) appendFileSync(process.env.GITHUB_STEP_SUMMARY, out.join("\n") + "\n");
  if (total.failed) process.exit(1);
}

main().catch((e) => {
  console.error(e instanceof Error ? e.message : e);
  process.exit(1);
});
