// P1e (флаг bot_v2): сторож своего раннера. Oracle останавливает бесплатные ВМ после 7 дней «простоя» — тогда тяжёлые job
// (e2e, e2e-prod, eval) висят «Waiting for a runner» до 24 ч. Бот видит раннер офлайн, переключает переменную репозитория
// (HEAVY_RUNNER / LIGHT_RUNNER) на ubuntu-latest, шлёт тревогу, перезапускает зависшие прогоны в облаке, а когда раннер вернулся —
// ставит переменную обратно (только если переключал сам бот). Всё обезличено: метки, имена раннеров, минуты, число job.
// Запускается из существующего тика тревог (alertsTick, P1a) — нового pg_cron нет.
import { RUNNER, type BotConfig } from "./config";
import { GithubError, type GhRunner, type GithubApi, type QueuedJob } from "./github";
import type { BotStore, RunnerState, RunnerWatch } from "./store";
import { escapeHtml as e } from "./telegram";

export type RunnerMessage = { html: string; critical: boolean };
export type RunnerTickResult = { messages: RunnerMessage[]; errors: string[] };

export const FORBIDDEN_TEXT =
  "⚠️ У токена бота нет прав Administration: Read / Variables: Read and write — сторож раннера не работает. " +
  "Добавить права токену GITHUB_TOKEN (fine-grained) и обновить его в Vercel; до исправления бот молчит.";

const MIN = 60_000;
const hasLabel = (r: GhRunner, label: string) => r.labels.some((l) => l.name === label);
const isForbidden = (err: unknown) => err instanceof GithubError && err.status === 403;

/** Время по Алматы (UTC+5 круглый год), «ЧЧ:ММ». */
const hhmm = (iso: string) => new Date(new Date(iso).getTime() + 5 * 3_600_000).toISOString().slice(11, 16);

function names(mine: GhRunner[], label: string): string {
  return mine.length ? mine.map((r) => r.name).join(", ") : label;
}

export function offlineText(o: { names: string; minutes: number; oracleUrl: string; repeat: boolean }): string {
  return (
    `${o.repeat ? "🔁 Всё ещё: " : ""}🛑 Раннер <b>${e(o.names)}</b> не в сети ${o.minutes} мин. Проверки переключены в облако. ` +
    `Запустить ВМ: ${e(o.oracleUrl)} → кнопка Start (2–3 мин). Если «Out of capacity» — повторить через 15–30 мин.`
  );
}

export type RunnerDeps = { cfg: BotConfig; gh: GithubApi; store: BotStore; now: () => Date };
type At = Omit<RunnerDeps, "now"> & { now: Date };

/**
 * Один заход сторожа. Ничего не делает без токена на запись и вне production (раннер общий на репозиторий —
 * staging не дублирует). 403 → одна тревога «нет прав» и тишина до исправления.
 */
export async function runnerTick(deps: RunnerDeps): Promise<RunnerTickResult> {
  const { cfg, gh, store } = deps;
  const out: RunnerTickResult = { messages: [], errors: [] };
  if (!gh.canWrite) return out;
  const now = deps.now();
  const nowIso = now.toISOString();
  const state: RunnerState = await store.getRunnerState();
  state.watch ??= {};
  let forbidden = false;

  try {
    const runners = await gh.listRunners();
    for (const w of RUNNER.watched) {
      try {
        await watchOne({ cfg, gh, store, now }, state, runners, w, out);
      } catch (err) {
        if (isForbidden(err)) forbidden = true;
        else out.errors.push(`${w.variable}: ${(err as Error).message.slice(0, 120)}`);
      }
    }
    if (!forbidden) await processRerun({ cfg, gh, store, now }, state, out).catch((err) => {
      if (isForbidden(err)) forbidden = true;
      else out.errors.push(`rerun: ${(err as Error).message.slice(0, 120)}`);
    });
  } catch (err) {
    if (isForbidden(err)) forbidden = true;
    else out.errors.push(`runners: ${(err as Error).message.slice(0, 120)}`);
  }

  if (forbidden) {
    if (!state.forbiddenAt) {
      state.forbiddenAt = nowIso;
      out.messages.push({ html: FORBIDDEN_TEXT, critical: false });
    }
  } else if (!out.errors.length) delete state.forbiddenAt;
  await store.saveRunnerState(state);
  return out;
}

async function watchOne(
  deps: At,
  state: RunnerState,
  runners: GhRunner[],
  w: { variable: string; label: string },
  out: RunnerTickResult,
) {
  const { cfg, gh } = deps;
  const now = deps.now;
  const nowIso = now.toISOString();
  let value = await gh.getVariable(w.variable);
  if (value === null) {
    delete state.watch![w.variable]; // переменной нет — раннер не используется, следить не за чем
    return;
  }
  const watch: RunnerWatch = state.watch![w.variable] ?? {};
  state.watch![w.variable] = watch;
  const mine = runners.filter((r) => hasLabel(r, w.label));
  const online = mine.some((r) => r.status === "online");

  if (online) {
    delete watch.offlineSince;
    delete watch.alertedAt;
    const sw = watch.switched;
    if (sw) {
      delete watch.switched;
      if (value === sw.to) {
        await gh.setVariable(w.variable, sw.from);
        out.messages.push({ html: `✅ Раннер <b>${e(names(mine, w.label))}</b> снова в сети. Проверки возвращены на него (${e(w.variable)} = ${e(sw.from)}).`, critical: false });
      } else {
        out.messages.push({
          html: `✅ Раннер <b>${e(names(mine, w.label))}</b> снова в сети. ${e(w.variable)} = <code>${e(value)}</code> — значение меняли вручную, бот его не трогает.`,
          critical: false,
        });
      }
    }
    return;
  }

  // Раннер офлайн.
  if (watch.switched && value !== watch.switched.to) {
    // Человек поменял переменную после бота — наше переключение больше не наше.
    delete watch.switched;
  }
  if (value === w.label) {
    delete watch.switched; // человек вернул метку сам
    watch.offlineSince ??= nowIso;
    const minutes = Math.floor((now.getTime() - new Date(watch.offlineSince).getTime()) / MIN);
    if (minutes >= cfg.runnerOfflineMin) {
      await gh.setVariable(w.variable, RUNNER.cloud);
      watch.switched = { from: w.label, to: RUNNER.cloud, at: nowIso };
      watch.alertedAt = nowIso;
      value = RUNNER.cloud;
      out.messages.push({ html: offlineText({ names: names(mine, w.label), minutes, oracleUrl: cfg.oracleUrl, repeat: false }), critical: true });
    }
  }
  if (!watch.switched) {
    if (value !== w.label) delete watch.offlineSince;
    return;
  }

  // Переключено ботом и раннер всё ещё офлайн: повтор тревоги (не чаще раза в 2 часа) и зависшие job.
  const minutes = Math.floor((now.getTime() - new Date(watch.offlineSince ?? watch.switched.at).getTime()) / MIN);
  if (watch.alertedAt && now.getTime() - new Date(watch.alertedAt).getTime() >= RUNNER.repeatHours * 3_600_000) {
    watch.alertedAt = nowIso;
    out.messages.push({ html: offlineText({ names: names(mine, w.label), minutes, oracleUrl: cfg.oracleUrl, repeat: true }), critical: true });
  }
  await cancelStuck(deps, state, w.label);
}

/** Job на метке раннера, ждущие дольше RUNNER.queueMin: отменяем прогон, перезапустим на следующем заходе, когда он остановится. */
async function cancelStuck(deps: At, state: RunnerState, label: string) {
  const { gh, now } = deps;
  const jobs = await gh.listQueuedJobs();
  const stuck = stuckRuns(jobs, [label], now);
  state.rerun ??= {};
  let n = 0;
  for (const runId of stuck) {
    if (n >= RUNNER.maxCancelPerTick) break;
    if (state.rerun[String(runId)]) continue;
    await gh.cancelRun(runId);
    state.rerun[String(runId)] = now.toISOString();
    n++;
  }
}

export function stuckRuns(jobs: QueuedJob[], labels: string[], now: Date): number[] {
  const ids = new Set<number>();
  for (const j of jobs) {
    if (!j.labels.some((l) => labels.includes(l))) continue;
    if (now.getTime() - new Date(j.createdAt).getTime() >= RUNNER.queueMin * MIN) ids.add(j.runId);
  }
  return [...ids];
}

/** Отменённые прогоны, которые остановились, — перезапускаем упавшие и отменённые job (они уйдут на новую метку, в облако). */
async function processRerun(deps: At, state: RunnerState, out: RunnerTickResult) {
  const { gh, now } = deps;
  const pending = Object.entries(state.rerun ?? {});
  if (!pending.length) return;
  let done = 0;
  for (const [id, at] of pending) {
    const status = await gh.runStatus(Number(id));
    if (status === "completed") {
      await gh.rerunFailedJobs(Number(id));
      delete state.rerun![id];
      done++;
    } else if (status === null || now.getTime() - new Date(at).getTime() > RUNNER.rerunGiveUpMin * MIN) delete state.rerun![id];
  }
  if (done) out.messages.push({ html: `♻️ Проверки, ждавшие раннер дольше ${RUNNER.queueMin} мин, перезапущены в облаке: ${done}.`, critical: false });
}

// ---------- /runner ----------

export async function runnerStatusText(deps: RunnerDeps): Promise<string> {
  const { gh, store } = deps;
  const now = deps.now();
  if (!gh.canWrite) return "🏃 <b>Раннеры</b>\nGITHUB_TOKEN не задан — статус раннеров недоступен.";
  const state = await store.getRunnerState();
  let runners: GhRunner[];
  const values: Record<string, string | null> = {};
  try {
    runners = await gh.listRunners();
    for (const w of RUNNER.watched) values[w.variable] = await gh.getVariable(w.variable);
  } catch (err) {
    if (isForbidden(err)) return `🏃 <b>Раннеры</b>\n${FORBIDDEN_TEXT}`;
    return `🏃 <b>Раннеры</b>\nGitHub не ответил: ${e((err as Error).message.slice(0, 120))}`;
  }
  const labels: string[] = RUNNER.watched.map((w) => w.label);
  const lines = ["🏃 <b>Раннеры</b>"];
  const ours = runners.filter((r) => labels.some((l) => hasLabel(r, l)));
  if (!ours.length) lines.push("Раннеров с метками kniga-* в репозитории нет.");
  for (const r of ours) lines.push(`${r.status === "online" ? "🟢" : "🔴"} ${e(r.name)} — ${r.status === "online" ? (r.busy ? "в сети, занят" : "в сети, свободен") : "не в сети"}`);

  lines.push("", "<b>Переменные</b>");
  for (const w of RUNNER.watched) {
    const v = values[w.variable];
    if (v === null || v === undefined) {
      lines.push(`${w.variable} — не задана`);
      continue;
    }
    const sw = state.watch?.[w.variable]?.switched;
    const who = sw && v === sw.to ? `переключил бот (${hhmm(sw.at)} Алматы, была ${e(sw.from)})` : v === w.label ? "не переключали" : "значение задано вручную";
    lines.push(`${w.variable} = <code>${e(v)}</code> — ${who}`);
  }

  let queue: QueuedJob[] = [];
  try {
    queue = (await gh.listQueuedJobs()).filter((j) => j.labels.some((l) => labels.includes(l)));
  } catch (err) {
    lines.push("", isForbidden(err) ? "Очередь: нет права Actions: Read." : "Очередь: GitHub не ответил.");
    return lines.join("\n");
  }
  const oldest = queue.length ? Math.max(...queue.map((j) => Math.floor((now.getTime() - new Date(j.createdAt).getTime()) / MIN))) : 0;
  lines.push("", `⏳ В очереди «Waiting for a runner» на метках kniga-*: <b>${queue.length}</b>${queue.length ? `, самый старый — ${oldest} мин` : ""}`);
  const waiting = Object.keys(state.rerun ?? {}).length;
  if (waiting) lines.push(`♻️ Отменено ботом, ждёт перезапуска в облаке: ${waiting}`);
  return lines.join("\n");
}
