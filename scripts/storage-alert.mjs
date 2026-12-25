// [Р-Ф1] Тревога «файлы заняли больше 800 МБ»: прод и staging живут в одном бесплатном пределе Supabase (1 ГБ на организацию).
// На вход — два числа байт, каждое посчитано в своём job со своим секретом. Имён, адресов и ссылок в сообщении нет.
// Обычный JS: job идёт без npm ci.   PROD_BYTES=… STAGING_BYTES=… TIDY_RESULT=… node scripts/storage-alert.mjs
import { appendFileSync } from "node:fs";
import { pathToFileURL } from "node:url";

export const LIMIT_MB = 800;
export const FREE_MB = 1024;

/** @param {string | number | null | undefined} v */
const bytes = (v) => (/^\d+$/.test(String(v ?? "").trim()) ? Number(v) : null);
/** @param {number} b */
const mb = (b) => Math.round(b / 1048576);

/**
 * @param {{ prod?: string | number | null, staging?: string | number | null, tidy?: string | null, test?: boolean }} e
 * @returns {{ alert: boolean, text: string, summary: string }}
 */
export function storageAlert(e) {
  const prod = bytes(e.prod);
  const staging = bytes(e.staging);
  const lines = [];
  let summary;
  if (prod === null || staging === null) {
    const who = [prod === null && "прод", staging === null && "staging"].filter(Boolean).join(" и ");
    summary = `Объём файлов не посчитан: ${who}`;
    lines.push(`⚠️ ${summary}. Тревога о переполнении сейчас не работает.`);
  } else {
    const all = prod + staging;
    summary = `Файлы прода и staging вместе: ${mb(all)} МБ (прод ${mb(prod)}, staging ${mb(staging)}), порог ${LIMIT_MB} МБ`;
    if (all > LIMIT_MB * 1048576) lines.push(`💾 ${summary}. Бесплатный предел ${FREE_MB} МБ.`);
  }
  if (e.tidy === "failure") lines.push("⚠️ Уборка staging не прошла.");
  if (e.test && !lines.length) lines.push(`🧪 Проверка тревоги. ${summary}.`);
  return { alert: lines.length > 0, text: lines.join("\n"), summary };
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const r = storageAlert({ prod: process.env.PROD_BYTES, staging: process.env.STAGING_BYTES, tidy: process.env.TIDY_RESULT, test: process.env.TEST_ALERT === "1" });
  console.log(r.summary);
  if (process.env.GITHUB_STEP_SUMMARY) appendFileSync(process.env.GITHUB_STEP_SUMMARY, `${r.summary}\n`);
  if (process.env.GITHUB_OUTPUT) appendFileSync(process.env.GITHUB_OUTPUT, `alert=${r.alert}\ntext<<__EOF__\n${r.text}\n__EOF__\n`);
}
