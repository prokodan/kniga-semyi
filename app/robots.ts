import type { MetadataRoute } from "next";
import { siteOn } from "@/components/site/gate";
import { absoluteUrl } from "@/components/site/seo";
import { TOKEN_ROUTES } from "@/lib/security-headers";

// S2е: robots.txt. Закрыто всё, что в TOKEN_ROUTES (ссылки с токеном; тем же списком идёт заголовок X-Robots-Tag), плюс
// /account и /login (SPEC §5.2). Карта сайта — только при флаге landing_v3: без него сайт — один первый экран, как раньше.
// Флаг — окружением, поэтому не на этапе сборки
export const dynamic = "force-dynamic";

const SERVICE = ["/account", "/login"];

export default function robots(): MetadataRoute.Robots {
  // «/f/:path*» → «/f/»: закрываем папку, а не всё, что начинается на «/f» (иначе закрылась бы, например, «/faq»)
  const disallow = [...TOKEN_ROUTES.map((r) => r.replace(/:path\*$/, "")), ...SERVICE];
  return {
    rules: [{ userAgent: "*", allow: "/", disallow }],
    ...(siteOn() ? { sitemap: absoluteUrl("/sitemap.xml") } : {}),
  };
}
