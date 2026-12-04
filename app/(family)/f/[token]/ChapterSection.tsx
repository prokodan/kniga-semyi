// #464 (флаг book_assembler): глава-раздел на странице семьи — «Глава 1 · Корни», сплошной текст на языках книги,
// одна ссылка на все голоса главы и рассказы главы внутри (страница рассказа, его голос, правка имён и дат — как были).
// Якорь #chapter-<раздел> — сюда ведёт «Посмотреть главу «Корни»» с экрана записи (#436).
import Link from "next/link";
import type { ChapterText } from "@/lib/book/chapters";
import { chapterVoiceCaption, type NarratorGender } from "@/lib/book/narrator";
import type { ForeignPiece } from "@/lib/book/pieces";
import { ForeignLinks } from "@/components/chapter/ForeignPieces";
import { cardCls } from "@/components/ui/Card";
import { groupListCls, groupRowCls } from "@/components/ui/GroupList";
import { ChapterReader } from "./ChapterReader";

const LANG_NAME = { ko: "корейский (한국어)", kk: "казахский (қазақша)" } as const;
const LANG_TEXT = { ko: "корейский текст", kk: "казахский текст" } as const;

export interface ChapterStoryLink {
  id: string;
  title: string;
  status: string;
}

export function ChapterSection({
  token,
  anchor,
  number,
  title,
  titleKo,
  texts,
  listenHref,
  gender,
  stories,
  later,
  byStories = [],
  foreign = [],
}: {
  token: string;
  anchor: string;
  number: number;
  title: string;
  /** Название раздела по-корейски — только у книги с корейским в подписях */
  titleKo: string | null;
  texts: ChapterText[];
  listenHref: string;
  gender: NarratorGender;
  /** Рассказы, из которых собрана глава, — по порядку главы */
  stories: ChapterStoryLink[];
  /** Рассказы раздела, записанные после сборки, — войдут в главу при пересборке */
  later: ChapterStoryLink[];
  /** #494: языки книги, на которых перевода главы целиком нет (не готов или не прошёл обратный перевод) — там рассказы */
  byStories?: ("ko" | "kk")[];
  /** #684 (флаг multi_topic): чужие куски главы — «Из рассказа «…»» со ссылкой на исходный рассказ; без флага — пусто */
  foreign?: readonly ForeignPiece[];
}) {
  return (
    <section id={anchor} data-testid="section-chapter" className={cardCls("deep", "md", "mt-2 flex scroll-mt-4 flex-col gap-4")}>
      <header className="flex flex-col gap-1">
        <p className="text-sm tracking-widest text-seal uppercase">Глава {number}</p>
        <h3 className="font-serif text-3xl leading-tight">
          {title}
          {titleKo ? (
            <span lang="ko" className="text-xl text-ink-soft">
              {" "}
              · {titleKo}
            </span>
          ) : null}
        </h3>
      </header>

      <ChapterReader anchor={anchor} texts={texts} />
      {byStories.map((l) => (
        <p key={l} className="text-sm text-muted">
          Перевод главы целиком на {LANG_NAME[l]} ещё проверяем — {LANG_TEXT[l]} есть в каждом рассказе главы ниже.
        </p>
      ))}

      <a href={listenHref} className={`button press flex min-h-14 items-center justify-between gap-3 active:bg-paper-deep ${cardCls("paper", "none", "px-4 py-3")}`}>
        <span className="flex flex-col">
          <span className="font-semibold">{chapterVoiceCaption(gender)}</span>
          <span className="text-sm text-ink-soft">Все голоса главы по порядку · рассказов: {stories.length}</span>
        </span>
        <span aria-hidden className="text-seal">
          ▶
        </span>
      </a>

      <div className="flex flex-col gap-2">
        {/* #735 (флаг multi_topic): глава из одних кусков — своих рассказов у раздела нет, остаются ссылки на исходные */}
        {stories.length > 0 || foreign.length === 0 ? (
          <>
            <p className="text-sm text-muted">Рассказы главы — каждый можно открыть, послушать и поправить имена и даты:</p>
            <ul className={groupListCls}>
              {stories.map((s) => (
                <StoryLink key={s.id} token={token} story={s} />
              ))}
            </ul>
          </>
        ) : null}
        <ForeignLinks token={token} pieces={foreign} alone={stories.length === 0} />
        {later.length > 0 && (
          <>
            <p className="mt-1 text-sm text-muted">Записано после сборки главы — войдёт в неё при следующей сборке:</p>
            <ul className={groupListCls}>
              {later.map((s) => (
                <StoryLink key={s.id} token={token} story={s} />
              ))}
            </ul>
          </>
        )}
      </div>
    </section>
  );
}

function StoryLink({ token, story }: { token: string; story: ChapterStoryLink }) {
  return (
    <li>
      <Link
        href={`/chapter/${story.id}?token=${token}`}
        className={`press ${groupRowCls("md", "justify-between active:bg-paper-deep")}`}
      >
        <span>{story.title}</span>
        <span className={`shrink-0 text-sm ${story.status === "ready" ? "text-jade" : story.status === "failed" ? "text-danger" : "text-muted"}`}>
          {story.status === "ready" ? "читать →" : story.status === "failed" ? "нужна помощь" : "готовится…"}
        </span>
      </Link>
    </li>
  );
}
