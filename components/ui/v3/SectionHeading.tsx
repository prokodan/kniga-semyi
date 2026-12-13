// Д1a (#1196, флаг design_v3): заголовок раздела v3 — надзаголовок, заголовок Cormorant (H1 42→88 px, H2 36→60 px) и вводный
// абзац 18 px. Курсивный акцент внутри заголовка — <Accent> (Cormorant italic 500; на тёмном — copper-pale).
import type { ReactNode } from "react";
import { Eyebrow } from "./Eyebrow";
import type { Tone } from "./tone";

const TITLE: Readonly<Record<"h1" | "h2", string>> = {
  h1: "font-display text-display-1 font-bold",
  h2: "font-display text-display-2 font-bold",
};
const TEXT: Readonly<Record<Tone, string>> = { light: "text-walnut", dark: "text-paper" };
const LEAD: Readonly<Record<Tone, string>> = { light: "text-ink-soft", dark: "text-on-dark" };
const ACCENT: Readonly<Record<Tone, string>> = { light: "text-seal-dark", dark: "text-copper-pale" };

export function headingCls(level: "h1" | "h2" = "h2", tone: Tone = "light"): string {
  return `${TITLE[level]} ${TEXT[tone]}`;
}

export function Accent({ tone = "light", children }: { tone?: Tone; children: ReactNode }) {
  return <em className={`font-medium italic ${ACCENT[tone]}`}>{children}</em>;
}

interface Props {
  title: ReactNode;
  eyebrow?: ReactNode;
  lead?: ReactNode;
  /** h1 — первый экран страницы, h2 — остальные разделы */
  level?: "h1" | "h2";
  tone?: Tone;
  id?: string;
  className?: string;
}

export function SectionHeading({ title, eyebrow, lead, level = "h2", tone = "light", id, className = "" }: Props) {
  const Tag = level;
  return (
    <div className={`flex max-w-3xl flex-col gap-4 ${className}`}>
      {eyebrow && <Eyebrow tone={tone}>{eyebrow}</Eyebrow>}
      <Tag id={id} className={headingCls(level, tone)}>
        {title}
      </Tag>
      {lead && <p className={`text-lead ${LEAD[tone]}`}>{lead}</p>}
    </div>
  );
}
