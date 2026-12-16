// #232: выгрузка отзывов носителей из базы (prod | staging — выбирает workflow reviews-export) в репозиторий:
//   eval/reviews/<дата ссылки>-<пара>-<инициалы>.md — оригинал, перевод модели, правка носителя (diff), оценки, комментарии;
//   eval/golden/<пара>.jsonl — правки абзацев (золотой набор; одна строка на абзац, новая правка заменяет старую);
//   #367: eval/golden/<пара>.terms.jsonl — вердикты /review 2.0 по фокус-словам («верно / неверно → как правильно»)
//   со связью с банком (item_ref → quality_items). В .md — режим (текст / слова), язык интерфейса, критерии, «готово».
// Повторный запуск перезаписывает файлы тех же ссылок (идемпотентно). В логи — только числа и короткие id, без текстов и токенов.
// Запуск: NEXT_PUBLIC_SUPABASE_URL=… SUPABASE_SERVICE_ROLE_KEY=… npx tsx scripts/reviews-export.ts
import { appendFileSync, existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import path from "node:path";
import { createClient, type SupabaseClient } from "@supabase/supabase-js";
import { SupabaseCheckStore } from "@/app/admin/quality/checks/_lib/repo";
import { SupabaseReviewStore } from "@/app/admin/reviews/_lib/repo";
import {
  goldenFromLink,
  mergeGolden,
  mergeTerms,
  parseGolden,
  parseTerms,
  renderGolden,
  renderReviewMarkdown,
  renderTerms,
  reviewFileName,
  termsFromLink,
  type ExportLink,
  type GoldenEntry,
  type TermEntry,
} from "@/eval/reviews/format";

interface ExportStore {
  links(): Promise<ExportLink["link"][]>;
  bundle(link: ExportLink["link"]): Promise<ExportLink>;
}

/** #367: поля /review 2.0 читает хранилище «Проверок»; до миграции 20261128200000 (нет колонок) — старое #232. */
async function pickStore(db: SupabaseClient): Promise<{ store: ExportStore; v2: boolean }> {
  const v2 = new SupabaseCheckStore(db);
  try {
    await v2.links();
    return { store: v2 as unknown as ExportStore, v2: true };
  } catch {
    return { store: new SupabaseReviewStore(db) as unknown as ExportStore, v2: false };
  }
}

async function main() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!url || !key) throw new Error("Нужны NEXT_PUBLIC_SUPABASE_URL и SUPABASE_SERVICE_ROLE_KEY");
  const root = process.env.REVIEWS_ROOT ?? process.cwd();
  const { store, v2 } = await pickStore(createClient(url, key, { auth: { persistSession: false, autoRefreshToken: false } }));

  // Л1e: задания v2 (items_set «v2:…») — не главы и не золотой набор перевода: их разбирает quality-digest (находки)
  const links = (await store.links()).filter((l) => !l.items_set.startsWith("v2:")).sort((a, b) => a.created_at.localeCompare(b.created_at));
  const taken = new Set<string>();
  const golden = new Map<string, GoldenEntry[]>();
  const termsByPair = new Map<string, TermEntry[]>();
  let done = 0;
  const lines: string[] = [];
  let files = 0;
  for (const l of links) {
    const bundle = await store.bundle(l);
    const name = reviewFileName(l, taken);
    if (!bundle.feedback.length) {
      lines.push(`- ${l.id.slice(0, 8)} ${l.pair} ${l.reviewer_label}: отзывов нет`);
      continue;
    }
    const dir = path.join(root, "eval", "reviews");
    mkdirSync(dir, { recursive: true });
    writeFileSync(path.join(dir, name), renderReviewMarkdown(bundle), "utf8");
    files++;
    const g = goldenFromLink(bundle);
    golden.set(l.pair, [...(golden.get(l.pair) ?? []), ...g]);
    const t = termsFromLink(bundle);
    if (t.length) termsByPair.set(l.pair, [...(termsByPair.get(l.pair) ?? []), ...t]);
    if (l.completed_at) done++;
    const kind = l.kind ? ` · ${l.kind === "terms" ? "слова" : "текст"}${l.completed_at ? " · ✅ готово" : ""}` : "";
    lines.push(
      `- ${l.id.slice(0, 8)} ${l.pair} ${l.reviewer_label}${kind}: отзывов ${bundle.feedback.length}, правок в золотой набор ${g.length}` +
        `${t.length ? `, вердиктов по словам ${t.length} (неверно: ${t.filter((x) => !x.ok).length})` : ""} → eval/reviews/${name}`,
    );
  }

  for (const [pair, entries] of golden) {
    const dir = path.join(root, "eval", "golden");
    mkdirSync(dir, { recursive: true });
    const file = path.join(dir, `${pair}.jsonl`);
    const before = existsSync(file) ? parseGolden(readFileSync(file, "utf8")) : [];
    const merged = mergeGolden(before, entries);
    writeFileSync(file, renderGolden(merged), "utf8");
    lines.push(`- золотой набор ${pair}: было ${before.length}, стало ${merged.length}`);
  }

  for (const [pair, entries] of termsByPair) {
    const dir = path.join(root, "eval", "golden");
    mkdirSync(dir, { recursive: true });
    const file = path.join(dir, `${pair}.terms.jsonl`);
    const before = existsSync(file) ? parseTerms(readFileSync(file, "utf8")) : [];
    const merged = mergeTerms(before, entries);
    writeFileSync(file, renderTerms(merged), "utf8");
    lines.push(`- слова ${pair}: было ${before.length}, стало ${merged.length}`);
  }

  const head = `### reviews-export: ссылок ${links.length}, файлов отзывов ${files}${v2 ? `, ссылок 2.0 «готово» ${done}` : " (схема #232 — без полей /review 2.0)"}`;
  const summary = [head, "", ...lines, ""].join("\n");
  console.log(summary);
  if (process.env.GITHUB_STEP_SUMMARY) appendFileSync(process.env.GITHUB_STEP_SUMMARY, summary + "\n");
}

main().catch((e: unknown) => {
  console.error(e instanceof Error ? e.message : e);
  process.exit(1);
});
