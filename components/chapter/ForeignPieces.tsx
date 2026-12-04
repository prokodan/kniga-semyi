// #684, #685 (флаг multi_topic): куски, перенесённые между главами, на странице семьи.
//   ForeignLinks — у главы, показанной главой: «Из рассказа «…» (глава «…»)» со ссылкой на исходный рассказ;
//   OrphanPieces — у раздела, показанного рассказами: кусок, унесённый из другой главы, виден здесь текстом,
//   пока глава этого раздела не показана главой (иначе его не было бы ни в одной главе).
// Серверные компоненты без JS. Данные — lib/book/pieces.ts.
import Link from "next/link";
import { cardCls } from "@/components/ui/Card";
import { foreignCaption, type ForeignPiece } from "@/lib/book/pieces";

const href = (token: string, id: string) => `/chapter/${id}?token=${token}`;

/** alone (#735): глава собрана из одних кусков — своих рассказов у раздела нет, подпись другая. */
export function ForeignLinks({ token, pieces, alone = false }: { token: string; pieces: readonly ForeignPiece[]; alone?: boolean }) {
  if (!pieces.length) return null;
  return (
    <>
      <p className="mt-1 text-sm text-muted">
        {alone
          ? "Глава собрана из того, что прозвучало в других рассказах, — каждый можно открыть, послушать и поправить имена и даты:"
          : "В главу вошли и слова из других рассказов — полный рассказ и его голос остались на месте:"}
      </p>
      <ul className="flex flex-col gap-2">
        {pieces.map((p) => (
          <li key={p.storyId} data-testid="foreign-piece-link">
            <Link href={href(token, p.storyId)} className={`press flex min-h-12 items-center justify-between gap-3 active:bg-paper-deep ${cardCls("paper", "none", "px-4 py-3")}`}>
              <span>{foreignCaption(p)}</span>
              <span className="shrink-0 text-sm text-jade">читать →</span>
            </Link>
          </li>
        ))}
      </ul>
    </>
  );
}

export function OrphanPieces({ token, pieces }: { token: string; pieces: readonly ForeignPiece[] }) {
  if (!pieces.length) return null;
  return (
    <ul className="flex flex-col gap-2">
      {pieces.map((p) => (
        <li key={p.storyId} data-testid="orphan-piece" className={cardCls("paper", "none", "flex flex-col gap-3 px-4 py-3")}>
          {p.text
            ? p.text.split(/\n{2,}/).map((para, i) => (
                <p key={i} className="font-serif text-lg leading-relaxed whitespace-pre-line">
                  {para}
                </p>
              ))
            : null}
          <Link href={href(token, p.storyId)} className="flex min-h-12 items-center justify-between gap-3 text-sm text-ink-soft">
            <span>{foreignCaption(p)}</span>
            <span className="shrink-0 text-jade">весь рассказ →</span>
          </Link>
        </li>
      ))}
    </ul>
  );
}
