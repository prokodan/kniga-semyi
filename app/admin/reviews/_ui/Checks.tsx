import "server-only";
// «Проверка перевода» на странице «Задания носителям» (3А; были вкладки «Проверки» #353 и «Сейчас» #465 раздела «Качество»). Сверху — ссылка
// в одно нажатие на 10 минут, под ней — своя: пара → проверяющий → текст / слова → материал → срок → ссылка + QR. Ниже — кто открыл,
// сколько сделал, «Напоминание для WhatsApp», «Отозвать». Флаг quality_loop; право проверяет страница.
import { Confirm } from "@/components/admin/Confirm";
import { Badge, Notice, Section, fmtTime } from "@/components/admin/ui";
import { materialTags } from "@/app/admin/quality/checks/_lib/materials";
import { loadMaterials } from "@/app/admin/quality/checks/_lib/store";
import { revokeCheckAction } from "@/app/admin/quality/checks/actions";
import { loadReviewers, type ReviewerRow } from "@/app/admin/quality/_lib/now";
import { PRESETS, whatsappReminder } from "@/lib/quality/now";
import { PAIR_RU, isQualityPair } from "@/lib/quality/types";
import { REVIEW_PAIRS } from "@/lib/types";
import { PresetLink, Reminder } from "./CheckClient";
import { NewCheckForm, type MaterialOption } from "./NewCheckForm";

const PHASE: Record<ReviewerRow["phase"], { label: string; tone: "ok" | "near" | "off" | "info" | "over" }> = {
  open: { label: "ещё не открывали", tone: "info" },
  work: { label: "в работе", tone: "near" },
  done: { label: "готово", tone: "ok" },
  expired: { label: "истекла", tone: "off" },
  revoked: { label: "отозвана", tone: "over" },
};
const live = (r: ReviewerRow) => r.phase === "open" || r.phase === "work" || r.phase === "done";

export async function Checks() {
  const loaded = await Promise.all(REVIEW_PAIRS.map((p) => loadMaterials(p)));
  const source = loaded.some((l) => l.source === "quality") ? "quality" : "sets";
  const options: MaterialOption[] = loaded.flatMap(({ materials }) =>
    materials.map((m) => ({
      id: m.id,
      pair: m.pair,
      originLabel: m.originLabel,
      title: m.title,
      persona: m.persona,
      tags: m.tags,
      terms: m.focusTerms.map((t) => t.term),
      words: m.words,
      preview: m.seed.model_text.slice(0, 160),
      ...(m.defect ? { defect: m.defect } : {}),
    })),
  );
  const tagsByPair = Object.fromEntries(REVIEW_PAIRS.map((p, i) => [p, materialTags(loaded[i]!.materials)]));

  const list = await loadReviewers().catch((e) => {
    console.error("[admin/reviews] проверка перевода:", e instanceof Error ? e.message : e);
    return null;
  });

  return (
    <>
      <Section
        id="checks"
        title="Проверка перевода: ссылка на 10 минут"
        hint="Пять текстов без брака, интерфейс на языке носителя. Под ссылкой сразу готовый текст для WhatsApp. Тексты только вымышленные."
      >
        <PresetLink presets={PRESETS.map((x) => ({ id: x.id, label: x.label }))} />
      </Section>

      <Section
        title="Проверка перевода: своя ссылка"
        hint={
          source === "quality"
            ? "Выберите тексты сами: целиком или только отдельные слова. С телефона это 15–20 минут."
            : "Выберите тексты сами. Примеров на этом сайте пока нет («Примеры для проверки» → «Прогнать»), поэтому здесь тексты вымышленных персонажей и демо."
        }
      >
        <NewCheckForm materials={options} tagsByPair={tagsByPair} />
      </Section>

      <Section title="Кто проверяет перевод" hint="Ссылку целиком мы не храним: потеряли — создайте новую и отзовите старую.">
        {list?.memory ? <Notice tone="info">База не настроена: ссылки живут в памяти сервера.</Notice> : null}
        {!list ? <Notice tone="err">Не удалось прочитать ссылки. Обновите страницу.</Notice> : null}
        {list && !list.rows.length ? <p className="text-ink-soft">Ссылок пока нет.</p> : null}
        <ul className="flex flex-col gap-2">
          {(list?.rows ?? []).map((r) => {
            const phase = PHASE[r.phase];
            return (
              <li key={r.id} className="flex flex-col gap-2 rounded-card border border-line p-3" data-check-link={r.id}>
                <p className="flex flex-wrap items-center gap-2">
                  <b>{r.label}</b>
                  <span className="text-sm text-ink-soft">
                    {isQualityPair(r.pair) ? PAIR_RU[r.pair] : r.pair} · {r.kind}
                  </span>
                  <span data-testid="check-phase">
                    <Badge tone={phase.tone}>{phase.label}</Badge>
                  </span>
                </p>
                <p className="text-sm text-ink-soft" data-testid="check-progress">
                  сделано <b className="text-ink">{r.done}</b> из {r.total}
                  {r.fixes ? ` · правок слов ${r.fixes}` : ""}
                  {r.skipped ? ` · пропущено ${r.skipped}` : ""}
                  {r.lastAt ? ` · последнее действие ${fmtTime(r.lastAt)}` : ` · выдана ${fmtTime(r.createdAt)}`} · до {fmtTime(r.expiresAt)} · id {r.id.slice(0, 8)}
                </p>
                {live(r) ? (
                  <div className="flex flex-col gap-2 sm:flex-row sm:items-start">
                    <Reminder id={r.id} text={whatsappReminder({ done: r.done, total: r.total, minutesLeft: r.minutesLeft })} />
                    <Revoke id={r.id} action={revokeCheckAction} />
                  </div>
                ) : null}
              </li>
            );
          })}
        </ul>
      </Section>
    </>
  );
}

/** «Отозвать» — с вопросом: вернуть ссылку нельзя. */
export function Revoke({ id, action }: { id: string; action: (fd: FormData) => Promise<void> }) {
  return (
    <Confirm
      action={action}
      testId="revoke"
      label="Отозвать"
      question={<p>Ссылка сразу перестанет открываться у носителя. Его ответы останутся. Вернуть ссылку нельзя, только выдать новую.</p>}
      yes="Да, отозвать"
      busy="wait"
      fields={{ id }}
    />
  );
}
