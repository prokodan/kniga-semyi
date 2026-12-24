// Б1 (#1877): последняя проверка перед выгрузкой — идёт в каждом задании, упали тесты или нет:
//   1) PDF книг → картинки страниц (сам PDF наружу не уходит: в нём QR вектором);
//   2) на каждом снимке ищем QR по точкам и закрашиваем, если маска экрана его пропустила;
//   3) хвост лога сайта — без адресов и ключей;
//   4) каждый текстовый файл сверяем с признаками секретов: нашли — задание красное; отчёт сценария чистим, остальное не публикуем.
import { existsSync, readdirSync, readFileSync, renameSync, rmSync, writeFileSync } from "node:fs";
import path from "node:path";
import sharp from "sharp";
import { findQr } from "./qr";
import { leaks, redact, redactDeep } from "./secrets";
import type { ScenarioRow } from "./stand";

const OUT = path.resolve(process.env.OSM_OUT || "osmotr-out");
const RAW = path.resolve(process.env.OSM_RAW || "test-results/osmotr-raw");
const SITE_LOG = path.resolve("test-results/osmotr-site.log");
const MAX_PAGES = 40;

const walk = (dir: string): string[] =>
  existsSync(dir) ? readdirSync(dir, { withFileTypes: true }).flatMap((d) => (d.isDirectory() ? walk(path.join(dir, d.name)) : [path.join(dir, d.name)])) : [];

async function pdfPages() {
  for (const file of walk(OUT).filter((f) => f.endsWith("steps.json"))) {
    const row = JSON.parse(readFileSync(file, "utf8")) as ScenarioRow;
    let changed = false;
    for (const s of row.steps) {
      const src = s.pdf && path.join(RAW, s.pdf);
      if (!src || !existsSync(src)) continue;
      const mupdf = await import("mupdf");
      const doc = mupdf.Document.openDocument(readFileSync(src), "application/pdf");
      const pages = doc.countPages();
      for (let i = 0; i < Math.min(pages, MAX_PAGES); i++) {
        const page = doc.loadPage(i);
        const [x0, , x1] = page.getBounds();
        const zoom = 1000 / (x1 - x0);
        const png = page.toPixmap(mupdf.Matrix.scale(zoom, zoom), mupdf.ColorSpace.DeviceRGB, false, true).asPNG();
        const name = `${String(s.n).padStart(2, "0")}-pdf-str-${String(i + 1).padStart(2, "0")}.jpg`;
        await sharp(Buffer.from(png)).jpeg({ quality: 78 }).toFile(path.join(path.dirname(file), name));
        s.shots.push(name);
      }
      s.remarks.push(`PDF: страниц ${pages}${pages > MAX_PAGES ? `, на снимках первые ${MAX_PAGES}` : ""}`);
      delete s.pdf;
      changed = true;
    }
    if (changed) writeFileSync(file, JSON.stringify(row, null, 1));
  }
}

async function coverQr(): Promise<string[]> {
  const hit: string[] = [];
  const shots = walk(OUT).filter((f) => f.endsWith(".jpg"));
  for (const f of shots) {
    const input = readFileSync(f);
    const { data, info } = await sharp(input).grayscale().raw().toBuffer({ resolveWithObject: true });
    const boxes = findQr({ data, width: info.width, height: info.height });
    if (!boxes.length) continue;
    const patches = boxes.map((b) => ({ input: { create: { width: b.w, height: b.h, channels: 3 as const, background: "#6b7280" } }, left: b.x, top: b.y }));
    await sharp(input).composite(patches).jpeg({ quality: 78 }).toFile(`${f}.new`);
    renameSync(`${f}.new`, f);
    hit.push(path.relative(OUT, f));
  }
  console.log(`снимков проверено на QR: ${shots.length}, закрашено: ${hit.length}`);
  return hit;
}

function siteLog() {
  if (!existsSync(SITE_LOG) || !existsSync(OUT)) return;
  const tail = readFileSync(SITE_LOG, "utf8").split("\n").slice(-400).join("\n");
  writeFileSync(path.join(OUT, `log-sayta-${process.env.OSM_DEVICE ?? "x"}-${process.env.OSM_PART ?? "1"}.txt`), redact(tail));
}

function dropLeaks(): string[] {
  const bad: string[] = [];
  for (const f of walk(OUT)) {
    if (f.endsWith(".jpg")) continue;
    const found = /\.(json|md|txt)$/.test(f) ? leaks(readFileSync(f, "utf8")) : ["неизвестный вид файла"];
    if (!found.length) continue;
    bad.push(`${path.relative(OUT, f)}: ${found.join(", ")}`);
    if (path.basename(f) === "steps.json") {
      const clean = JSON.stringify(redactDeep(JSON.parse(readFileSync(f, "utf8"))), null, 1);
      if (!leaks(clean).length) {
        writeFileSync(f, clean);
        continue;
      }
    }
    rmSync(f); // без steps.json сводка напишет «отчёт потерян» и покажет папку красной
  }
  return bad;
}

async function main() {
  await pdfPages();
  for (const f of await coverQr()) console.log(`закрашен QR: ${f}`);
  siteLog();
  const bad = dropLeaks();
  for (const b of bad) console.log(`::error::похоже на секрет, вырезано до публикации — ${b}`);
  if (bad.length) process.exitCode = 1;
}

main().catch((e: unknown) => {
  // что-то сломалось — лучше ничего не выложить, чем выложить непроверенное
  console.log(`::error::проверка снимков упала, снимки не публикуются: ${redact(e instanceof Error ? e.message : String(e))}`);
  rmSync(OUT, { recursive: true, force: true });
  process.exit(1);
});
