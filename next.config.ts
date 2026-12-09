import type { NextConfig } from "next";
import { securityHeaders } from "./lib/security-headers";

const nextConfig: NextConfig = {
  headers: securityHeaders,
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
  },
};

export default nextConfig;
