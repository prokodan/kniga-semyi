import { NextResponse } from "next/server";
import { appEnv } from "@/lib/hosting";
import { PROMO_COOKIE, promoFromInput } from "@/lib/payments/promo/server";

export const dynamic = "force-dynamic";

// GET /checkout/promo/<код> — Л1f (флаг promo_v1): ссылка «Скопировать ссылку» из /admin/promo и из письма с кодом. Запоминает
// код в cookie браузера (30 дней, только формат — годность проверяет сервер на странице оплаты) и ведёт на главную: книгу
// создают или открывают как обычно, а на оплате код уже подставлен. Флаг выключен — cookie просто не читается.
export async function GET(req: Request, { params }: { params: Promise<{ code: string }> }) {
  const { code } = await params; // #1913: Next уже раскодировал адрес; второй раз — «код%» роняет страницу
  const value = promoFromInput(code);
  const res = NextResponse.redirect(new URL("/", req.url), 303);
  if (value) res.cookies.set(PROMO_COOKIE, value, { httpOnly: true, sameSite: "lax", secure: appEnv() !== "development", path: "/", maxAge: 30 * 86_400 });
  res.headers.set("cache-control", "no-store");
  res.headers.set("referrer-policy", "no-referrer");
  return res;
}
