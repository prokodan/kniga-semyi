import "server-only";
// Наверху «Примеров для проверки»: тексты, про которые нужно решить. Носителю непонятен оригинал → «Текст в архив» / «Оставить» (#465, #477);
// тексты, которые не прошли нашу проверку до показа. Раньше стояли на экране «Сейчас» (3А).
import { Card, Notice, Section, btnCls, btnGhostCls } from "@/components/admin/ui";
import { ActionForm, SubmitButton } from "@/components/ui/form";
import { PAIR_RU, isQualityPair } from "@/lib/quality/types";
import { loadBank } from "../_lib/now";
import { bankDecisionAction } from "../now-actions";

const pairLabel = (p: string) => (isQualityPair(p) ? PAIR_RU[p] : p);

function Hidden({ name, value }: { name: string; value: string }) {
  return <input type="hidden" name={name} value={value} />;
}

export async function Doubts() {
  const d = await loadBank().catch((e) => {
    console.error("[admin/quality/bank] решения:", e instanceof Error ? e.message : e);
    return null;
  });
  if (!d) return <Notice tone="err">Не удалось прочитать отметки носителей. Обновите страницу.</Notice>;
  return (
    <>
      <Section id="bank" title={`Непонятен сам рассказ (${d.cards.length})`} hint="Носитель отметил, что не понял оригинал. Плохой текст уберите в архив: носителям его больше не выдадим.">
        {d.cards.length === 0 ? <p className="text-ink-soft">Таких отметок нет.</p> : null}
        <div className="flex flex-col gap-3">
          {d.cards.map((b) => (
            <Card key={b.item_id}>
              <div className="flex flex-col gap-2" data-bank-card={b.item_id}>
                <p className="text-xs text-muted">
                  {pairLabel(b.pair)} · {b.persona} · {b.reviewer} · {b.whole ? "весь текст (пропуск)" : `абзац ${b.paragraphs.join(", ")}`}
                </p>
                <p className="font-medium">{b.title}</p>
                <p className="text-sm text-ink-soft" lang="ru">
                  {b.excerpt}
                </p>
                {b.comment ? <p className="text-sm">💬 {b.comment}</p> : null}
                <div className="grid grid-cols-2 gap-2">
                  <ActionForm action={bankDecisionAction}>
                    <Hidden name="item" value={b.item_id} />
                    <Hidden name="ref" value={b.item_ref ?? ""} />
                    <Hidden name="link" value={b.link_id} />
                    <Hidden name="pair" value={b.pair} />
                    <Hidden name="title" value={b.title} />
                    <Hidden name="choice" value="archive" />
                    <SubmitButton busy="wait" className={`${btnCls} w-full`} data-testid="bank-archive">
                      Текст в архив
                    </SubmitButton>
                  </ActionForm>
                  <ActionForm action={bankDecisionAction}>
                    <Hidden name="item" value={b.item_id} />
                    <Hidden name="link" value={b.link_id} />
                    <Hidden name="pair" value={b.pair} />
                    <Hidden name="title" value={b.title} />
                    <Hidden name="choice" value="keep" />
                    <SubmitButton busy="wait" className={`${btnGhostCls} w-full`} data-testid="bank-keep">
                      Оставить
                    </SubmitButton>
                  </ActionForm>
                </div>
              </div>
            </Card>
          ))}
        </div>
      </Section>

      {d.defects.length ? (
        <Section title={`Не годятся для носителей (${d.defects.length})`} hint="Нашла наша проверка: даты и возраст, служебные слова, длина 100–250 слов, живая речь. Носителям их не выдаём.">
          <ul className="flex flex-col gap-2 text-sm">
            {d.defects.slice(0, 20).map((m) => (
              <li key={m.id} className="flex flex-wrap items-center justify-between gap-2 rounded-card border border-line p-2" data-defect={m.id}>
                <span>
                  <b>{m.title ?? "Без названия"}</b> <span className="text-muted">· {m.persona}</span>
                  <span className="block text-danger">{m.defect}</span>
                </span>
                {m.textId ? (
                  <ActionForm action={bankDecisionAction}>
                    <Hidden name="text" value={m.textId} />
                    <Hidden name="choice" value="archive" />
                    <SubmitButton busy="wait" className={btnGhostCls}>
                      В архив
                    </SubmitButton>
                  </ActionForm>
                ) : null}
              </li>
            ))}
          </ul>
        </Section>
      ) : null}
    </>
  );
}
