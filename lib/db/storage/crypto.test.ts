// А4-1: формат зашифрованного файла — круг «зашифровать → расшифровать», куски и Range, порча, обрезка, подмена.
import { randomBytes } from "node:crypto";
import { describe, expect, it } from "vitest";
import { noise } from "./contract";
import {
  BLOCK_BYTES,
  bytesStream,
  concatStreams,
  decodeHeader,
  decryptStream,
  encodeHeader,
  encryptBytes,
  encryptedRange,
  encryptedSize,
  encryptStream,
  HEADER_BYTES,
  isEncryptedHead,
  newHeader,
  peek,
  plainLayout,
  sliceStream,
  streamBytes,
} from "./crypto";

const FAM = "0b7c2a43-5f6e-4d1c-9a8b-7e6f5d4c3b2a";
const key = new Uint8Array(randomBytes(32));

/** Поток кусками случайной длины. */
function pieces(b: Uint8Array, max = 70_000): ReadableStream<Uint8Array> {
  let pos = 0;
  return new ReadableStream({
    pull(ctl) {
      if (pos >= b.length) return ctl.close();
      const n = 1 + Math.floor(Math.random() * max);
      ctl.enqueue(b.slice(pos, pos + n));
      pos += n;
    },
  });
}

const same = (a: Uint8Array, b: Uint8Array) => Buffer.compare(Buffer.from(a), Buffer.from(b)) === 0;

async function roundTrip(plain: Uint8Array) {
  const h = newHeader(FAM, 3);
  const enc = await streamBytes(pieces(plain).pipeThrough(encryptStream(key, h)));
  return { h, enc };
}

describe("файл семьи: формат v1", () => {
  it("заголовок: магия, версия ключа, семья; разбор обратно", () => {
    const h = newHeader(FAM.toUpperCase(), 7);
    const bytes = encodeHeader(h);
    expect(bytes.length).toBe(HEADER_BYTES);
    expect(isEncryptedHead(bytes)).toBe(true);
    expect(Buffer.from(bytes.subarray(0, 4)).toString()).toBe("KSEF");
    const back = decodeHeader(bytes);
    expect(back).toMatchObject({ keyVersion: 7, blockBytes: BLOCK_BYTES, familyId: FAM });
    expect(same(back.nonce, h.nonce)).toBe(true);
    expect(isEncryptedHead(new TextEncoder().encode("%PDF-1.7"))).toBe(false);
    expect(() => newHeader("не-uuid", 1)).toThrow();
  });

  for (const n of [0, 1, BLOCK_BYTES - 1, BLOCK_BYTES, BLOCK_BYTES + 1, 3 * BLOCK_BYTES, 200_003]) {
    it(`круг: ${n} байт кусками — те же байты; размер шифртекста по формуле; потоком = целиком`, async () => {
      const plain = noise(n, n + 1);
      const { h, enc } = await roundTrip(plain);
      expect(enc.length).toBe(encryptedSize(n));
      expect(plainLayout(enc.length).plainSize).toBe(n);
      const back = await streamBytes(pieces(enc.subarray(HEADER_BYTES)).pipeThrough(decryptStream(key, h)));
      expect(same(back, plain)).toBe(true);
      expect(same(encryptBytes(key, h, plain), enc)).toBe(true); // тот же nonce — те же байты
      if (n > 32) expect(Buffer.from(enc).includes(Buffer.from(plain.subarray(0, 32)))).toBe(false); // открытого текста нет
    });
  }

  it("Range: любой кусок расшифровывается из своих блоков", async () => {
    const plain = noise(5 * BLOCK_BYTES + 1234, 5);
    const { h, enc } = await roundTrip(plain);
    const cases: [number, number][] = [
      [0, 0],
      [0, 1],
      [BLOCK_BYTES - 1, BLOCK_BYTES],
      [BLOCK_BYTES, 2 * BLOCK_BYTES - 1],
      [100, 4 * BLOCK_BYTES + 7],
      [5 * BLOCK_BYTES, 5 * BLOCK_BYTES + 1233],
      [plain.length - 1, plain.length - 1],
      [3, plain.length - 1],
    ];
    for (const [a, b] of cases) {
      const r = encryptedRange(a, b, enc.length);
      const part = enc.subarray(r.range[0], r.range[1] + 1);
      const out = await streamBytes(
        bytesStream(part)
          .pipeThrough(decryptStream(key, h, { startBlock: r.startBlock, endIsFileEnd: r.endIsFileEnd }))
          .pipeThrough(sliceStream(r.skip, b - a + 1)),
      );
      expect(same(out, plain.subarray(a, b + 1)), `${a}-${b}`).toBe(true);
    }
  });

  it("порча, обрезка, перестановка блоков, подмена заголовка, чужой ключ — ошибка, не мусор", async () => {
    const plain = noise(3 * BLOCK_BYTES + 10, 11);
    const { h, enc } = await roundTrip(plain);
    const body = enc.subarray(HEADER_BYTES);
    const fail = (b: Uint8Array, hh = h, k = key) => expect(streamBytes(bytesStream(b).pipeThrough(decryptStream(k, hh)))).rejects.toThrow(/расшифр|обрез/);

    const flipped = new Uint8Array(body);
    flipped[100] = flipped[100]! ^ 1;
    await fail(flipped);
    await fail(body.subarray(0, 3 * (BLOCK_BYTES + 16))); // отрезан последний блок — предыдущий не помечен «последним»
    await fail(body.subarray(0, body.length - 1));
    const swapped = new Uint8Array(body);
    swapped.set(body.subarray(BLOCK_BYTES + 16, 2 * (BLOCK_BYTES + 16)), 0);
    swapped.set(body.subarray(0, BLOCK_BYTES + 16), BLOCK_BYTES + 16);
    await fail(swapped);
    await fail(body, { ...h, keyVersion: h.keyVersion + 1 });
    await fail(body, { ...h, familyId: "11111111-2222-4333-8444-555555555555" });
    await fail(body, h, new Uint8Array(randomBytes(32)));
  });

  it("загрузка частями: части с номерами блоков + последняя = файл одним потоком", async () => {
    const part = 2 * BLOCK_BYTES;
    const plain = noise(2 * part + 777, 13);
    const h = newHeader(FAM, 1);
    const p0 = await streamBytes(pieces(plain.subarray(0, part)).pipeThrough(encryptStream(key, h, { emitHeader: false, startBlock: 0, final: false })));
    const p1 = await streamBytes(pieces(plain.subarray(part, 2 * part)).pipeThrough(encryptStream(key, h, { emitHeader: false, startBlock: 2, final: false })));
    const whole = await streamBytes(
      concatStreams([
        () => bytesStream(encodeHeader(h)),
        () => bytesStream(p0),
        () => bytesStream(p1),
        () => pieces(plain.subarray(2 * part)).pipeThrough(encryptStream(key, h, { emitHeader: false, startBlock: 4 })),
      ]),
    );
    expect(same(whole, encryptBytes(key, h, plain))).toBe(true);
    // часть не кратна блоку — ошибка
    await expect(streamBytes(bytesStream(noise(1000)).pipeThrough(encryptStream(key, h, { final: false })))).rejects.toThrow(/кратна/);
  });

  it("peek: голова и поток целиком / остаток без потери байт", async () => {
    const b = noise(150_000, 17);
    const a = await peek(pieces(b, 10), HEADER_BYTES);
    expect(same(a.head, b.subarray(0, HEADER_BYTES))).toBe(true);
    expect(same(await streamBytes(a.whole()), b)).toBe(true);
    const r = await peek(pieces(b, 10_000), HEADER_BYTES);
    expect(same(await streamBytes(r.rest()), b.subarray(HEADER_BYTES))).toBe(true);
    const tiny = await peek(bytesStream(noise(5)), HEADER_BYTES);
    expect(tiny.head.length).toBe(5);
    expect((await streamBytes(tiny.whole())).length).toBe(5);
  });
});
