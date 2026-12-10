import type { Metadata } from "next";
import { pageMeta } from "@/components/site/seo";
import { cardCls } from "@/components/ui";

// S2е (флаг landing_v3): реквизиты оператора и почта поддержки — требование эквайера. Пока это плейсхолдеры:
// реквизиты (Р1) и ящик на домене — у Данила (SPEC §5.1, п. 4 и 6). Подставить — в этом файле, одним PR.
export const metadata: Metadata = pageMeta({
  title: "Контакты",
  description: "Как связаться с «Книгой семьи» и реквизиты оператора.",
  path: "/contacts",
});

export default function ContactsPage() {
  return (
    <>
      <header className="flex flex-col gap-3">
        <h1 className="font-serif text-4xl leading-tight">Контакты</h1>
        <p className="text-elder text-ink-soft">Мы отвечаем на письма по будням. Если что-то не получилось с записью или книгой — напишите, поможем.</p>
      </header>
      <section className={cardCls("paper", "lg", "flex flex-col gap-2")} aria-label="Поддержка">
        <h2 className="font-serif text-2xl">Поддержка</h2>
        <p className="text-ink-soft" data-placeholder="support-email">
          [Почта поддержки — появится после подключения домена]
        </p>
      </section>
      <section className={cardCls("paper", "lg", "flex flex-col gap-2")} aria-label="Реквизиты оператора">
        <h2 className="font-serif text-2xl">Оператор сервиса</h2>
        <p className="text-ink-soft" data-placeholder="operator">
          [ОПЕРАТОР: название, БИН/ИИН, адрес, почта — ждут реквизитов]
        </p>
      </section>
    </>
  );
}
