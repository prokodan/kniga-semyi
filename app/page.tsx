import Link from "next/link";
import { AKNC_START_LINK } from "@/lib/interview/start-choices";

// Главная: вход в «Старт семьи» (I1). Решение Данила 01.12: бренд нейтральный — «우리 이야기» и корейский только
// при входе от АКНЦ (`/?pack=koryo` → дальше `/start?pack=koryo`); общая ссылка — без корейской привязки.
// Тексты — без флага (это тексты); поведение /start не меняется.
export default async function Home({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const q = await searchParams;
  const aknc = [q.pack].flat().includes("koryo");
  return (
    <main className="mx-auto flex max-w-xl flex-col gap-6 px-6 py-16">
      <h1 className="font-serif text-4xl leading-tight">
        Книга семьи
        {aknc && (
          <span className="block text-2xl text-ink-soft" lang="ko">
            우리 이야기
          </span>
        )}
      </h1>
      <p className="text-elder text-ink-soft">
        {aknc
          ? "Запишите голос бабушки или дедушки — мы превратим рассказы в главы на русском и корейском и соберём книгу для внуков."
          : "Запишите голос бабушки или дедушки — мы превратим рассказы в главы и соберём книгу для внуков на языках вашей семьи."}
      </p>
      <Link
        href={aknc ? AKNC_START_LINK : "/start"}
        className="button flex min-h-12 items-center justify-center rounded-button bg-seal px-6 py-4 text-elder font-semibold text-paper active:bg-seal-dark"
      >
        Создать книгу семьи
      </Link>
      <p className="text-sm text-muted">Без регистрации: в конце вы получите ссылку для всей семьи.</p>
    </main>
  );
}
