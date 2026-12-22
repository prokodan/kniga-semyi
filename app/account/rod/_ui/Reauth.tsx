// Р5в (флаг rod_v1): приглашение и «Да, это наши» — со свежим кодом (§4). Вошли недавно — экрана нет.
import { EmailCodeForm } from "@/app/(auth)/_ui/EmailCodeForm";
import type { T } from "@/lib/i18n/translate";
import type { RodCls } from "./shell";

export function Reauth({ next, t, c }: { next: string; t: T; c: RodCls }) {
  return (
    <section id="reauth" className={c.card} data-testid="rod-reauth">
      <h2 className={c.h2}>{t("acc.book.reauth.title")}</h2>
      <p className={c.soft}>
        {t("rod.reauth")} {t("acc.book.reauth.text")}
      </p>
      <EmailCodeForm purpose="reauth" next={next} />
    </section>
  );
}
