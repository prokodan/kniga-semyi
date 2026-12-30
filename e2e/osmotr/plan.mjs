// Б1 (#1877): что запускать — из полей ручного запуска .github/workflows/osmotr.yml. Без зависимостей: job plan не ставит npm ci.
// Проверяет поля и печатает в $GITHUB_OUTPUT: matrix (устройство × часть), scenarios, place, flags (точный набор партии или пусто).
import { appendFileSync, readdirSync, readFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import { nabor } from "./partii.mjs";

const HERE = path.dirname(fileURLToPath(import.meta.url));
const CATALOG = JSON.parse(readFileSync(path.join(HERE, "devices.json"), "utf8"));

export const PLACES = ["mock", "staging-read", "staging-live"];
/** Слово, без которого живой ИИ не запустится: каждый рассказ на staging-live тратит деньги. */
export const LIVE_WORD = "ЖИВОЙ ИИ";
export const MAX_PARTS = 4;

/** Сценарии, которым нужен свой запуск (флаги «как в проде», другие настройки сайта, живой ИИ): в «все» не входят. */
export const otdelno = (n) => /(^|-)(prod|live|strogo|bez)(-|$)/.test(n);

const list = (s) => String(s ?? "").split(/[\s,;]+/).map((x) => x.trim()).filter(Boolean);

export const scenarioNames = (dir = path.join(HERE, "scenarios")) =>
  readdirSync(dir).filter((f) => f.endsWith(".osmotr.ts")).map((f) => f.slice(0, -".osmotr.ts".length)).sort();

/** Поля запуска → { place, scenarios, matrix } или ошибка понятными словами. */
export function plan(input, known = scenarioNames()) {
  const place = String(input.place || "mock").trim();
  if (!PLACES.includes(place)) throw new Error(`место «${place}» не знаю; есть: ${PLACES.join(", ")}`);
  if (place === "staging-live" && String(input.confirm ?? "").trim() !== LIVE_WORD)
    throw new Error(`staging-live тратит деньги на ИИ: в поле confirm впишите ровно «${LIVE_WORD}»`);

  const set = nabor(input.flags);
  if (set && place !== "mock") throw new Error("набор партии — только на mock: флаги staging у него свои");

  const devices = [];
  for (const name of list(input.devices || "основные")) {
    const found = CATALOG.groups[name] ?? (CATALOG.devices[name] ? [name] : null);
    if (!found) throw new Error(`устройство «${name}» не знаю; есть: ${[...Object.keys(CATALOG.groups), ...Object.keys(CATALOG.devices)].join(", ")}`);
    for (const d of found) if (!devices.includes(d)) devices.push(d);
  }

  const wanted = list(input.scenarios || "proba");
  const scenarios = wanted.includes("все") ? known.filter((n) => !otdelno(n)) : [...new Set(wanted)];
  const missing = scenarios.filter((s) => !known.includes(s));
  if (missing.length) throw new Error(`нет сценария: ${missing.join(", ")}; в e2e/osmotr/scenarios есть: ${known.join(", ")}`);

  const parts = Number(input.parts || 1);
  if (!Number.isInteger(parts) || parts < 1 || parts > MAX_PARTS) throw new Error(`частей — от 1 до ${MAX_PARTS}, а не «${input.parts}»`);

  if (place === "staging-live" && (devices.length > 1 || scenarios.length > 1 || parts > 1))
    throw new Error("staging-live — одно устройство, один сценарий, одна часть за запуск: каждая пара — отдельная книга за деньги");

  const include = devices.flatMap((device) =>
    Array.from({ length: parts }, (_, i) => ({ device, title: CATALOG.devices[device].title, part: i + 1, parts })),
  );
  return { place, scenarios, flags: set?.join(",") ?? "", matrix: { include } };
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  try {
    const p = plan({
      place: process.env.IN_PLACE,
      devices: process.env.IN_DEVICES,
      scenarios: process.env.IN_SCENARIOS,
      parts: process.env.IN_PARTS,
      confirm: process.env.IN_CONFIRM,
      flags: process.env.IN_FLAGS,
    });
    console.log(`место: ${p.place} · сценарии: ${p.scenarios.join(", ")} · заданий: ${p.matrix.include.length}`);
    if (p.flags) console.log(`${process.env.IN_FLAGS}: ${p.flags}`);
    if (process.env.GITHUB_OUTPUT)
      appendFileSync(process.env.GITHUB_OUTPUT, `place=${p.place}\nscenarios=${p.scenarios.join(",")}\nflags=${p.flags}\nmatrix=${JSON.stringify(p.matrix)}\n`);
  } catch (e) {
    console.log(`::error::${e.message}`);
    process.exit(1);
  }
}
