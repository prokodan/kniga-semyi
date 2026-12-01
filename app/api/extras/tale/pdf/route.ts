import { z } from "zod";
import { errorResponse, ok, requireFamily } from "@/app/api/_family/http";
import { renderTale } from "@/lib/book/pdf/tale-render";
import { TaleError, taleForPdf } from "@/lib/tale";

export const dynamic = "force-dynamic";
export const maxDuration = 60;

const Query = z.object({
  token: z.string().min(1).max(200),
  lang: z.enum(["ru", "ko", "kk"]).default("ru"),
  fonts: z.enum(["little", "tale2"]).optional(),
  size: z.enum(["A5", "A4"]).default("A5"),
  download: z.enum(["0", "1"]).default("0"),
});

const STATUS: Record<TaleError["code"], number> = { not_enough: 409, busy: 409, not_ready: 409, bad_page: 400, unavailable: 503, bad_lang: 404 };
const FILE: Record<string, string> = { ru: "skazka", ko: "donghwa", kk: "ertegi" };

// GET /api/extras/tale/pdf?token=…&lang=ru|ko|kk&fonts=little|tale2&size=A5|A4[&download=1] — #466 (флаги little_story /
// tales_v2): PDF сказки на языке книги — обложка с посвящением внукам, развороты «картинка — текст». Картинки общие для
// всех языков; текста на языке нет — переводится сейчас (роутер, кэш). Шрифты: little — Pangolin + Gaegu, tale2 — Kurale +
// Gowun Batang; по умолчанию — первый доступный семье. Флаги выключены — 404 (у сказки 1.0 PDF нет).
export async function GET(req: Request) {
  try {
    const url = new URL(req.url);
    const q = Query.parse({ token: req.headers.get("x-family-token") ?? undefined, ...Object.fromEntries(url.searchParams) });
    const view = await requireFamily(q.token);
    const src = await taleForPdf(view.family.id, q.lang);
    const set = q.fonts && src.fonts.includes(q.fonts) ? q.fonts : src.fonts[0];
    if (!set) return ok({ error: "bad_lang", message: "PDF сказки пока недоступен" }, 404);
    const r = await renderTale({ lang: q.lang, set, size: q.size, title: src.title, dedication: src.dedication, pages: src.pages });
    if (r.missingGlyphs.length || r.missingKorean.length) {
      console.warn(`[tale-pdf] ${view.family.id} ${q.lang}/${set}: нет глифов ${[...r.missingGlyphs, ...r.missingKorean].join("")}`);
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
    if (e instanceof TaleError) return ok({ error: e.code, message: e.message }, STATUS[e.code]);
    return errorResponse(e);
  }
}
