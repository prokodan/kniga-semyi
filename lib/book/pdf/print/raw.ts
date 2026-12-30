// П5 (docs/v3/PRINT.md §8): разбор и сборка PDF на уровне объектов — ровно столько, сколько нужно печатному файлу. Читаем только то, что сами
// напечатали (react-pdf 4: PDF 1.3, простая таблица ссылок, словари без сжатия, потоки Flate), чужие PDF сюда не попадают. Новой зависимости нет.
import { deflateSync, inflateSync } from "node:zlib";

export interface PdfObj {
  /** Словарь или значение текстом (latin1), без stream */
  dict: string;
  /** Байты потока как лежат в файле (сжатые) */
  stream?: Buffer;
}
export type PdfObjects = Map<number, PdfObj>;

const latin = (b: Buffer): string => b.toString("latin1");

export function parsePdf(pdf: Buffer): PdfObjects {
  const text = latin(pdf);
  const start = Number(/startxref\s+(\d+)\s+%%EOF\s*$/.exec(text.slice(-64))?.[1] ?? -1);
  const head = /^xref\s+0 (\d+)\s+/.exec(text.slice(start, start + 40));
  if (start < 0 || !head) throw new Error("печатный файл: не разобрать PDF книги");
  const out: PdfObjects = new Map();
  const table = start + head[0].length;
  for (let n = 1; n < Number(head[1]); n++) {
    const row = text.slice(table + n * 20, table + n * 20 + 20);
    if (row[17] !== "n") continue;
    out.set(n, readObject(pdf, text, Number(row.slice(0, 10)), n));
  }
  return out;
}

function readObject(pdf: Buffer, text: string, at: number, n: number): PdfObj {
  const body = text.indexOf("obj", at) + 3;
  const end = text.indexOf("endobj", body);
  const mark = text.indexOf("stream\n", body);
  if (mark < 0 || mark > end) return { dict: text.slice(body, end).trim() };
  const dict = text.slice(body, mark).trim();
  const length = Number(/\/Length (\d+)(?! \d+ R)/.exec(dict)?.[1] ?? -1);
  if (length < 0) throw new Error(`печатный файл: у потока ${n} нет длины`);
  return { dict, stream: pdf.subarray(mark + 7, mark + 7 + length) };
}

/** Содержимое потока без сжатия. */
export const inflated = (o: PdfObj): Buffer => (o.stream ? (/\/FlateDecode/.test(o.dict) ? inflateSync(o.stream) : o.stream) : Buffer.alloc(0));

/** Значение ключа верхнего уровня словаря текстом: «/Font 5 0 R» → «5 0 R», «<< … >>» — целиком. */
export function dictValue(dict: string, key: string): string | null {
  return dictEntries(dict).get(key) ?? null;
}

/** Ключи и значения словаря верхнего уровня. Имена — без косой черты. */
export function dictEntries(dict: string): Map<string, string> {
  const s = dict.trim();
  const out = new Map<string, string>();
  if (!s.startsWith("<<")) return out;
  let i = 2;
  const skip = () => {
    while (i < s.length && /\s/.test(s[i]!)) i++;
  };
  const value = (): string => {
    const from = i;
    if (s.startsWith("<<", i) || s[i] === "[") {
      let depth = 0;
      do {
        if (s.startsWith("<<", i)) (depth++, (i += 2));
        else if (s.startsWith(">>", i)) (depth--, (i += 2));
        else if (s[i] === "[") (depth++, i++);
        else if (s[i] === "]") (depth--, i++);
        else if (s[i] === "(") literal();
        else i++;
      } while (depth > 0 && i < s.length);
    } else if (s[i] === "(") literal();
    else if (s[i] === "<") i = s.indexOf(">", i) + 1;
    else {
      const m = /^(\d+ \d+ R|\/?[^\s/<>[\]()]+)/.exec(s.slice(i, i + 200));
      i += m ? m[0].length : 1;
    }
    return s.slice(from, i);
  };
  const literal = () => {
    let depth = 0;
    do {
      if (s[i] === "\\") i++;
      else if (s[i] === "(") depth++;
      else if (s[i] === ")") depth--;
      i++;
    } while (depth > 0 && i < s.length);
  };
  for (;;) {
    skip();
    if (i >= s.length || s.startsWith(">>", i)) return out;
    const name = /^\/([^\s/<>[\]()]+)/.exec(s.slice(i, i + 200));
    if (!name) throw new Error("печатный файл: непонятный словарь PDF");
    i += name[0].length;
    skip();
    out.set(name[1]!, value());
  }
}

export const refOf = (v: string | null | undefined): number | null => {
  const m = /^(\d+) \d+ R$/.exec(v?.trim() ?? "");
  return m ? Number(m[1]) : null;
};
/** Словарь по ссылке или прямо в значении. */
export const resolved = (src: PdfObjects, v: string | null | undefined): string => {
  const ref = refOf(v);
  return ref ? (src.get(ref)?.dict ?? "<<>>") : (v ?? "<<>>");
};

/** Страницы по порядку дерева. */
export function pageList(src: PdfObjects): string[] {
  const root = [...src.values()].find((o) => /\/Type \/Catalog\b/.test(o.dict));
  const walk = (ref: number | null, depth: number): string[] => {
    const dict = ref ? src.get(ref)?.dict : undefined;
    if (!dict || depth > 20) return [];
    if (dictValue(dict, "Type") === "/Page") return [dict];
    return [...(dictValue(dict, "Kids") ?? "").matchAll(/(\d+) \d+ R/g)].flatMap((m) => walk(Number(m[1]), depth + 1));
  };
  return root ? walk(refOf(dictValue(root.dict, "Pages")), 0) : [];
}

const streamDict = (entries: string, stream: Buffer): string => `<<\n${entries}\n/Length ${stream.length}\n>>`;

/** Новый PDF: объекты копируются из прежних файлов по ссылкам, нумерация своя. */
export class PdfWriter {
  private readonly objects: PdfObj[] = [];
  private readonly copied = new Map<PdfObjects, Map<number, number>>();
  private readonly pages: number[] = [];
  private readonly tree = this.reserve();

  private reserve(): number {
    this.objects.push({ dict: "null" });
    return this.objects.length;
  }
  add(dict: string, stream?: Buffer): number {
    this.objects.push({ dict, stream });
    return this.objects.length;
  }
  /** Поток со сжатием; entries — ключи словаря без Length. */
  addStream(entries: string, body: Buffer | string): number {
    const packed = deflateSync(typeof body === "string" ? Buffer.from(body, "latin1") : body);
    return this.add(streamDict(`${entries}\n/Filter /FlateDecode`.trim(), packed), packed);
  }
  /** Поток как есть (JPEG). */
  addRaw(entries: string, stream: Buffer): number {
    return this.add(streamDict(entries, stream), stream);
  }
  /** Объект другого файла со всем, на что он ссылается; второй раз — тот же номер. */
  copy(src: PdfObjects, ref: number): number {
    let done = this.copied.get(src);
    if (!done) this.copied.set(src, (done = new Map()));
    const was = done.get(ref);
    if (was) return was;
    const n = this.reserve();
    done.set(ref, n);
    const o = src.get(ref);
    if (o) this.objects[n - 1] = { dict: this.copyValue(src, o.dict), stream: o.stream };
    return n;
  }
  copyValue(src: PdfObjects, value: string): string {
    return value.replace(/\b(\d+) \d+ R\b/g, (_, ref: string) => `${this.copy(src, Number(ref))} 0 R`);
  }
  addPage(entries: string): void {
    this.pages.push(this.add(`<<\n/Type /Page\n/Parent ${this.tree} 0 R\n${entries}\n>>`));
  }
  /** title — номер файла или заказа: имени семьи и ссылок в свойствах PDF нет. */
  finish(title: string): Buffer {
    this.objects[this.tree - 1] = { dict: `<<\n/Type /Pages\n/Count ${this.pages.length}\n/Kids [${this.pages.map((p) => `${p} 0 R`).join(" ")}]\n>>` };
    const root = this.add(`<<\n/Type /Catalog\n/Pages ${this.tree} 0 R\n>>`);
    const info = this.add(`<<\n/Title (${title.replace(/[^A-Za-z0-9 ._-]/g, "")})\n/Trapped /False\n>>`);
    const parts: Buffer[] = [Buffer.from("%PDF-1.4\n%\xff\xff\xff\xff\n", "latin1")];
    let at = parts[0]!.length;
    const push = (b: Buffer) => (parts.push(b), (at += b.length));
    const offsets = this.objects.map((o, i) => {
      const from = at;
      push(Buffer.from(`${i + 1} 0 obj\n${o.dict}\n`, "latin1"));
      if (o.stream) (push(Buffer.from("stream\n")), push(o.stream), push(Buffer.from("\nendstream\n")));
      push(Buffer.from("endobj\n"));
      return from;
    });
    const xref = at;
    const rows = offsets.map((n) => `${String(n).padStart(10, "0")} 00000 n \n`).join("");
    push(Buffer.from(`xref\n0 ${offsets.length + 1}\n0000000000 65535 f \n${rows}trailer\n<<\n/Size ${offsets.length + 1}\n/Root ${root} 0 R\n/Info ${info} 0 R\n>>\nstartxref\n${xref}\n%%EOF\n`, "latin1"));
    return Buffer.concat(parts);
  }
}

/** Число для PDF: не больше четырёх знаков, без «-0» и экспоненты. */
export const num = (n: number): string => String(Number(n.toFixed(4)) || 0);
