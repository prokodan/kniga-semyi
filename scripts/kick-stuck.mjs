#!/usr/bin/env node
// Подстраховка конвейера (пункт 1): истории, которые стоят на шаге дольше 5 минут, перезапускаются через
// прод POST /api/stories/:id/process. А1б: не с токеном семьи (его открытого текста в базе больше нет), а со служебным
// токеном HMAC(CRON_SECRET, id семьи) — формула lib/db/token-core.ts systemToken. Не больше 3 попыток
// (stories.kick_attempts), потом failed с понятной причиной — семья видит «Перезапустить сборку».
// #98: такой failed — это перегрузка ИИ, а не ошибка в записи. Раньше глава терялась навсегда (в книгах 24.11 —
// «Где вы родились», «Мама», «Папа», «Каким был дом»). Теперь — поздние попытки: раз в час, ещё до
// KICK_LATE_ATTEMPTS раз в первые 72 ч после записи.
// Ничего персонального в лог не пишет: только начала id и статусы.
// Запуск: workflow kick-stuck (вручную) или локально с NEXT_PUBLIC_SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY, PROD_URL, CRON_SECRET.
import { createHmac } from "node:crypto";
import { appendFileSync } from "node:fs";

const SB = (process.env.NEXT_PUBLIC_SUPABASE_URL ?? "").replace(/\/+$/, "");
const KEY = process.env.SUPABASE_SERVICE_ROLE_KEY ?? "";
const PROD = (process.env.PROD_URL ?? "").replace(/\/+$/, "");
const CRON_SECRET = (process.env.CRON_SECRET ?? "").trim();
const STALE_MIN = Number(process.env.KICK_STALE_MIN ?? 5);
const MAX_ATTEMPTS = Number(process.env.KICK_MAX_ATTEMPTS ?? 3);
const DRY = process.env.KICK_DRY_RUN === "1";
const LATE_ATTEMPTS = Number(process.env.KICK_LATE_ATTEMPTS ?? 6);
const LATE_EVERY_MIN = Number(process.env.KICK_LATE_EVERY_MIN ?? 60);
const LATE_WINDOW_H = Number(process.env.KICK_LATE_WINDOW_H ?? 72);
const KICK_FAILED = "Глава не собралась за";
// Отметки ожидания в stories.error — как в lib/pipeline/wait-mark.ts (#1914, #1925)
const BUDGET_WAIT = "ai-budget";
const STORAGE_WAIT = "storage-retry";
// #176: у job 8 мин, а одна история — до 4 вызовов по 70 с. 25.11 при 13 застрявших главах job обрывался по
// таймауту, не дойдя до половины (и не записав итог). Новые истории начинаем, только пока есть запас.
const BUDGET_MS = Number(process.env.KICK_BUDGET_MS ?? 6 * 60_000);
const T0 = Date.now();
if (!SB || !KEY || !PROD || !CRON_SECRET) {
  console.error("Нужны NEXT_PUBLIC_SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY, PROD_URL и CRON_SECRET");
  process.exit(1);
}
const H = { apikey: KEY, Authorization: `Bearer ${KEY}`, "content-type": "application/json" };
const LABEL = { uploaded: "расшифровка", transcribing: "расшифровка", editing: "редактура", translating: "перевод" };
const short = (id) => String(id).slice(0, 8);

async function rest(path, init = {}) {
  const res = await fetch(`${SB}/rest/v1/${path}`, { ...init, headers: { ...H, ...(init.headers ?? {}) } });
  if (!res.ok) throw new Error(`${path.split("?")[0]}: HTTP ${res.status} ${(await res.text()).slice(0, 200)}`);
  return res.status === 204 ? null : res.json();
}

/** Понятная причина по последней неудачной попытке ИИ этой истории. */
async function cause(storyId) {
  const rows = await rest(`ai_usage?select=status,error&story_id=eq.${storyId}&status=neq.ok&status=neq.cache_hit&order=created_at.desc&limit=1`);
  const r = rows[0];
  if (!r) return "шаг не успел запуститься";
  if (r.status === "timeout") return "модель ИИ не ответила вовремя";
  if (r.status === "rate_limited" || /HTTP 503|429|high demand/i.test(r.error ?? "")) return "модели ИИ были перегружены";
  return "техническая ошибка ИИ";
}

const since = new Date(Date.now() - STALE_MIN * 60_000).toISOString();
const stuck = await rest(
  `stories?select=id,family_id,status,kick_attempts,updated_at,error&status=in.(uploaded,transcribing,editing,translating)&updated_at=lt.${since}&or=(error.is.null,error.neq.${BUDGET_WAIT})&order=updated_at.asc&limit=40`,
);
// Поздние попытки: failed по перегрузке ИИ (наша же причина), не чаще раза в час, не дольше 72 ч от записи
const lateSince = new Date(Date.now() - LATE_EVERY_MIN * 60_000).toISOString();
const lateFrom = new Date(Date.now() - LATE_WINDOW_H * 3600_000).toISOString();
const late = await rest(
  `stories?select=id,family_id,status,kick_attempts,updated_at&status=eq.failed&error=like.${encodeURIComponent(KICK_FAILED)}*&parent_story_id=is.null&updated_at=lt.${lateSince}&created_at=gt.${lateFrom}&kick_attempts=lt.${MAX_ATTEMPTS + LATE_ATTEMPTS}&order=updated_at.asc&limit=10`,
);
for (const s of late) stuck.push({ ...s, late: true });
// #1925: ждут бюджета ИИ — раз в час, без траты попыток и без failed
const broke = await rest(
  `stories?select=id,family_id,status,kick_attempts,updated_at&status=in.(uploaded,transcribing,editing,translating)&error=eq.${BUDGET_WAIT}&updated_at=lt.${lateSince}&order=updated_at.asc&limit=10`,
);
for (const s of broke) stuck.push({ ...s, budget: true });

const lines = [`# kick-stuck · ${new Date().toISOString()} · застряли > ${STALE_MIN} мин: ${stuck.length}`, ""];
let skippedForTime = 0;
for (const s of stuck) {
  if (Date.now() - T0 > BUDGET_MS) {
    skippedForTime++;
    continue;
  }
  const tries = s.kick_attempts ?? 0;
  const label = LABEL[s.status] ?? s.status;
  if (tries >= MAX_ATTEMPTS && !s.late && !s.budget) {
    const error = `${KICK_FAILED} ${tries} попыт${tries % 10 >= 2 && tries % 10 <= 4 && (tries < 10 || tries > 20) ? "ки" : "ок"} (шаг «${label}»): ${s.error === STORAGE_WAIT ? "хранилище записей не отвечало" : await cause(s.id)}. Запись сохранена — нажмите «Перезапустить сборку».`;
    if (!DRY)
      await rest(`stories?id=eq.${s.id}&status=eq.${s.status}`, {
        method: "PATCH",
        headers: { Prefer: "return=minimal" },
        body: JSON.stringify({ status: "failed", error, step_started_at: null }),
      });
    lines.push(`- ${short(s.id)} ${s.status} → failed (попыток ${tries})`);
    continue;
  }
  if (DRY) {
    lines.push(`- ${short(s.id)} ${s.status} → ${s.late ? "поздняя попытка" : "перезапуск"} ${tries + 1}/${MAX_ATTEMPTS + (s.late ? LATE_ATTEMPTS : 0)} (dry run)`);
    continue;
  }
  // Сначала счётчик (с проверкой старого значения — без гонки с соседним запуском)
  await rest(`stories?id=eq.${s.id}&kick_attempts=eq.${tries}`, {
    method: "PATCH",
    headers: { Prefer: "return=minimal" },
    body: JSON.stringify({ kick_attempts: tries + 1 }),
  });
  // как systemToken в lib/db/token-core.ts
  const token = createHmac("sha256", CRON_SECRET).update(`system:${String(s.family_id).toLowerCase()}`, "utf8").digest("hex");
  const trail = [];
  for (let i = 0; i < 4; i++) {
    let r;
    try {
      const res = await fetch(`${PROD}/api/stories/${s.id}/process`, {
        method: "POST",
        headers: { "content-type": "application/json", "x-family-token": token },
        body: "{}",
        signal: AbortSignal.timeout(70_000),
      });
      r = await res.json().catch(() => ({ status: `HTTP ${res.status}` }));
    } catch (e) {
      trail.push(`сеть: ${e.message.slice(0, 60)}`);
      break;
    }
    trail.push(`${r.ran ?? "—"}→${r.status}${r.queued ? " (очередь)" : ""}${r.running ? " (идёт)" : ""}${r.waiting ? (r.waiting === "budget" ? " (ждёт бюджета ИИ)" : " (ждёт интервью)") : ""}`);
    if (r.waiting) {
      // Не застряла: интервью ещё задаёт уточнения (≤ 20 мин) или кончился бюджет ИИ — попытку не засчитываем
      await rest(`stories?id=eq.${s.id}`, { method: "PATCH", headers: { Prefer: "return=minimal" }, body: JSON.stringify({ kick_attempts: tries }) });
      break;
    }
    if (!r.next || r.queued || r.running || r.status === "failed") break;
  }
  lines.push(`- ${short(s.id)} ${s.status} → ${s.late ? "поздняя попытка" : "перезапуск"} ${tries + 1}/${MAX_ATTEMPTS + (s.late ? LATE_ATTEMPTS : 0)}: ${trail.join(", ")}`);
}

if (skippedForTime) lines.push("", `Не успели за ${Math.round(BUDGET_MS / 60_000)} мин: ${skippedForTime} — возьмёт следующий запуск (самые старые — первыми).`);
const out = lines.join("\n");
console.log(out);
if (process.env.GITHUB_STEP_SUMMARY) appendFileSync(process.env.GITHUB_STEP_SUMMARY, out + "\n");
