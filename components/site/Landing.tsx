// S2е (флаг landing_v3): главная. Тексты — тёплые, на «вы»; бренд «Книга семьи»; без корейской привязки в главном
// сообщении (корё-сарам — один из примеров), без имён реальных семей (только демо-книга).
// Только серверные компоненты и CSS: клиентского JS нет, картинок нет — быстрый первый экран на мобильном интернете.
import Link from "next/link";
import { cardCls, buttonCls, MAIN } from "@/components/ui";
import { formatKzt } from "@/lib/payments/plans";
import { Faq, faqJsonLd, type FaqItem } from "./Faq";

export const FAQ: readonly FaqItem[] = [
  {
    q: "Нужно ли регистрироваться?",
    a: "Нет. Вы создаёте книгу, и в конце получаете ссылку для всей семьи. По ссылке можно записывать, читать и слушать.",
  },
  {
    q: "Что, если старшему трудно с телефоном?",
    a: "Записывать можно вместе: вы открываете ссылку на своём телефоне, а старший просто рассказывает, как в обычном разговоре. Вопросы-подсказки помогут начать.",
  },
  {
    q: "Сколько времени это занимает?",
    a: "Историю можно записать за один разговор. Из каждой мы собираем главу, а вся книга вырастает постепенно — в удобные для семьи дни.",
  },
  {
    q: "На каких языках будет книга?",
    a: "Рассказывать можно на своём языке. Книгу мы собираем на тех языках, на которых внукам удобнее читать, — вы выбираете их при создании.",
  },
  {
    q: "Кто увидит записи?",
    a: "Записи открываются только по ссылке вашей семьи. Голос одной главы можно отдельно показать по QR-коду из книги — он открывает только эту главу. Подробности — в политике конфиденциальности.",
  },
  {
    q: "Можно ли получить настоящую книгу?",
    a: "Да, кроме файла PDF книгу можно заказать в печати — в обычном и подарочном исполнении. Цены — на странице «Цены».",
  },
];

const STEPS = [
  { n: "1", title: "Создайте книгу", text: "Назовите, о ком она, и выберите языки. Регистрация не нужна: вы получите ссылку для всей семьи." },
  { n: "2", title: "Запишите голос", text: "Старший рассказывает, как в обычном разговоре, а вопросы помогают не потеряться. Записывать можно с телефона, по одной истории." },
  { n: "3", title: "Получите книгу", text: "Рассказы превращаются в главы, а рядом с каждой — QR-код: наведите камеру, и вы услышите живой голос." },
];

const WHO = [
  "Бабушка и дедушка рассказывают, а внуки живут в другом городе или стране.",
  "В семье говорят на двух языках — например, у корё-сарам или в семьях, где дома звучит родной язык.",
  "Подарок к юбилею, который останется в семье надолго.",
  "Рассказы, которые вы давно собираетесь записать, пока есть возможность услышать их лично.",
];

interface Props {
  /** Ссылка «Послушать пример» (публичная страница голоса демо-книги) — нет ссылки, нет кнопки */
  demoListen: string | null;
  /** Цена «от», ₸ — из каталога; null — блок цен без цифры */
  fromKzt: number | null;
}

export function Landing({ demoListen, fromKzt }: Props) {
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: faqJsonLd(FAQ) }} />
      <section className="flex flex-col gap-5 pt-4">
        <h1 className="font-serif text-4xl leading-tight sm:text-5xl">Книга семьи</h1>
        <p className="font-serif text-2xl leading-snug text-ink">Голос близких — в книге, которую можно читать и слушать.</p>
        <p className="text-elder text-ink-soft">
          Запишите голос бабушки или дедушки — мы превратим рассказы в главы и соберём книгу для внуков на языках вашей семьи.
        </p>
        <Link href="/start" className={buttonCls("primary", "lg", `${MAIN} w-full sm:w-fit`)}>
          Создать книгу семьи
        </Link>
        <p className="text-sm text-muted">Без регистрации: в конце вы получите ссылку для всей семьи.</p>
      </section>

      <section aria-labelledby="how" className="flex flex-col gap-4">
        <h2 id="how" className="font-serif text-3xl">
          Как это работает
        </h2>
        <ol className="flex flex-col gap-3">
          {STEPS.map((s) => (
            <li key={s.n} className={cardCls("paper", "md", "site-rise flex gap-4")}>
              <span aria-hidden="true" className="flex size-12 shrink-0 items-center justify-center rounded-full bg-seal font-serif text-xl text-paper">
                {s.n}
              </span>
              <div>
                <h3 className="font-serif text-xl">{s.title}</h3>
                <p className="text-ink-soft">{s.text}</p>
              </div>
            </li>
          ))}
        </ol>
      </section>

      <section aria-labelledby="voice" className={cardCls("deep", "lg", "site-rise flex flex-col gap-3")}>
        <h2 id="voice" className="font-serif text-3xl">
          Услышьте голос
        </h2>
        <p className="text-ink-soft">
          Рядом с каждой главой в книге — QR-код. Он ведёт на страницу, где можно послушать, как историю рассказывает сам человек. Без входа и без
          приложения: достаточно камеры телефона.
        </p>
        {demoListen ? (
          <>
            <Link href={demoListen} className={buttonCls("secondary", "lg", "w-full sm:w-fit")} data-testid="demo-listen">
              Послушать пример из демо-книги
            </Link>
            <p className="text-sm text-muted">Это демонстрационная книга: рассказ записан для примера.</p>
          </>
        ) : (
          <p className="text-sm text-muted">Пример голоса из демо-книги скоро появится здесь.</p>
        )}
      </section>

      <section aria-labelledby="who" className="flex flex-col gap-4">
        <h2 id="who" className="font-serif text-3xl">
          Кому это подойдёт
        </h2>
        <ul className="flex flex-col gap-2">
          {WHO.map((w) => (
            <li key={w} className="site-rise flex gap-3 text-ink-soft">
              <span aria-hidden="true" className="mt-3 size-2 shrink-0 rounded-full bg-jade" />
              <span>{w}</span>
            </li>
          ))}
        </ul>
      </section>

      <section aria-labelledby="price" className={cardCls("paper", "lg", "site-rise flex flex-col gap-3")}>
        <h2 id="price" className="font-serif text-3xl">
          Сколько это стоит
        </h2>
        <p className="text-ink-soft">
          {fromKzt ? `Цифровая книга — от ${formatKzt(fromKzt)}.` : "Цифровая книга и печатное издание."} Печатную книгу можно заказать отдельно.
          Все цены и состав — на отдельной странице.
        </p>
        <Link href="/pricing" className={buttonCls("secondary", "md", "w-full sm:w-fit")}>
          Смотреть цены
        </Link>
      </section>

      <section aria-labelledby="faq" className="flex flex-col gap-4">
        <h2 id="faq" className="font-serif text-3xl">
          Вопросы и ответы
        </h2>
        <Faq items={FAQ} />
      </section>

      <section className="site-rise flex flex-col gap-4 pb-4">
        <h2 className="font-serif text-3xl">Начните с первой истории</h2>
        <p className="text-ink-soft">Достаточно одного рассказа, чтобы услышать, как это будет звучать в вашей книге.</p>
        <Link href="/start" className={buttonCls("primary", "lg", "w-full sm:w-fit")}>
          Начать книгу
        </Link>
      </section>
    </>
  );
}
