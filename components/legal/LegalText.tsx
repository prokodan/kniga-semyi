// #577: документ content/legal/*.md, разобранный на сервере (lib/consent/markdown.ts) — крупным шрифтом.
import Link from "next/link";
import type { Block, Inline } from "@/lib/consent/markdown";
import { inlineTap } from "./PolicyLink";

function Inlines({ parts }: { parts: Inline[] }) {
  return (
    <>
      {parts.map((p, i) =>
        p.t === "b" ? (
          <strong key={i}>{p.v}</strong>
        ) : p.t === "a" ? (
          p.href.startsWith("/") ? (
            <Link key={i} href={p.href} className={`${inlineTap} text-seal underline underline-offset-4`}>
              {p.v}
            </Link>
          ) : (
            <a key={i} href={p.href} className={`${inlineTap} text-seal underline underline-offset-4`}>
              {p.v}
            </a>
          )
        ) : (
          <span key={i}>{p.v}</span>
        ),
      )}
    </>
  );
}

export function LegalText({ blocks }: { blocks: Block[] }) {
  return (
    <div className="flex flex-col gap-4 text-elder text-ink">
      {blocks.map((b, i) => {
        if (b.t === "h" && b.level === 1)
          return (
            <h1 key={i} className="font-serif text-3xl leading-tight">
              <Inlines parts={b.v} />
            </h1>
          );
        if (b.t === "h")
          return (
            <h2 key={i} className="mt-4 font-serif text-2xl leading-snug">
              <Inlines parts={b.v} />
            </h2>
          );
        if (b.t === "p")
          return (
            <p key={i}>
              <Inlines parts={b.v} />
            </p>
          );
        const items = b.items.map((it, j) => (
          <li key={j}>
            <Inlines parts={it} />
          </li>
        ));
        return b.t === "ul" ? (
          <ul key={i} className="flex list-disc flex-col gap-2 pl-6">
            {items}
          </ul>
        ) : (
          <ol key={i} className="flex list-decimal flex-col gap-2 pl-6">
            {items}
          </ol>
        );
      })}
    </div>
  );
}
