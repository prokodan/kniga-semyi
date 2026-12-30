// ПР0: повторный прогон 725 строк docs/qa/COVERAGE.md. Таблицы — docs/qa/progon-2: первый результат в COVERAGE.md не трогаем.
//   node e2e/osmotr/progon.mjs                         — итог «было → стало» по трём чатам
//   node e2e/osmotr/progon.mjs итог progon-3           — то же по другой папке: «было» там — итог прошлого прогона
//   node e2e/osmotr/progon.mjs наборы <чат> <коммит> <ветка>  — команды запуска стенда по порядку
import { execFileSync } from "node:child_process";
import { readFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const DOCS = path.join(path.dirname(fileURLToPath(import.meta.url)), "../../docs/qa");

export const CHATS = {
  semya: { title: "Семья", areas: [1, 2, 5, 6, 12] },
  rodnya: { title: "Родня и аккаунт", areas: [3, 4, 9, 11] },
  centr: { title: "Центр, киоск, админка", areas: [7, 8, 10] },
};

const PHONES_PC = "iphone,android,desktop";
/** Каждый сценарий стенда, кроме живого ИИ, стоит ровно в одном наборе (again — те же на других устройствах): ничего не забыто. */
export const NABORY = {
  semya: [
    { scenarios: "b3-1-s1,b3-1-s1b,b3-1-s1x,b3-1-s2", devices: PHONES_PC, parts: 3 },
    { scenarios: "b3-1-s5,b3-1-s6,b3-1-s12", devices: PHONES_PC, parts: 2 },
    { scenarios: "b3-1-p2,b3-1-p3,b3-1-p4,b3-1-p5,b3-1-p6,b3-1-p8", devices: PHONES_PC, parts: 3 },
    { scenarios: "n1-start,n1-pravki,n1-vpered,n1-oplata,n1-rodnye,n1-gotovo,n1-novoe", devices: PHONES_PC, parts: 2 },
    { scenarios: "b3-1-g1,b3-1-g2,b3-1-g3,b3-1-g4,b3-1-g5,b3-1-g6,b3-1-g7,b3-1-g8,b3-1-g8a,b3-1-g9,b3-1-g10,b3-1-g11,b3-1-g12,b3-1-g13,b3-1-g14,b3-1-g15", devices: "основные", parts: 4 },
    { scenarios: "b5-semya,b5-vnuk,proba,stranicy", devices: "основные", parts: 1 },
    { scenarios: "n1-bez-start", devices: "iphone,android", parts: 1 },
    { scenarios: "b3-1-prod,n1-prod", devices: PHONES_PC, parts: 1, flags: "как в проде" },
  ],
  rodnya: [
    { scenarios: "b32-kabinet,b32-akkaunt", devices: PHONES_PC, parts: 1, day: true },
    { scenarios: "b32-zapis,b32-oplata,b32-priglasili,b32-tsentr", devices: PHONES_PC, parts: 2 },
    { scenarios: "b32-semya,b32-drevo,b32-knigi,b32-podozreniya", devices: "основные", parts: 2 },
    { scenarios: "b32-rod,b32-rod-drevo,b32-dannye,n2-svyaz,n2-vyhod", devices: PHONES_PC, parts: 2 },
    { scenarios: "b32-admin", devices: "iphone,ipad,desktop", parts: 1 },
    { scenarios: "b32-planshet", devices: "iphone,ipad,android", parts: 1 },
    { scenarios: "b7-otvet,b7-ozhidanie,b7-vid,a1-skorost-dreva", devices: "iphone,desktop", parts: 1 },
    { scenarios: "b32-bez-menu", devices: PHONES_PC, parts: 1 },
    { scenarios: "b32-bez-roda", devices: "iphone", parts: 1 },
    { scenarios: "b32-strogo", devices: PHONES_PC, parts: 1 },
    { scenarios: "b32-prod", devices: PHONES_PC, parts: 1, flags: "как в проде" },
  ],
  centr: [
    { scenarios: "b33-c-dengi,b33-c-knigi,b33-c-lyudi,b33-c-podozr,b33-c-prochee,b33-c-zayavka", devices: "iphone,desktop", parts: 3 },
    { scenarios: "b33-c-lyudi,b33-c-prochee", devices: "ipad-land,android", parts: 1, again: true },
    { scenarios: "b33-k-dostup,b33-k-ekran,b33-k-kniga,b33-k-pin", devices: "ipad-land,android", parts: 2 },
    // замер нагрузки идёт через отладку Chromium: на iPad (WebKit) её нет
    { scenarios: "b7-planshet", devices: "tablet-land,android", parts: 1 },
    { scenarios: "b33-g-k-archive,b33-g-k-old,b33-g-k-pin,b33-g-k-question,b33-g-k-show,b33-g-k-show2,b33-g-k-start,b33-g-k-tablet,b33-g-k-v3", devices: "ipad-land,ipad,tablet-land", parts: 1 },
    { scenarios: "b33-g-a2,b33-g-aknc,b33-g-apply,b33-g-bookmod,b33-g-books,b33-g-desk,b33-g-early,b33-g-extras,b33-g-handover,b33-g-login,b33-g-money,b33-g-perf,b33-g-pin,b33-g-promo,b33-g-staff,b33-g-switch,b33-g-v3,b33-g-vols", devices: PHONES_PC, parts: 3 },
    { scenarios: "b33-a-dop,b33-a-glavy,b33-a-golos,b33-a-kachestvo,b33-a-promo,b33-a-raznoe,b33-a-semyi,b33-a-super,b33-a-vhod,b33-a-yazyki,n3-adminka", devices: "iphone,desktop", parts: 3 },
    { scenarios: "b33-g-admin,b33-g-qch,b33-g-qfi", devices: "iphone,desktop", parts: 1 },
    { scenarios: "b33-a-prod", devices: "iphone,desktop", parts: 1, flags: "как в проде" },
    { scenarios: "b33-g-prod-kiosk,b33-g-prod-show", devices: "ipad-land,tablet-land,desktop", parts: 1, flags: "как в проде" },
  ],
};

const cells = (line) => line.trim().replace(/^\||\|$/g, "").split(" | ").map((c) => c.trim());

/** Пустая ячейка — «не пройдено». Знаки те же, что в COVERAGE.md: ✅ устройства · ❌ устройства #issue · — причина. */
export function mark(result) {
  if (!result) return "не пройдено";
  if (result.includes("❌")) return "❌";
  if (result.startsWith("✅")) return "✅";
  if (result.startsWith("—")) return "—";
  return "непонятно";
}

/** Строки COVERAGE.md: номер → первый результат. */
export function first(md) {
  const out = new Map();
  for (const line of md.split("\n"))
    if (/^\| \d+-\d{2,3} \|/.test(line)) {
      const c = cells(line);
      if (c.length === 9) out.set(c[0], c[8]);
    }
  return out;
}

/** Таблица чата: прежние строки (№ · было · … · стало) и новое поведение (№ с буквой N). */
export function table(md) {
  const old = new Map(), fresh = new Map();
  for (const line of md.split("\n")) {
    const m = line.match(/^\| (\d+-(N?)\d{2,3}) \|/);
    if (!m) continue;
    const c = line.replace(/\s*\|\s*$/, "").split("|").slice(1).map((x) => x.trim());
    if (c.length < 5) throw new Error(`${m[1]}: в строке не хватает колонок`);
    const to = m[2] ? fresh : old;
    if (to.has(m[1])) throw new Error(`${m[1]}: строка повторяется`);
    to.set(m[1], { was: m[2] ? "" : c[1], now: c.length >= 6 ? c[5] : "", run: c[3], text: line });
  }
  return { old, fresh };
}

export function compare(old, fresh) {
  const pairs = {}, bad = [];
  for (const [id, r] of old) {
    const key = `${mark(r.was)} → ${mark(r.now)}`;
    pairs[key] = (pairs[key] ?? 0) + 1;
    if (mark(r.now) === "❌" || mark(r.now) === "непонятно") bad.push(`${id}: ${r.now}`);
  }
  const added = {};
  for (const [id, r] of fresh) {
    added[mark(r.now)] = (added[mark(r.now)] ?? 0) + 1;
    if (mark(r.now) === "❌" || mark(r.now) === "непонятно") bad.push(`${id}: ${r.now}`);
  }
  return { pairs, added, bad };
}

/** README прогона стенда → короткий список: что запущено и какие шаги упали. Снимки прошедших открывать не нужно. */
export function failed(run, md) {
  const total = md.match(/\*\*Сценарий × устройство:\*\* (.+)/)?.[1] ?? "итог не прочитан";
  const lost = md.match(/\*\*Не дошло до снимков:\*\* (.+)/)?.[1];
  const part = md.split("## Не прошло")[1]?.split("\n## ")[0] ?? "";
  const rows = part.split("\n").filter((l) => l.startsWith("| ") && !/^\| (Сценарий|---)/.test(l)).map((l) => {
    const c = cells(l);
    return `  ❌ ${c[0]} · ${c[1]} · ${c[2]}\n     ${(c[3] ?? "").slice(0, 200)}\n     снимок: ${c.at(-1)}`;
  });
  return [`${run}: ${total}${/^0\b/.test(total) ? " — НИЧЕГО НЕ ЗАПУСТИЛОСЬ, проверить имена" : ""}${lost ? `; без снимков: ${lost}` : ""}`, ...rows];
}

export const readChat = (chat, dir = "progon-2") => table(readFileSync(path.join(DOCS, dir, `${chat}.md`), "utf8"));
export const readFirst = () => first(readFileSync(path.join(DOCS, "COVERAGE.md"), "utf8"));

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const [cmd, chat, version, ref] = process.argv.slice(2);
  if (cmd === "наборы") {
    if (!NABORY[chat] || !/^[0-9a-f]{40}$/.test(version ?? "") || !ref) {
      console.error(`нужно: наборы <${Object.keys(CHATS).join("|")}> <коммит, 40 знаков> <своя ветка>`);
      process.exit(1);
    }
    for (const n of NABORY[chat]) {
      if (n.day) console.log("# первым, пока в Алматы с 9 до 21: строки 9-50 и 9-17");
      const input = { scenarios: n.scenarios, devices: n.devices, parts: n.parts, flags: n.flags ?? "все", version, chat: `ПР-${CHATS[chat].title}` };
      console.log(`gh api -X POST repos/prokodan/kniga-semyi/actions/workflows/osmotr.yml/dispatches -f ref=${ref} ${Object.entries(input).map(([k, v]) => `-f 'inputs[${k}]=${v}'`).join(" ")}`);
    }
  } else if (cmd === "упало") {
    const runs = process.argv.slice(3);
    if (!runs.length || runs.some((x) => !/^\d+$/.test(x))) {
      console.error("нужно: упало <номер прогона> [ещё номера]");
      process.exit(1);
    }
    for (const run of runs) {
      const git = (...a) => execFileSync("git", a, { encoding: "utf8", maxBuffer: 64 * 1024 * 1024 });
      const last = git("ls-remote", "origin", `refs/osmotr/${run}.*`).trim().split("\n").filter(Boolean).map((l) => l.split("\t")[1]).sort((a, b) => Number(a.split(".").pop()) - Number(b.split(".").pop())).pop();
      if (!last) {
        console.log(`${run}: итога ещё нет — задание «svod» не закончилось`);
        continue;
      }
      git("fetch", "-q", "--depth=1", "--filter=blob:none", "origin", last);
      console.log(failed(run, git("show", "FETCH_HEAD:README.md")).join("\n"));
    }
  } else if (cmd && !(cmd === "итог" && /^progon-\d+$/.test(chat ?? ""))) {
    console.error("нужно: наборы … · упало … · итог <progon-2|progon-3>");
    process.exit(1);
  } else {
    const all = { old: new Map(), fresh: new Map() };
    for (const c of Object.keys(CHATS)) {
      const t = readChat(c, chat), s = compare(t.old, t.fresh);
      console.log(`${CHATS[c].title}: ${t.old.size} строк, новых ${t.fresh.size}`, s.pairs, "новые:", s.added);
      for (const [k, v] of t.old) all.old.set(k, v);
      for (const [k, v] of t.fresh) all.fresh.set(k, v);
    }
    const s = compare(all.old, all.fresh);
    console.log(`Всего: ${all.old.size} строк, новых ${all.fresh.size}`, s.pairs, "новые:", s.added);
    if (s.bad.length) console.log(`Не прошли:\n${s.bad.join("\n")}`);
  }
}
