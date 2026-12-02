// #572: пары «WAV оригинал → итоговый MP3» для прослушивания на iPhone — та же обработка, что у озвучки вопросов
// (lib/voice/audio.ts: обрезка тишины, −16 LUFS, пик ≤ −1,5 dBFS, затухание 15 мс, MP3 64 кбит/с моно 24 кГц).
//   npx tsx scripts/voice-pairs.ts оригинал1.wav [оригинал2.wav …] [--out папка]
// Рядом с каждым WAV (или в --out) — <имя>.mp3; в консоль — громкость, пик, обрезка, размер.
import { readFileSync, writeFileSync, mkdirSync } from "node:fs";
import { basename, dirname, join } from "node:path";
import { processVoice } from "../lib/voice/audio";

const args = process.argv.slice(2);
const outIdx = args.indexOf("--out");
const out = outIdx >= 0 ? args.splice(outIdx, 2)[1] : null;
if (!args.length) {
  console.error(
    "Использование: npx tsx scripts/voice-pairs.ts файл.wav [...] [--out папка]",
  );
  process.exit(1);
}
if (out) mkdirSync(out, { recursive: true });
async function main() {
  for (const file of args) {
    const wav = readFileSync(file);
    const t0 = Date.now();
    const r = await processVoice(wav);
    const target = join(
      out ?? dirname(file),
      basename(file).replace(/\.wav$/i, "") + ".mp3",
    );
    writeFileSync(target, r.bytes);
    const s = r.stats;
    console.log(
      `${basename(file)} → ${basename(target)}: ${(wav.length / 1024).toFixed(0)} КБ → ${(r.bytes.length / 1024).toFixed(1)} КБ ` +
        `(${(r.bytes.length / 1024 / s.durationSec).toFixed(1)} КБ/с), ${s.durationSec} с, ${s.inLufs} → ${s.outLufs} LUFS, пик ${s.peakDb} dBFS, ` +
        `тишина срезана ${s.trimStartMs} / ${s.trimEndMs} мс, ${s.sampleRate} Гц, ${s.kbps} кбит/с, ${Date.now() - t0} мс`,
    );
  }
}
void main();
