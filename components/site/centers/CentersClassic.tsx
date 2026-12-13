// S2е (флаг landing_v3): страница для центров без design_v3 — разметка прежняя, перенесена из app/(site)/centers/page.tsx.
// Без цен центров (они — по договору, org_prices) и без названий центров.
import Link from "next/link";
import { buttonCls, cardCls } from "@/components/ui";

const BLOCKS = [
  {
    title: "Киоск",
    text: "Планшет в вашем центре: посетитель садится, рассказывает историю своей семьи, и она сразу превращается в главу. Подходит для дней открытых дверей и встреч с ветеранами.",
  },
  {
    title: "Кабинет центра",
    text: "Видно, сколько семей и историй записано, кто ждёт книгу, куда отправить ссылку. Инструкции по запуску киоска — в самом кабинете.",
  },
  {
    title: "Архив",
    text: "Истории, которые семьи разрешили сохранить для общины, собираются в архив центра — только с их отдельного согласия.",
  },
] as const;

export function CentersClassic() {
  return (
    <>
      <header className="flex flex-col gap-3">
        <h1 className="font-serif text-4xl leading-tight">Центрам и организациям</h1>
        <p className="text-elder text-ink-soft">
          Помогите людям сохранить голоса старших — в вашем центре, общине или музее. Условия и стоимость обсуждаем индивидуально.
        </p>
      </header>
      <ul className="flex flex-col gap-3">
        {BLOCKS.map((b) => (
          <li key={b.title} className={cardCls("paper", "md", "site-rise flex flex-col gap-1")}>
            <h2 className="font-serif text-2xl">{b.title}</h2>
            <p className="text-ink-soft">{b.text}</p>
          </li>
        ))}
      </ul>
      <section className={cardCls("deep", "lg", "flex flex-col gap-3")}>
        <h2 className="font-serif text-2xl">Хотите попробовать?</h2>
        <p className="text-ink-soft">Расскажите о вашем центре — мы свяжемся и покажем, как это работает. Форма заявки появится здесь; пока контакты — на странице «Контакты».</p>
        <Link href="/contacts" className={buttonCls("primary", "lg", "w-full sm:w-fit")}>
          Связаться с нами
        </Link>
      </section>
    </>
  );
}
