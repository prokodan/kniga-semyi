import "server-only";
// Л3 (#1185): обёртки страниц книги, записи и кабинета — кнопка «Сообщить о проблеме» (флаг accounts_v1) и баннер
// «Тестовый запуск» (флаг test_banner, решается окружением или families.labs). Выключено — null, страница как раньше.
import { cardCls } from "@/components/ui/Card";
import { communityOn } from "@/lib/community/server";
import type { FeedbackPage } from "@/lib/community/store";
import { flag } from "@/lib/flags";
import { ReportProblemForm } from "./ReportProblemForm";
import { designV3 } from "@/lib/flags/preview";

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

export async function TestBanner({ familyId, labs }: { familyId: string; labs?: string[] | undefined }) {
  if (!flag("test_banner", { familyId, labs: labs ?? [] })) return null;
  const feedback = communityOn();
  // Д5b (#1218, флаг design_v3): на хабе v3 — карточка v3 на льне, поля вровень с книгой; текст и data-testid те же
  const v3 = await designV3();
  return (
    <div className={v3 ? "mx-auto w-full max-w-xl px-5 pt-6 sm:px-8" : "mx-auto w-full max-w-xl px-5 pt-4"}>
      <p
        role="note"
        className={v3 ? "rounded-card-v3 border border-gold/60 bg-linen p-5 text-body-v3 text-walnut" : cardCls("deep", "md", "text-ink-soft", "border-gold/60")}
        data-testid="test-banner"
      >
        <strong className={v3 ? "font-semibold text-walnut" : "text-ink"}>Тестовый запуск:</strong> оплата демо, деньги не списываются.
        {feedback ? " Если что-то не так — кнопка «Сообщить о проблеме» внизу страницы." : " Если что-то не так — напишите нам."}
      </p>
    </div>
  );
}
