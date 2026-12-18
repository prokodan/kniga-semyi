// А6-1: тёплый экран «Книга переезжает» — запись семьи закрыта на время копии в другой регион (5–15 минут). Сюда уводит
// toFamilyRegion со страниц записи, оплаты, допов и согласия; путь назад — во фрагменте адреса (#/record/…): на сервер
// и в журналы он не уходит. Через минуту страница сама пробует вернуться.
import type { Metadata } from "next";
import { Card } from "@/components/ui";
import { getT } from "@/lib/i18n/server";
import { MovingReturn } from "./MovingReturn";

export async function generateMetadata(): Promise<Metadata> {
  const { t } = await getT();
  return { title: t("acc.moving.meta"), robots: { index: false, follow: false } };
}

export default async function MovingPage() {
  const { t } = await getT();
  return (
    <main className="mx-auto flex min-h-dvh max-w-xl flex-col justify-center gap-6 px-5 py-12" data-testid="moving-page">
      <p className="text-sm tracking-widest text-muted uppercase">{t("acc.eyebrow")}</p>
      <Card pad="lg" className="flex flex-col gap-4">
        <h1 className="font-serif text-3xl leading-tight">{t("acc.moving.title")}</h1>
        <div className="flex flex-col gap-2 text-elder text-ink-soft">
          <p>{t("acc.moving.p1")}</p>
          <p>{t("acc.moving.p2")}</p>
        </div>
      </Card>
      <MovingReturn />
    </main>
  );
}
