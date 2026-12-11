// А4-4 (#1043): проверка копии для iPhone без ffprobe (в пакете ffmpeg-static его нет): верхние коробки mp4 — ftyp первой,
// moov раньше mdat (iPhone играет сразу и перематывает), дорожка AAC (`mp4a`), длительность из mvhd. Чистая функция.

export interface Mp4Info {
  /** Первая коробка — ftyp. */
  ftyp: boolean;
  /** moov раньше mdat (`+faststart`). */
  faststart: boolean;
  /** В moov есть описание дорожки mp4a (AAC). */
  aac: boolean;
  /** Длительность по mvhd, секунды; нет mvhd — null. */
  durationSec: number | null;
}

interface Box {
  type: string;
  start: number;
  /** Начало содержимого (после заголовка). */
  body: number;
  end: number;
}

function boxes(b: Uint8Array, from: number, to: number): Box[] {
  const dv = new DataView(b.buffer, b.byteOffset, b.byteLength);
  const out: Box[] = [];
  let at = from;
  while (at + 8 <= to) {
    let size = dv.getUint32(at);
    const type = String.fromCharCode(b[at + 4]!, b[at + 5]!, b[at + 6]!, b[at + 7]!);
    let body = at + 8;
    if (size === 1) {
      if (at + 16 > to) break;
      const big = dv.getBigUint64(at + 8);
      if (big > BigInt(Number.MAX_SAFE_INTEGER)) break;
      size = Number(big);
      body = at + 16;
    } else if (size === 0) size = to - at;
    if (size < body - at || at + size > to) break;
    out.push({ type, start: at, body, end: at + size });
    at += size;
  }
  return out;
}

function mvhdDuration(b: Uint8Array, box: Box): number | null {
  const dv = new DataView(b.buffer, b.byteOffset, b.byteLength);
  const v = b[box.body];
  if (v === 0 && box.body + 20 <= box.end) {
    const scale = dv.getUint32(box.body + 12);
    const dur = dv.getUint32(box.body + 16);
    return scale ? dur / scale : null;
  }
  if (v === 1 && box.body + 32 <= box.end) {
    const scale = dv.getUint32(box.body + 20);
    const dur = Number(dv.getBigUint64(box.body + 24));
    return scale ? dur / scale : null;
  }
  return null;
}

const hasBytes = (b: Uint8Array, from: number, to: number, s: string) => Buffer.from(b.subarray(from, to)).includes(Buffer.from(s, "latin1"));

export function inspectMp4(b: Uint8Array): Mp4Info {
  const top = boxes(b, 0, b.length);
  const moov = top.find((x) => x.type === "moov");
  const mdat = top.find((x) => x.type === "mdat");
  const mvhd = moov ? boxes(b, moov.body, moov.end).find((x) => x.type === "mvhd") : undefined;
  return {
    ftyp: top[0]?.type === "ftyp",
    faststart: Boolean(moov && (!mdat || moov.start < mdat.start)),
    aac: Boolean(moov && hasBytes(b, moov.body, moov.end, "mp4a")),
    durationSec: mvhd ? mvhdDuration(b, mvhd) : null,
  };
}

/** Копия годится: mp4, AAC, moov в начале, не пустая. */
export function copyOk(i: Mp4Info): boolean {
  return i.ftyp && i.faststart && i.aac && (i.durationSec ?? 0) > 0.3;
}
