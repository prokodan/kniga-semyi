// Д1a (#1196, флаг design_v3): надзаголовок раздела (§4) — 13 px, разрядка .16em, 600, прописными; на тёмном — copper-light,
// на светлом — seal-dark. Текст пишем обычным регистром — прописными его делает CSS.
import type { ReactNode } from "react";
import type { Tone } from "./tone";

const COLOR: Readonly<Record<Tone, string>> = { light: "text-seal-dark", dark: "text-copper-light" };

export function eyebrowCls(tone: Tone = "light", extra = ""): string {
  return ["text-eyebrow font-semibold uppercase", COLOR[tone], extra].filter(Boolean).join(" ");
}

export function Eyebrow({ tone = "light", className = "", children }: { tone?: Tone; className?: string; children: ReactNode }) {
  return <p className={eyebrowCls(tone, className)}>{children}</p>;
}
