// #577: документы content/legal/*.md — маленький разбор markdown без зависимостей (рендер на сервере, React-элементами,
// без dangerouslySetInnerHTML). Понимает то, что пишем в документах: front matter (title / version / date),
// заголовки #, ##, ###, абзацы, списки «- » и «1. », **жирный**, [ссылка](/путь). Остальное — обычный текст.

export interface LegalMeta {
  title: string;
  version: string;
  date: string;
}

export type Inline = { t: "text"; v: string } | { t: "b"; v: string } | { t: "a"; v: string; href: string };

export type Block =
  | { t: "h"; level: 1 | 2 | 3; v: Inline[] }
  | { t: "p"; v: Inline[] }
  | { t: "ul"; items: Inline[][] }
  | { t: "ol"; items: Inline[][] };

/** Front matter `---\nkey: value\n---` → мета и тело. Нет версии или даты — ошибка: документ без них показывать нельзя. */
export function splitFrontMatter(src: string): { meta: LegalMeta; body: string } {
  const m = /^---\r?\n([\s\S]*?)\r?\n---\r?\n?/.exec(src);
  if (!m) throw new Error("legal: нет front matter (title, version, date)");
  const kv = Object.fromEntries(
    m[1]!
      .split(/\r?\n/)
      .map((l) => /^([a-z]+):\s*(.*)$/.exec(l.trim()))
      .filter((x): x is RegExpExecArray => Boolean(x))
      .map((x) => [x[1]!, x[2]!.trim()]),
  );
  if (!kv.version || !kv.date || !kv.title) throw new Error("legal: в front matter нужны title, version и date");
  return { meta: { title: kv.title, version: kv.version, date: kv.date }, body: src.slice(m[0].length) };
}

/** Ссылки — только на свои страницы (/…) и https / mailto; остальное остаётся текстом. */
function safeHref(href: string): string | null {
  return /^(\/[^/]|https:\/\/|mailto:)/.test(href) ? href : null;
}

export function parseInline(s: string): Inline[] {
  const out: Inline[] = [];
  const re = /\*\*([^*]+)\*\*|\[([^\]]+)\]\(([^)\s]+)\)/g;
  let last = 0;
  for (const m of s.matchAll(re)) {
    if (m.index! > last) out.push({ t: "text", v: s.slice(last, m.index) });
    if (m[1] !== undefined) out.push({ t: "b", v: m[1] });
    else {
      const href = safeHref(m[3]!);
      out.push(href ? { t: "a", v: m[2]!, href } : { t: "text", v: m[2]! });
    }
    last = m.index! + m[0].length;
  }
  if (last < s.length) out.push({ t: "text", v: s.slice(last) });
  return out;
}

export function parseMarkdown(body: string): Block[] {
  const blocks: Block[] = [];
  let para: string[] = [];
  let list: { t: "ul" | "ol"; items: Inline[][] } | null = null;
  const flush = () => {
    if (para.length) blocks.push({ t: "p", v: parseInline(para.join(" ")) });
    para = [];
    if (list) blocks.push(list);
    list = null;
  };
  for (const raw of body.split(/\r?\n/)) {
    const line = raw.trim();
    if (!line) {
      flush();
      continue;
    }
    const h = /^(#{1,3})\s+(.*)$/.exec(line);
    if (h) {
      flush();
      blocks.push({ t: "h", level: h[1]!.length as 1 | 2 | 3, v: parseInline(h[2]!) });
      continue;
    }
    const li = /^(-|\d+\.)\s+(.*)$/.exec(line);
    if (li) {
      const t = li[1] === "-" ? "ul" : "ol";
      if (para.length || (list && list.t !== t)) flush();
      list ??= { t, items: [] };
      list.items.push(parseInline(li[2]!));
      continue;
    }
    if (list) flush();
    para.push(line);
  }
  flush();
  return blocks;
}
