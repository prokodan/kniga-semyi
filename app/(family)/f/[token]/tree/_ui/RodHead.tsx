// Р5г (флаг rod_v1, docs/v3/ROD.md §6, §7): над древом Рода — какой Род открыт, сколько человек его видят, чего в нём сейчас нет.
import Link from "next/link";
import { buttonCls } from "@/components/ui/Button";
import type { T, TP } from "@/lib/i18n/translate";
import type { TreeRodPage } from "../rod";


const link = `${buttonCls("secondary", "md")} self-start`;

export function RodHead({ page, base, note, chip, t, tp }: { page: TreeRodPage; base: string; note: string; chip: (on: boolean) => string; t: T; tp: TP }) {
  const { layer, rods } = page;
  if (page.away) {
    return (
      <p className={note} data-testid="rod-away">
        {t("rt.moved")}
      </p>
    );
  }
  if (!layer) {
    return (
      <p role="status" className={note} data-testid="rod-layer-err">
        {t("rt.err")}
      </p>
    );
  }
  const paused = layer.families.filter((f) => f.paused);
  const others = paused.filter((f) => !f.mine).length;
  return (
    <>
      {rods.length > 1 && (
        <nav aria-label={t("rt.which")} className="flex flex-wrap items-center gap-2" data-testid="rod-choice">
          <span className="text-sm text-muted">{t("rt.which")}</span>
          {rods.map((r) => (
            <Link key={r.rodId} href={`${base}?layer=rod&rod=${r.rodId}`} aria-current={r.rodId === layer.rodId ? "page" : undefined} className={chip(r.rodId === layer.rodId)}>
              {r.title}
            </Link>
          ))}
        </nav>
      )}
      <div className={note} data-testid="rod-watchers" data-count={layer.watchers}>
        <p>{tp("rt.sees", layer.watchers)}</p>
        {page.manageHref && (
          <Link href={page.manageHref} className={link} data-testid="rod-manage">
            {t("rt.manage")}
          </Link>
        )}
      </div>
      {page.anchorHref && (
        <div className={note} data-testid="rod-anchor-ask">
          <p>{t("rt.anchor.ask")}</p>
          <Link href={page.anchorHref} className={`${buttonCls("primary", "md")} self-start`}>
            {t("rt.anchor.go")}
          </Link>
        </div>
      )}
      {page.sameHref && (
        <div className={note} data-testid="rod-same-ask">
          <p>{t("rt.same.ask")}</p>
          <Link href={page.sameHref} className={link}>
            {t("rt.same.go")}
          </Link>
        </div>
      )}
      {paused.some((f) => f.mine) ? (
        <p className={note} data-testid="rod-paused-me">
          {t("rt.paused.me")}
        </p>
      ) : (
        others > 0 && (
          <p className={note} data-testid="rod-paused" data-count={others}>
            {tp("rt.paused", others)}
          </p>
        )
      )}
      {layer.unread > 0 && (
        <p className={note} data-testid="rod-unread" data-count={layer.unread}>
          {tp("rt.unread", layer.unread)}
        </p>
      )}
    </>
  );
}
