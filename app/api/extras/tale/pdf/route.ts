import { z } from "zod";
import { errorResponse, ok, requireFamily } from "@/app/api/_family/http";
import { renderTale } from "@/lib/book/pdf/tale-render";
import { BOOK_LANGS } from "@/lib/ai/types";
import { TALE_KINDS, TaleError, taleForPdf } from "@/lib/tale";
import type { BookLang } from "@/lib/types";
import { apiT } from "@/app/api/_lib/t";
import { taleMessage } from "../_lib/message";

export const dynamic = "force-dynamic";
export const maxDuration = 60;

const Query = z.object({
  token: z.string().min(1).max(200),
  lang: z.enum(BOOK_LANGS).default("ru"), // Л9b (#1431): сказка у книги без русского; #1931: языки — из реестра, не списком
  kind: z.enum(TALE_KINDS).default("little"),
  size: z.enum(["A5", "A4"]).default("A5"),
  download: z.enum(["0", "1"]).default("0"),
});

const STATUS: Record<TaleError["code"], number> = {
  not_enough: 409,
  busy: 409,
  not_ready: 409,
  bad_page: 400,
  unavailable: 503,
  bad_lang: 404,
  off: 404,
  locked: 403,
  no_rewrites: 409,
  no_redraw: 409,
};
const FILE: Record<BookLang, string> = { ru: "skazka", ko: "donghwa", kk: "ertegi", en: "fairy-tale", uk: "kazka", tr: "masal" };

// GET /api/extras/tale/pdf?token=…&kind=little|tale2&lang=<язык книги>&size=A5|A4[&download=1] — PDF сказки на языке книги
// (флаги little_story / tales_v2): обложка — иллюстрация на всю страницу + название сказочным шрифтом и посвящение внукам,
// страницы — портретная картинка на всю страницу, текст внизу на бумажной плашке; у «Сказки 2.0» в конце — мораль.
// Картинки общие для всех языков; текста на языке нет — переводится сейчас (роутер, кэш). Шрифты — по продукту: little —
// Pangolin + Gaegu, tale2 — Kurale + Gowun Batang. Флаг продукта выключен — 404 (у сказки 1.0 PDF нет).
export async function GET(req: Request) {
  try {
    const url = new URL(req.url);
    const q = Query.parse({ token: req.headers.get("x-family-token") ?? undefined, ...Object.fromEntries(url.searchParams) });
    const view = await requireFamily(q.token, "read");
    const src = await taleForPdf(view.family.id, q.lang, q.kind);
    const set = src.fonts[0];
    if (!set) return ok({ error: "bad_lang", message: (await apiT())("api.tale.noPdf") }, 404);
    const r = await renderTale({ lang: q.lang, set, size: q.size, title: src.title, dedication: src.dedication, pages: src.pages, cover: src.cover, moral: src.moral });
    if (r.missingGlyphs.length || r.missingKorean.length) {
      console.warn(`[tale-pdf] ${view.family.id.slice(0, 8)} ${q.lang}/${set}: нет глифов ${[...r.missingGlyphs, ...r.missingKorean].join("")}`);
    }
    return new Response(new Uint8Array(r.pdf), {
      headers: {
        "content-type": "application/pdf",
        "content-disposition": `${q.download === "1" ? "attachment" : "inline"}; filename="${FILE[q.lang]}-${q.size.toLowerCase()}.pdf"`,
        "cache-control": "no-store",
        "x-robots-tag": "noindex",
      },
    });
  } catch (e) {
    if (e instanceof TaleError) return ok({ error: e.code, message: await taleMessage(e) }, STATUS[e.code]);
    return errorResponse(e);
  }
}
