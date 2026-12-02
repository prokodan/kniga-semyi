import "server-only";
// #577: документы content/legal/<slug>.ru.md (версия и дата — в front matter). Читаются с диска на сервере;
// в бандл Vercel их кладёт outputFileTracingIncludes в next.config.ts.
import { readFileSync } from "node:fs";
import path from "node:path";
import { parseMarkdown, splitFrontMatter, type Block, type LegalMeta } from "./markdown";

export const LEGAL_SLUGS = ["privacy", "consent"] as const;
export type LegalSlug = (typeof LEGAL_SLUGS)[number];

export function isLegalSlug(v: string): v is LegalSlug {
  return (LEGAL_SLUGS as readonly string[]).includes(v);
}

export interface LegalDoc {
  slug: LegalSlug;
  meta: LegalMeta;
  blocks: Block[];
}

const cache = new Map<LegalSlug, LegalDoc>();

export function legalDoc(slug: LegalSlug): LegalDoc {
  const hit = cache.get(slug);
  if (hit) return hit;
  const src = readFileSync(path.join(process.cwd(), "content", "legal", `${slug}.ru.md`), "utf8");
  const { meta, body } = splitFrontMatter(src);
  const doc = { slug, meta, blocks: parseMarkdown(body) };
  cache.set(slug, doc);
  return doc;
}

/** Версии документов для строки согласия: политика и текст согласия. */
export function legalVersions(): { policy_version: string; consent_version: string } {
  return { policy_version: legalDoc("privacy").meta.version, consent_version: legalDoc("consent").meta.version };
}
