import "server-only";
// Л3 (#1185): обёртки страниц книги, записи и кабинета — кнопка «Сообщить о проблеме» (флаг accounts_v1) и баннер
// «Тестовый запуск» (флаг test_banner, решается окружением или families.labs). Выключено — null, страница как раньше.
import { cardCls } from "@/components/ui/Card";
import { communityOn } from "@/lib/community/server";
import type { FeedbackPage } from "@/lib/community/store";
import { flag } from "@/lib/flags";
import { ReportProblemForm } from "./ReportProblemForm";

export function ReportProblem({ page, token, familyId, inline = false }: { page: FeedbackPage; token?: string; familyId?: string; inline?: boolean }) {
  if (!communityOn()) return null;
  const form = <ReportProblemForm page={page} {...(token ? { token } : {})} {...(familyId ? { familyId } : {})} />;
  if (inline) return <div data-testid="feedback-slot">{form}</div>;
  return (
    <div className="mx-auto w-full max-w-xl px-5 pb-10" data-testid="feedback-slot">
      {form}
    </div>
  );
}

export function TestBanner({ familyId, labs }: { familyId: string; labs?: string[] | undefined }) {
  if (!flag("test_banner", { familyId, labs: labs ?? [] })) return null;
  const feedback = communityOn();
  return (
    <div className="mx-auto w-full max-w-xl px-5 pt-4">
      <p role="note" className={cardCls("deep", "md", "text-ink-soft", "border-gold/60")} data-testid="test-banner">
        <strong className="text-ink">Тестовый запуск:</strong> оплата демо, деньги не списываются.
        {feedback ? " Если что-то не так — кнопка «Сообщить о проблеме» внизу страницы." : " Если что-то не так — напишите нам."}
      </p>
    </div>
  );
}
