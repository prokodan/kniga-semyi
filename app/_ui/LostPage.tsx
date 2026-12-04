"use client";
// #824: общий вид своей 404 и страницы ошибки — «Переплёт», по-русски, на «вы». «К книге» — если в пути токен семьи.
import { usePathname } from "next/navigation";
import type { ReactNode } from "react";
import { Button, ButtonLink, Card, MAIN } from "@/components/ui";
import { bookHrefFromPath } from "./book-href";

export function LostPage({ title, children, onRetry }: { title: string; children: ReactNode; onRetry?: () => void }) {
  const book = bookHrefFromPath(usePathname());
  return (
    <main className="mx-auto flex min-h-dvh max-w-xl flex-col justify-center gap-6 px-5 py-12" data-testid="lost-page">
      <p className="text-sm tracking-widest text-muted uppercase">
        Книга семьи · <span lang="ko">우리 이야기</span>
      </p>
      <Card pad="lg" className="flex flex-col gap-4">
        <h1 className="font-serif text-3xl leading-tight">{title}</h1>
        <div className="flex flex-col gap-2 text-elder text-ink-soft">{children}</div>
      </Card>
      <div className="flex flex-col gap-3">
        {onRetry ? (
          <Button variant="primary" size="lg" className={MAIN} onClick={onRetry}>
            Попробовать ещё раз
          </Button>
        ) : null}
        {book ? (
          <ButtonLink href={book} variant={onRetry ? "secondary" : "primary"} size="lg" className={onRetry ? "" : MAIN}>
            К книге
          </ButtonLink>
        ) : null}
        <ButtonLink href="/" variant={book || onRetry ? "quiet" : "primary"} size={book || onRetry ? "md" : "lg"} className={book || onRetry ? "" : MAIN}>
          На главную
        </ButtonLink>
      </div>
    </main>
  );
}
