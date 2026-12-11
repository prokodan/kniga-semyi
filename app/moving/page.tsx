// А6-1: тёплый экран «Книга переезжает» — запись семьи закрыта на время копии в другой регион (5–15 минут). Сюда уводит
// toFamilyRegion со страниц записи, оплаты, допов и согласия; путь назад — во фрагменте адреса (#/record/…): на сервер
// и в журналы он не уходит. Через минуту страница сама пробует вернуться.
import type { Metadata } from "next";
import { Card } from "@/components/ui";
import { MovingReturn } from "./MovingReturn";

export const metadata: Metadata = { title: "Книга переезжает · Книга семьи", robots: { index: false, follow: false } };

export default function MovingPage() {
  return (
    <main className="mx-auto flex min-h-dvh max-w-xl flex-col justify-center gap-6 px-5 py-12" data-testid="moving-page">
      <p className="text-sm tracking-widest text-muted uppercase">Книга семьи</p>
      <Card pad="lg" className="flex flex-col gap-4">
        <h1 className="font-serif text-3xl leading-tight">Книга переезжает</h1>
        <div className="flex flex-col gap-2 text-elder text-ink-soft">
          <p>Мы переносим книгу вашей семьи в новое хранилище. Это займёт 5–15 минут.</p>
          <p>Читать книгу можно и сейчас, а запись откроется сама — ничего не потеряется.</p>
        </div>
      </Card>
      <MovingReturn />
    </main>
  );
}
