import "server-only";
// #354: разбор отзывов для /admin/quality/findings, /api/cron/quality-digest и /api/review/check — Supabase (service-ключ)
// или память (локально без базы). quality-propose запускается через GitHub Actions (GITHUB_TOKEN, как «Прогнать» #362).
import { ai } from "@/lib/ai";
import { createGithub } from "@/lib/bot/github";
import { digestRepoOrNull } from "@/lib/db/quality";
import { flag } from "@/lib/flags";
import { runDigest, type DigestDeps, type DigestResult } from "@/lib/quality/digest";
import { MemoryDigestRepo, type DigestRepo } from "@/lib/quality/digest-repo";
import type { FindingComponent } from "@/lib/quality/findings";
import { qualityRepo } from "../../_lib/store";
import { checkStore } from "../../checks/_lib/store";
import { digestV2 } from "./v2";

async function syncMemoryUnits(repo: MemoryDigestRepo): Promise<void> {
  const { store, memory } = checkStore();
  if (!memory) return;
  const units = [];
  for (const l of await store.links()) {
    if (!l.kind) continue;
    // Л1e: у задания v2 pair = «ru-<язык>», kind = тип задания — разбор видит их так же
    const b = await store.bundle(l);
    for (const item of b.items)
      units.push({
        link: { id: l.id, pair: l.pair, reviewer_label: l.reviewer_label },
        item: { ...item, focus_terms: item.focus_terms },
        feedback: b.feedback
          .filter((f) => f.item_id === item.id)
          .map((f) => ({ ...f, id: `00000000-0000-4000-8000-${item.id.slice(-8)}${String(f.paragraph + 1).padStart(4, "0")}`, ratings: f.ratings as Record<string, unknown> })),
      });
  }
  repo.units.splice(0, repo.units.length, ...units);
}

type G = { __digestMemory?: MemoryDigestRepo };

export function digestRepo(): { repo: DigestRepo; memory: boolean } {
  const repo = digestRepoOrNull();
  if (repo) return { repo, memory: false };
  const g = globalThis as G;
  g.__digestMemory ??= new MemoryDigestRepo();
  return { repo: g.__digestMemory, memory: true };
}

export const QUALITY_PROPOSE_WORKFLOW = "quality-propose.yml";
export const QUALITY_PROPOSE_URL = "https://github.com/prokodan/kniga-semyi/actions/workflows/quality-propose.yml";

/** Есть ли чем запускать quality-propose с этого окружения */
export const canDispatch = () => Boolean(process.env.GITHUB_TOKEN);

/**
 * Запуск workflow quality-propose (staging) для пары и, если задан, одного компонента. #465: ids — полные uuid принятых
 * находок (workflow берёт только принятые человеком; префиксы тоже понимает).
 */
export async function dispatchPropose(pair: string, component: FindingComponent | "", trigger: "button" | "auto", ids: readonly string[] = []): Promise<void> {
  const token = process.env.GITHUB_TOKEN;
  if (!token) throw new Error("связь с GitHub не настроена (GITHUB_TOKEN)");
  const gh = createGithub({ repo: process.env.GITHUB_REPO ?? "prokodan/kniga-semyi", token });
  await gh.dispatch(QUALITY_PROPOSE_WORKFLOW, { action: "propose", target: "staging", pair, component, trigger, ids: ids.join(",").slice(0, 1000) });
}

/** Разбор с роутером ИИ сайта (#465: без авто-предложения — решает человек). Флаг выключен — ничего не делаем. */
export async function digestNow(trigger: DigestDeps["trigger"], opts: { linkId?: string; deadline?: number } = {}): Promise<DigestResult | null> {
  // Л1e (флаг review_v2): ответы проверки носителями v2 (фразы, интерфейс) — до общего разбора и без ИИ; сам по себе,
  // и при выключенном quality_loop. Упал — общий разбор идёт дальше.
  if (flag("review_v2")) {
    try {
      const { repo, memory } = digestRepo();
      if (memory && repo instanceof MemoryDigestRepo) await syncMemoryUnits(repo);
      const r = await digestV2(repo, { linkId: opts.linkId, trigger });
      if (r.status === "ok") console.log(`[quality-digest] v2: ответов ${r.seen} → новых находок ${r.created}, слито ${r.merged}`);
    } catch (e) {
      console.error("[quality-digest] v2:", e instanceof Error ? e.message : e);
    }
  }
  if (!flag("quality_loop")) return null;
  const { repo, memory } = digestRepo();
  // #465: локально без базы разбор видит ссылки из памяти «Проверок» (иначе «Разобрать сейчас» в dev всегда пусто)
  if (memory && repo instanceof MemoryDigestRepo) await syncMemoryUnits(repo);
  return runDigest({
    repo,
    ai,
    trigger,
    linkId: opts.linkId,
    deadline: opts.deadline,
    // #364: проверенные карточки банка без открытых находок → архив (только полный разбор, не по одной ссылке)
    bank: qualityRepo().repo,
    log: (l) => console.log(l),
  });
}
