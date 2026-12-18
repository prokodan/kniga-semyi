// А1 (#1519): фикстуры звука для тестов аудиокниги — тоны и тишина из lavfi (никаких записей семей в репозитории).
// Только тестам. Отрезок: { tone: Гц, sec } или { silence: sec }; шум (-noise) — чтобы было что подавлять.
import { runFfmpeg } from "./ffmpeg";

export type Span = { tone: number; sec: number; gain?: number } | { silence: number };

/** Файл из отрезков: моно 44,1 кГц, формат — по расширению (m4a → AAC в mp4, mp3, webm → Opus, wav). */
export async function makeAudio(bin: string, file: string, spans: readonly Span[], o: { noise?: boolean } = {}): Promise<void> {
  const inputs: string[] = [];
  const labels: string[] = [];
  spans.forEach((s, i) => {
    const src = "tone" in s ? `sine=f=${s.tone}:d=${s.sec}:r=44100` : `anullsrc=r=44100:cl=mono:d=${s.silence}`;
    inputs.push("-f", "lavfi", "-i", src);
    labels.push(`[${i}:a]aformat=sample_fmts=fltp:channel_layouts=mono${"tone" in s ? `,volume=${s.gain ?? 0.3}` : ""}[a${i}]`);
  });
  const total = spans.reduce((a, s) => a + ("tone" in s ? s.sec : s.silence), 0);
  let graph = `${labels.join(";")};${spans.map((_, i) => `[a${i}]`).join("")}concat=n=${spans.length}:v=0:a=1[c]`;
  if (o.noise) {
    inputs.push("-f", "lavfi", "-i", `anoisesrc=d=${total}:c=pink:r=44100:a=0.002`);
    graph += `;[${spans.length}:a]aformat=sample_fmts=fltp:channel_layouts=mono[n];[c][n]amix=inputs=2:normalize=0[c2]`;
  }
  const ext = file.split(".").pop();
  const codec = ext === "m4a" ? ["-c:a", "aac", "-b:a", "96k", "-f", "mp4"] : ext === "mp3" ? ["-c:a", "libmp3lame", "-b:a", "64k", "-f", "mp3"] : ext === "webm" ? ["-c:a", "libopus", "-b:a", "48k", "-f", "webm"] : ["-f", "wav"];
  await runFfmpeg(bin, ["-hide_banner", "-loglevel", "error", "-nostdin", ...inputs, "-filter_complex", graph, "-map", o.noise ? "[c2]" : "[c]", "-ac", "1", ...codec, "-y", file], 30_000);
}
