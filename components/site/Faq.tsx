// S2е: вопросы и ответы — одним списком и для людей (раскрывающиеся блоки на <details>, без JS), и для поиска (JSON-LD FAQPage).
import { Disclosure } from "@/components/ui";

export interface FaqItem {
  q: string;
  a: string;
}

export function Faq({ items }: { items: readonly FaqItem[] }) {
  return (
    <div className="flex flex-col divide-y divide-line rounded-card border border-line">
      {items.map((it) => (
        <Disclosure key={it.q} summary={<span className="py-2 font-medium">{it.q}</span>} className="px-4" bodyClassName="pb-4 text-ink-soft">
          <p>{it.a}</p>
        </Disclosure>
      ))}
    </div>
  );
}

/** JSON-LD FAQPage (SPEC §5.2). Строка уже безопасна для вставки в <script>: «<» экранируется. */
export function faqJsonLd(items: readonly FaqItem[]): string {
  const data = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: items.map((it) => ({ "@type": "Question", name: it.q, acceptedAnswer: { "@type": "Answer", text: it.a } })),
  };
  return JSON.stringify(data).replace(/</g, "\\u003c");
}
