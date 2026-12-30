import "server-only";
// #171: подстраховка конвейера на сервере — то же, что scripts/kick-stuck.mjs, но её вызывает таймер Supabase
// (pg_cron + pg_net раз в 5 мин → /api/cron/kick), а не GitHub cron, который по факту запускался раз в 8–12 ч.
// Истории, стоящие на шаге > 5 мин, перезапускаются через POST /process (А1б: служебный токен HMAC(CRON_SECRET, id семьи),
// не ссылка семьи — её открытого текста в базе больше нет); ≤ 3 попыток, потом
// failed с понятной причиной; поздние попытки failed по перегрузке — раз в час, ещё 6, первые 72 ч (#98).
// #1925: главы, которые ждут бюджета ИИ, — отдельно: раз в час, сколько бы ни ждали, без траты попыток и без failed.
// Вызовы /process идут параллельно и ждём их не дольше KICK_WAIT_MS — ручка укладывается в 60 с функции.
// В отчёт — только начала id и статусы, без токенов и текстов.
import { pipelineOps } from "@/lib/db/pipeline";
import { systemToken } from "@/lib/db/token-core";
import { env } from "@/lib/env";
import {
  KICK_ACTIVE,
  KICK_BUDGET_EVERY_MS,
  KICK_BUDGET_MAX_PER_RUN,
  KICK_FAILED,
  KICK_LATE_EVERY_MS,
  KICK_LATE_MAX_PER_RUN,
  KICK_LATE_WINDOW_MS,
  KICK_MAX_ATTEMPTS,
  KICK_LATE_ATTEMPTS,
  KICK_MAX_PER_RUN,
  KICK_STALE_MS,
  KICK_WAIT_MS,
  kickAction,
  kickCause,
  kickFailedMessage,
  type KickCandidate,
} from "./kick-rule";
import { isConsentWait } from "./wait-mark";

export interface KickReport {
  found: number;
  kicked: number;
  failed: number;
  lines: string[];
}

const WAITS_FOR: Record<string, string> = { budget: " (ждёт бюджета ИИ)", consent: " (ждёт согласия семьи)" };

const short = (id: string) => id.slice(0, 8);

interface ProcessReply {
  ran?: string | null;
  status?: string;
  next?: string | null;
  queued?: boolean;
  running?: boolean;
  waiting?: string;
}

export async function runKick(origin: string, opts: { dryRun?: boolean; now?: number } = {}): Promise<KickReport> {
  const ops = pipelineOps(); // А3-3: Kysely (repo_sql + DATABASE_URL) или прежний supabase-js
  const now = opts.now ?? Date.now();
  const deadline = now + KICK_WAIT_MS;
  const stuckRows = await ops.stuckStories({ statuses: KICK_ACTIVE, before: new Date(now - KICK_STALE_MS).toISOString(), limit: KICK_MAX_PER_RUN });
  const lateRows = await ops.lateFailedStories({
    errorPrefix: KICK_FAILED,
    retriedBefore: new Date(now - KICK_LATE_EVERY_MS).toISOString(),
    createdAfter: new Date(now - KICK_LATE_WINDOW_MS).toISOString(),
    attemptsBelow: KICK_MAX_ATTEMPTS + KICK_LATE_ATTEMPTS,
    limit: KICK_LATE_MAX_PER_RUN,
  });
  const budgetRows = await ops.budgetWaiting({ statuses: KICK_ACTIVE, before: new Date(now - KICK_BUDGET_EVERY_MS).toISOString(), limit: KICK_BUDGET_MAX_PER_RUN });
  const all: KickCandidate[] = [
    ...(stuckRows as KickCandidate[]),
    ...(budgetRows as KickCandidate[]).map((s) => ({ ...s, budget: true })),
    ...(lateRows as KickCandidate[]).map((s) => ({ ...s, late: true })),
  ];

  const report: KickReport = { found: all.length, kicked: 0, failed: 0, lines: [] };
  const secret = env.cronSecret();
  const token = async (familyId: string) => (secret ? systemToken(secret, familyId) : null);

  await Promise.all(
    all.map(async (s) => {
      const action = kickAction(s);
      const tag = `${short(s.id)} ${s.status}`;
      if (action.kind === "fail") {
        if (!opts.dryRun) {
          const last = await ops.lastAiFailure(s.id);
          const error = kickFailedMessage(s.status, action.tries, kickCause(last, s.error));
          await ops.failStory(s.id, s.status, error);
        }
        report.failed++;
        report.lines.push(`${tag} → failed (попыток ${action.tries})`);
        return;
      }
      const label = s.budget ? (isConsentWait(s.error) ? "ждёт согласия семьи, проверка" : "ждёт бюджета ИИ, проверка") : `${s.late ? "поздняя попытка" : "перезапуск"} ${action.tries + 1}/${action.of}`;
      if (opts.dryRun) {
        report.lines.push(`${tag} → ${label} (dry run)`);
        return;
      }
      // Сначала счётчик — с проверкой старого значения: соседний запуск (таймер + ручной kick-stuck) не возьмёт ту же
      if (!(await ops.claimAttempt(s.id, action.tries, action.tries + 1))) {
        report.lines.push(`${tag} → уже взял другой запуск`);
        return;
      }
      const t = await token(s.family_id);
      if (!t) {
        report.lines.push(`${tag} → нет CRON_SECRET, пропуск`);
        return;
      }
      report.kicked++;
      let reply: ProcessReply | null = null;
      try {
        const res = await fetch(`${origin}/api/stories/${encodeURIComponent(s.id)}/process`, {
          method: "POST",
          headers: { "content-type": "application/json", "x-family-token": t },
          body: "{}",
          signal: AbortSignal.timeout(Math.max(2_500, deadline - Date.now())),
        });
        reply = (await res.json().catch(() => ({ status: `HTTP ${res.status}` }))) as ProcessReply;
      } catch {
        // не дождались — шаг идёт в своей функции, следующий шаг сервер запустит сам (chain.ts)
        report.lines.push(`${tag} → ${label}: идёт (ответа не ждали)`);
        return;
      }
      if (reply.waiting) {
        // Не застряла: интервью ещё задаёт уточнения (≤ 5 мин без движения, #296; ≤ 20 мин всего) или кончился бюджет ИИ
        // (#1925), или семья не согласилась на передачу за рубеж (#1715) — попытку не засчитываем
        await ops.setAttempts(s.id, action.tries);
      }
      const flags = `${reply.queued ? " (очередь)" : ""}${reply.running ? " (идёт)" : ""}${reply.waiting ? (WAITS_FOR[reply.waiting] ?? " (ждёт интервью)") : ""}`;
      report.lines.push(`${tag} → ${label}: ${reply.ran ?? "—"}→${reply.status ?? "?"}${flags}`);
    }),
  );
  return report;
}
