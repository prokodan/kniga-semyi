// #572: WAV для шага tts. Gemini 3.1 TTS отдаёт «сырой» PCM (audio/L16, 24 кГц, моно, 16 бит) — заворачиваем в RIFF,
// чтобы iPhone Safari играл файл через HTMLAudioElement; 3.8 TTS отдаёт WAV сразу. Длительность — по размеру данных.

export interface PcmFormat {
  sampleRate: number;
  channels: number;
  bitsPerSample: number;
}

export const GEMINI_PCM: PcmFormat = { sampleRate: 24_000, channels: 1, bitsPerSample: 16 };

/** Частота из mime «audio/L16;codec=pcm;rate=24000»; нет — 24 кГц. */
export function pcmRate(mime: string | undefined): number {
  const m = /rate=(\d{4,6})/i.exec(mime ?? "");
  return m ? Number(m[1]) : GEMINI_PCM.sampleRate;
}

/** RIFF/WAVE-заголовок + данные PCM. */
export function pcmToWav(pcm: Buffer, f: PcmFormat = GEMINI_PCM): Buffer {
  const blockAlign = (f.channels * f.bitsPerSample) / 8;
  const h = Buffer.alloc(44);
  h.write("RIFF", 0, "latin1");
  h.writeUInt32LE(36 + pcm.length, 4);
  h.write("WAVE", 8, "latin1");
  h.write("fmt ", 12, "latin1");
  h.writeUInt32LE(16, 16); // размер блока fmt
  h.writeUInt16LE(1, 20); // PCM
  h.writeUInt16LE(f.channels, 22);
  h.writeUInt32LE(f.sampleRate, 24);
  h.writeUInt32LE(f.sampleRate * blockAlign, 28);
  h.writeUInt16LE(blockAlign, 32);
  h.writeUInt16LE(f.bitsPerSample, 34);
  h.write("data", 36, "latin1");
  h.writeUInt32LE(pcm.length, 40);
  return Buffer.concat([h, pcm]);
}

/** Тишина заданной длины (заглушка tts, разблокировка звука). */
export function silentWav(seconds: number, sampleRate = 8_000): Buffer {
  const samples = Math.max(1, Math.round(seconds * sampleRate));
  return pcmToWav(Buffer.alloc(samples * 2), { sampleRate, channels: 1, bitsPerSample: 16 });
}

/** Длительность WAV по заголовку (секунды); не WAV — null. Ищем блок data, а не верим смещению 44. */
export function wavDurationSec(buf: Buffer): number | null {
  if (buf.length < 44 || buf.toString("latin1", 0, 4) !== "RIFF" || buf.toString("latin1", 8, 12) !== "WAVE") return null;
  let byteRate = 0;
  let off = 12;
  while (off + 8 <= buf.length) {
    const id = buf.toString("latin1", off, off + 4);
    const size = buf.readUInt32LE(off + 4);
    if (id === "fmt ") byteRate = buf.readUInt32LE(off + 16);
    if (id === "data") {
      if (!byteRate) return null;
      // у потоковых WAV размер data бывает 0xFFFFFFFF — тогда считаем по фактическому размеру
      const len = size > 0 && size !== 0xffffffff ? Math.min(size, buf.length - off - 8) : buf.length - off - 8;
      return len / byteRate;
    }
    off += 8 + size + (size % 2);
  }
  return null;
}
