import type { NextConfig } from "next";
import { ADMIN_MOVED } from "./app/admin/_lib/nav";
import { canonicalHostRedirects } from "./lib/hosting";
import { PROMO_BROKEN_LINK } from "./lib/payments/promo/broken-link";
import { securityHeaders } from "./lib/security-headers";

/** А4-4: бинарник ffmpeg-static (необязательная зависимость: не скачался — копии для iPhone не делаются, остальное работает). */
const FFMPEG = "./node_modules/ffmpeg-static/ffmpeg";

const nextConfig: NextConfig = {
  // А2а (ADR 0001 §2.5): один и тот же код — на Vercel и в контейнере. Контейнер собирается из .next/standalone (Dockerfile).
  // На Vercel (там задана VERCEL) вывод не меняем: сборку и упаковку функций ведёт сам Vercel.
  ...(process.env.VERCEL ? {} : { output: "standalone" as const }),
  // Ц3: логотип центра до 1 МБ уходит серверным действием, а вместе с полями формы запрос чуть больше прежнего предела в 1 МБ.
  experimental: { serverActions: { bodySizeLimit: "2mb" } },
  // П3 № 6: в браузер — словарь одного языка (≈ 80 КБ gzip), а не всех шести (≈ 440). Сервер берёт lib/i18n/dicts.ts, браузерная
  // сборка вместо него — dicts.browser.ts. Сторож после сборки: scripts/one-language.mjs (npm run build).
  turbopack: { resolveAlias: { "@/lib/i18n/dicts": { browser: "./lib/i18n/dicts.browser.ts" } } },
  headers: securityHeaders,
  // Л1: страницы с *.vercel.app → домен (APP_ORIGIN), только Production и только если APP_ORIGIN задан; /api/* не трогаем.
  // Читается при сборке — смена APP_ORIGIN вступает в силу после Redeploy (docs/LAUNCH.md).
  // 3А: старые адреса админки — на новые; временный редирект, чтобы откат не держали кэши браузеров.
  // #2149: ссылка с промокодом, у которой оборвана кодировка, — на главную, а не ошибка сервера.
  redirects: async () => [...canonicalHostRedirects(process.env), PROMO_BROKEN_LINK, ...ADMIN_MOVED.map((m) => ({ ...m, has: m.has && [...m.has], permanent: false }))],
  // Промпты читаются с диска в серверных функциях — включаем их в бандл Vercel.
  outputFileTracingIncludes: {
    // #577: документы content/legal/*.md (политика и согласие) читаются с диска — страницы /legal/* и запись согласия.
    // #447: оценщик связности главы (шаг judge, eval/judge.coherence.md) зовёт и сборщик на сервере — тот же промпт, что в eval.
    // #494: обратный перевод главы (шаг back_translate, eval/back_translate.md и .kk.md) — тоже на сервере.
    "/**": ["./prompts/**/*.md", "./fixtures/**/*", "./eval/judge.coherence.md", "./eval/back_translate.md", "./eval/back_translate.kk.md", "./eval/back_translate.confirm.md", "./content/legal/*.md"],
    // Шрифты книги (I5) читаются с диска при сборке PDF — кладём их в функцию.
    "/api/books/**": ["./public/fonts/**/*"],
    // #466: шрифты сказок (public/fonts/tale) и NotoSerifKR.syllables.txt — PDF сказки
    "/api/extras/tale/pdf": ["./public/fonts/**/*"],
    // Ц7: счёт центра в PDF — шрифты книги
    "/api/center/invoices/**": ["./public/fonts/**/*"],
    // Ц6: карточка «Передать семье» (A6) — те же шрифты книги
    "/api/center/handover/**": ["./public/fonts/**/*"],
    // А4-4 (#1043): ffmpeg (пакет ffmpeg-static, ≈ 76 МБ) — копия зашифрованной записи для iPhone < 17 в функции: задание
    // audio.compat (тик); без очереди и для старых записей — /api/ops/audio-compat (её зовёт загрузка записи и workflow).
    // Только в этих двух функциях (≈ +76 МБ к каждой; предел функции Vercel — 250 МБ); путь в функции —
    // node_modules/ffmpeg-static/ffmpeg (lib/media/ffmpeg.ts).
    // Ключ сверяется как подстрока маршрута — у этих двух других маршрутов с таким началом нет.
    "/api/cron/tick": [FFMPEG],
    "/api/ops/audio-compat": [FFMPEG],
  },
};

export default nextConfig;
