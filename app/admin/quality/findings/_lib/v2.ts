// Л1e (#1273, флаг review_v2): разбор ответов проверки носителями v2 → находки (quality_findings) с компонентами
// phrase_text · voice · ui_string. Без ИИ: каждая ✏️ / ❓ — находка про конкретную карточку (ref = файл и ключ), одинаковые
// правки разных носителей сливаются по отпечатку (count растёт). Контрольные карточки находок не дают — по ним считается
// надёжность носителя (вес в доказательстве; при низкой — пометка в сводке). Книга (ru → ko / kk) идёт прежним разбором
// с ИИ — ответы v2 по ней здесь не трогаем, кроме пометки «разобрано» у 👍 / пропусков. Без server-only: тесты.
import type { DigestRepo } from "@/lib/quality/digest-repo";
import {
  feedbackAt,
  fingerprint,
  planMerge,
  type FindingDraft,
  type FindingEvidence,
  type RawUnit,
  type ReviewV2Component,
} from "@/lib/quality/findings";
import { REVIEW_VOICE_MARKS } from "@/lib/types";
import {
  controlOf,
  readAnswer,
  refOfPersona,
  reliability,
  type CardAnswer,
  type Reliability,
} from "@/app/review/_lib/v2/core";

const VOICE_RU: Record<string, string> = {
  stress: "ударение",
  pronunciation: "произношение",
  intonation: "интонация",
  tempo: "темп",
};

export const isV2Unit = (u: RawUnit) => refOfPersona(u.item.persona) !== null;

/** Надёжность каждой ссылки — по её контрольным карточкам среди разбираемых. */
export function linkWeights(
  units: readonly RawUnit[],
): Map<string, Reliability> {
  const byLink = new Map<string, RawUnit[]>();
  for (const u of units)
    byLink.set(u.link.id, [...(byLink.get(u.link.id) ?? []), u]);
  const out = new Map<string, Reliability>();
  for (const [id, list] of byLink)
    out.set(
      id,
      reliability(
        list.flatMap((u) => {
          const expect = controlOf(u.item.prompt_version);
          if (!expect) return [];
          const f = u.feedback.find((x) => x.paragraph === -1);
          return [
            {
              expect,
              answer: f ? readAnswer(f.terms) : null,
              skipped: Boolean(f?.skipped),
            },
          ];
        }),
      ),
    );
  return out;
}

function evidence(
  u: RawUnit,
  a: CardAnswer,
  w: Reliability | undefined,
  fbId: string,
  at: string,
): FindingEvidence {
  const note = [
    a.v === "unclear" ? "носитель: «не понял»" : "",
    a.voice?.length
      ? `голос: ${a.voice.map((m) => VOICE_RU[m] ?? m).join(", ")}`
      : "",
    a.dictated ? "правка надиктована" : "",
    w
      ? `надёжность ${w.weight.toFixed(2)} (контрольных ${w.hits}/${w.controls})${w.low ? " — низкая" : ""}`
      : "",
  ]
    .filter(Boolean)
    .join(" · ");
  return {
    kind: a.v === "fix" && a.fix ? "edit" : "note",
    before: u.item.model_text,
    after: a.fix ?? "",
    ...(note ? { note } : {}),
    source: u.item.source_text,
    item_id: u.item.id,
    link_id: u.link.id,
    feedback_id: fbId,
    reviewer: u.link.reviewer_label,
    reviewed_at: at,
    title: u.item.title,
  };
}

/** Находки из ответов v2 (без контрольных и пропусков). Книга — не здесь. */
export function v2Drafts(
  units: readonly RawUnit[],
  digestId: string,
): FindingDraft[] {
  const weights = linkWeights(units);
  const drafts: FindingDraft[] = [];
  for (const u of units) {
    const ref = refOfPersona(u.item.persona);
    if (!ref || controlOf(u.item.prompt_version) || u.item.kind === "chapter")
      continue;
    const f = u.feedback.find((x) => x.paragraph === -1);
    if (!f || f.skipped) continue;
    const a = readAnswer(f.terms);
    if (!a || a.v === "ok") continue;
    const w = weights.get(u.link.id);
    const ev = evidence(u, a, w, f.id, f.updated_at);
    const base = {
      feedback_id: f.id,
      feedback_ids: [f.id],
      item_ids: [u.item.id],
      link_ids: [u.link.id],
      pair: u.link.pair,
      evidence: [ev],
      decision: null,
      digest_id: digestId,
    };
    const severity = w?.low
      ? ("minor" as const)
      : a.v === "unclear"
        ? ("major" as const)
        : ("minor" as const);
    const textComponent: ReviewV2Component =
      u.item.kind === "ui_string" ? "ui_string" : "phrase_text";
    // текст: ✏️ с правкой или ❓
    if (a.fix || a.v === "unclear") {
      const fix = {
        kind: "none" as const,
        rule: "",
        src: ref,
        wrong: u.item.model_text,
        right: a.v === "fix" ? (a.fix ?? "") : "",
      };
      const summary = (
        a.v === "unclear"
          ? `Непонятно носителю: «${u.item.model_text}»`
          : `Поправить: «${u.item.model_text}» → «${a.fix}»`
      ).slice(0, 400);
      drafts.push({
        ...base,
        component: textComponent,
        severity,
        summary,
        fix,
        fingerprint: fingerprint(textComponent, fix, summary),
        count: 1,
      });
    }
    // голос: по одной находке на отметку (ударение, произношение, …) — разные исправления
    if (u.item.kind === "phrase")
      for (const m of REVIEW_VOICE_MARKS.filter((x) => a.voice?.includes(x))) {
        const fix = {
          kind: "none" as const,
          rule: m,
          src: ref,
          wrong: "",
          right: "",
        };
        const summary = `Голос: ${VOICE_RU[m]} — «${u.item.model_text}»`.slice(
          0,
          400,
        );
        drafts.push({
          ...base,
          component: "voice",
          severity,
          summary,
          fix,
          fingerprint: `voice:${ref}:${m}`.slice(0, 300),
          count: 1,
        });
      }
  }
  return drafts;
}

/**
 * Разбор v2 до общего разбора: новые ответы (или изменённые после прошлого разбора) → находки, тексты отмечаются
 * разобранными — общий разбор (ИИ) их уже не берёт. Книга v2 остаётся общему разбору.
 */
export interface V2DigestResult {
  status: "ok" | "idle" | "busy" | "error";
  seen: number;
  created: number;
  merged: number;
}

export async function digestV2(
  repo: DigestRepo,
  opts: { linkId?: string; trigger?: string } = {},
): Promise<V2DigestResult> {
  const all = (await repo.reviewUnits({ linkId: opts.linkId })).filter(
    isV2Unit,
  );
  const units = all.filter((u) => u.item.kind !== "chapter");
  if (!units.length) return { status: "idle", seen: 0, created: 0, merged: 0 };
  const seen = await repo.seen(units.map((u) => u.item.id));
  const fresh = units.filter((u) => {
    const at = feedbackAt(u.feedback);
    const was = seen.get(u.item.id);
    return at && (!was || Date.parse(at) > Date.parse(was));
  });
  if (!fresh.length) return { status: "idle", seen: 0, created: 0, merged: 0 };
  // свой разбор в истории (quality_digests): занят другой — разберём в следующий раз
  const digest = await repo.startDigest(`review_v2:${opts.trigger ?? "cron"}`);
  if (!digest) return { status: "busy", seen: 0, created: 0, merged: 0 };
  const digestId = digest.id;
  try {
    // надёжность — по всем контрольным ссылки, а не только по свежим ответам
    const freshLinks = new Set(fresh.map((u) => u.link.id));
    const withControls = [
      ...fresh,
      ...units.filter(
        (u) =>
          freshLinks.has(u.link.id) &&
          controlOf(u.item.prompt_version) &&
          !fresh.includes(u),
      ),
    ];
    const drafts = v2Drafts(withControls, digestId).filter((d) =>
      fresh.some((u) => u.item.id === d.item_ids[0]),
    );
    let created = 0;
    let merged = 0;
    const pairs = [...new Set(drafts.map((d) => d.pair))];
    for (const pair of pairs) {
      const mine = drafts.filter((d) => d.pair === pair);
      const plan = planMerge(
        await repo.findings({ pair }),
        mine.map((draft) => ({ draft, duplicateOf: null })),
      );
      created += (await repo.insertFindings(plan.create)).length;
      for (const u of plan.update)
        await repo.updateFinding(u.id, { ...u.patch, digest_id: digestId });
      merged += plan.update.length;
    }
    const perItem = new Map<string, number>();
    for (const d of drafts)
      perItem.set(d.item_ids[0]!, (perItem.get(d.item_ids[0]!) ?? 0) + 1);
    await repo.markSeen(
      fresh.map((u) => ({
        item_id: u.item.id,
        feedback_at: feedbackAt(u.feedback)!,
        digest_id: digestId,
        findings: perItem.get(u.item.id) ?? 0,
      })),
    );
    await repo.finishDigest(digestId, {
      status: "ok",
      items_seen: fresh.length,
      items_analyzed: fresh.length,
      findings_new: created,
      findings_merged: merged,
      calls: 0,
      cost_usd: 0,
    });
    return { status: "ok", seen: fresh.length, created, merged };
  } catch (e) {
    await repo
      .finishDigest(digestId, {
        status: "error",
        error: (e instanceof Error ? e.message : String(e)).slice(0, 1000),
      })
      .catch(() => undefined);
    return { status: "error", seen: 0, created: 0, merged: 0 };
  }
}
