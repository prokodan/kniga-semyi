import { kioskLogoPath } from "@/lib/centers/kiosk/brand";
import { photoUrls } from "@/lib/db/photos";
import { kioskError, requireKioskApi } from "../../_lib/http";

export const dynamic = "force-dynamic";

// GET /api/kiosk/show/logo — логотип центра этого планшета. Подписанная ссылка живёт час, а экран открыт весь день: поэтому адрес постоянный,
// а ссылку сервер берёт заново. Без базы (npm run dev, тесты) картинка лежит в памяти целиком — отдаём её байтами.
export async function GET() {
  try {
    const path = await kioskLogoPath(await requireKioskApi("kiosk_show"));
    const url = path ? (await photoUrls([path]))[path] : null;
    if (!url) return new Response(null, { status: 404 });
    const headers = { "cache-control": "private, max-age=300" };
    const inline = /^data:(image\/[a-z+.-]+);base64,(.+)$/i.exec(url);
    if (inline) return new Response(Buffer.from(inline[2]!, "base64"), { headers: { ...headers, "content-type": inline[1]! } });
    return new Response(null, { status: 302, headers: { ...headers, location: url } });
  } catch (e) {
    return kioskError(e);
  }
}
