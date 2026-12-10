import "server-only";
// S2е: юридические страницы сайта (оферта, возврат). Документы — content/legal/<slug>.ru.md, тот же разбор markdown и тот же
// рендер, что у политики и согласия (lib/consent/markdown, LegalText). Пока тексты — черновики-заглушки без юридических
// утверждений: страница помечена «ждёт юриста» и закрыта от индексации.
import { readFileSync } from "node:fs";
import path from "node:path";
import { LegalText } from "@/components/legal/LegalText";
import { parseMarkdown, splitFrontMatter } from "@/lib/consent/markdown";

export function SiteLegalPage({ slug }: { slug: "offer" | "refund" }) {
  const src = readFileSync(path.join(process.cwd(), "content", "legal", `${slug}.ru.md`), "utf8");
  const { meta, body } = splitFrontMatter(src);
  return (
    <>
      <p role="note" className="rounded-card border border-seal/50 bg-paper-deep p-4 text-ink-soft" data-testid="legal-draft">
        Черновик, ждёт юриста. Документ ещё не действует.
      </p>
      <article data-legal={slug} className="flex flex-col gap-6">
        <LegalText blocks={parseMarkdown(body)} />
        <p className="border-t border-line pt-4 text-ink-soft">
          Версия: {meta.version}, {meta.date}
        </p>
      </article>
    </>
  );
}
