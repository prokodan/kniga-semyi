// «Решить» (/admin/languages/decisions, раздел «Языки»): всё, что ждёт решения по языкам, на одной странице (3А).
// Карточками (#1306, флаг review_v2) — одна на экран: было → стало, ▶ старый и новый голос, кто, подтверждения. «Принять» · «Отклонить» ·
// «Спросить второго» · «Позже»; сверху — «Принять все безопасные (N)»; на фразе с готовой записью — «Принять озвучку» (#1341: в прод уходит
// ТОЛЬКО эта фраза); внизу — работа носителей к принятию. Списком (?view=list, флаг quality_loop) — замечания по местам правки и «Собрать
// правку» (../_ui/FindingsList.tsx). Решает только суперадмин; «Лаборатория» видит.
import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { Confirm } from "@/components/admin/Confirm";
import { Badge, Notice, Section, btnCls, btnGhostCls } from "@/components/admin/ui";
import { ActionForm, SubmitButton } from "@/components/ui/form";
import { allowed } from "@/lib/authz/server";
import { flag } from "@/lib/flags";
import { isAdminConfigured, isLab } from "../../ai/_lib/session";
import { ONLY_SUPER } from "../../_lib/texts";
import { acceptSafeAction, acceptSessionAction, decideAction, promoteVoiceAction, returnPromptAction } from "../actions";
import { libraryAudio } from "../_lib/audio";
import { overview } from "../_lib/data";
import { libraryPhraseOf, promptQueue } from "../_lib/decisions";
import { LANG_RU, LAYER_RU, isLang, isLayer } from "../_lib/model";
import { kvReady } from "../_lib/kv";
import { rewardsOf, rewardsReady } from "../_lib/rewards";
import { DbHint } from "../_ui/DbHint";
import { FindingsList } from "../_ui/FindingsList";
import { Shell, one, type SearchParams } from "../_ui/Shell";

export const dynamic = "force-dynamic";
/** «Разобрать сейчас» в списке ждёт ИИ-разбор — до лимита функции */
export const maxDuration = 60;
export const metadata: Metadata = { title: "Решить · языки · админка · Книга семьи", robots: { index: false, follow: false } };

const TYPE_RU: Record<string, string> = {
  phrases: "фразы",
  ui: "интерфейс",
  book: "книга",
  book_compare: "книга: сравнение",
  asr: "нас понимают?",
  dialog: "живой диалог",
};

function Verdict({ id, back, v, label, primary }: { id: string; back: string; v: string; label: string; primary?: boolean }) {
  return (
    <ActionForm action={decideAction} className="flex-1">
      <input type="hidden" name="id" value={id} />
      <input type="hidden" name="verdict" value={v} />
      <input type="hidden" name="back" value={back} />
      <SubmitButton busy="save" className={`${primary ? btnCls : btnGhostCls} w-full`} data-testid={`decide-${v}`}>
        {label}
      </SubmitButton>
    </ActionForm>
  );
}

/** Два вида одной очереди: карточками по одной или списком со сборкой правки. */
function Views({ now }: { now: "cards" | "list" }) {
  const views = [
    { key: "cards", href: "/admin/languages/decisions", label: "По одной" },
    { key: "list", href: "/admin/languages/decisions?view=list", label: "Списком" },
  ] as const;
  return (
    <nav className="flex flex-wrap gap-2" aria-label="Вид">
      {views.map((v) => (
        <Link
          key={v.key}
          href={v.href}
          aria-current={v.key === now ? "page" : undefined}
          className={`press flex min-h-12 items-center rounded-button border px-4 ${v.key === now ? "border-jade bg-paper font-medium text-jade" : "border-line bg-paper"}`}
        >
          {v.label}
        </Link>
      ))}
    </nav>
  );
}

export default async function DecisionsPage({ searchParams }: { searchParams: SearchParams }) {
  if (!isAdminConfigured() || !(await isLab())) redirect("/admin");
  const sp = await searchParams;
  const cards = flag("review_v2");
  const list = flag("quality_loop");
  if (!cards && !list)
    return (
      <Shell title="Решить">
        <Notice tone="info">Проверка носителями на этом сайте выключена: решать нечего.</Notice>
      </Shell>
    );
  const canDecide = await allowed("staff", { action: "platform_manage" });
  if (list && (!cards || one(sp.view) === "list"))
    return (
      <Shell title="Решить" sub="Списком: замечания носителей по местам правки" msg={one(sp.msg)} tone={one(sp.tone)}>
        {cards ? <Views now="list" /> : null}
        <FindingsList sp={sp} canDecide={canDecide} cards={cards} />
      </Shell>
    );
  const rawLang = one(sp.lang);
  const rawLayer = one(sp.layer);
  const lang = isLang(rawLang) ? rawLang : null;
  const layer = isLayer(rawLayer) ? rawLayer : null;
  const skip = new Set(one(sp.skip).split(",").filter(Boolean));
  const q = new URLSearchParams({ ...(lang ? { lang } : {}), ...(layer ? { layer } : {}), ...(skip.size ? { skip: [...skip].join(",") } : {}) });
  const back = `/admin/languages/decisions${q.size ? `?${q}` : ""}`;

  // только чтение: слить правку или вернуть карточку можно лишь кнопкой
  const prompts = await promptQueue().catch(() => []);
  const o = await overview();
  const all = o.decisions.filter((d) => (!lang || d.lang === lang) && (!layer || d.layer === layer));
  // «Позже» — в конец очереди (только на этом экране)
  const queue = [...all.filter((d) => !skip.has(d.id.slice(0, 8))), ...all.filter((d) => skip.has(d.id.slice(0, 8)))];
  const card = queue[0];
  const safeCards = o.decisions.filter((d) => d.safe && !d.prompt);
  const safe = safeCards.length;
  const voiced = card && (card.layer === "phrases" || card.layer === "voice");
  const [oldAudio, newAudio] = voiced ? await Promise.all([libraryAudio(card.before), libraryAudio(card.after)]) : [null, null];
  // Л3b: фраза карточки в студийной библиотеке (правка текста — новый текст, отметка голоса — тот же) → «Принять озвучку»
  const phrase = voiced ? await libraryPhraseOf(card.after || card.before).catch(() => null) : null;
  const done = o.tasks.filter((t) => t.status === "done");
  const rewards = await rewardsOf([...new Set(done.map((t) => t.linkId))]).catch(() => new Map());
  const sessions = [...new Map(done.filter((t) => rewards.get(t.linkId)?.status !== "sent").map((t) => [t.linkId, t])).values()];

  return (
    <Shell
      title="Решить"
      sub={lang || layer ? `${lang ? LANG_RU[lang] : "все языки"} · ${layer ? LAYER_RU[layer] : "все части"}` : "Все языки, по одной карточке"}
      msg={one(sp.msg)}
      tone={one(sp.tone)}
    >
      {list ? <Views now="cards" /> : null}
      {canDecide ? null : <Notice tone="info">{ONLY_SUPER} Вам карточки видны.</Notice>}
      <DbHint ready={kvReady() && rewardsReady()} what="«Принять работу» не выдаст промокод, решения по этапам не сохранятся" />
      {prompts.length ? (
        <Section title={`Правки текстов ИИ (${prompts.length})`} hint="Сами в прод не уходят: выпускаете вы, кнопкой.">
          <ul className="flex flex-col gap-2" data-testid="prompt-queue">
            {prompts.map((p) => (
              <li key={p.id} data-state={p.state} className="flex flex-wrap items-center justify-between gap-2 rounded-card border border-line bg-paper p-3 text-sm">
                <span>
                  Правка №{p.pr} ·{" "}
                  {p.state === "ready" ? "проверки зелёные, можно выпускать" : p.state === "failed" ? `не прошла: ${p.reason}` : `проверяется: ${p.reason ?? "подождите"}`}
                </span>
                {p.state === "ready" ? (
                  <Link className={btnCls} href={`/admin/quality/changes?id=${p.id}#p-${p.id.slice(0, 8)}`}>
                    Посмотреть и слить
                  </Link>
                ) : p.state === "failed" ? (
                  <ActionForm action={returnPromptAction}>
                    <input type="hidden" name="id" value={p.id} />
                    <input type="hidden" name="back" value={back} />
                    <SubmitButton busy="wait" className={btnGhostCls}>
                      Вернуть карточку
                    </SubmitButton>
                  </ActionForm>
                ) : null}
              </li>
            ))}
          </ul>
        </Section>
      ) : null}

      {canDecide && safe ? (
        <Confirm
          action={acceptSafeAction}
          testId="accept-safe"
          label={`Принять все безопасные (${safe})`}
          question={
            <>
              <p className="font-medium">Принять разом, правок: {safe}?</p>
              <p>С каждой согласны не меньше двух носителей, проверки языка зелёные. Отменить можно только по одной, в списке.</p>
              <ul className="flex max-h-72 flex-col gap-1 overflow-y-auto text-sm">
                {safeCards.map((d) => (
                  <li key={d.id}>
                    {LANG_RU[d.lang]}: <del className="text-danger">{d.before || "—"}</del> → <b>{d.after || "—"}</b>
                  </li>
                ))}
              </ul>
            </>
          }
          yes={`Да, принять все (${safe})`}
          busy="save"
          fields={{ back }}
        />
      ) : (
        <p className="text-sm text-ink-soft" data-testid="accept-safe">
          Принять все безопасные: сейчас таких нет. Безопасная — та, с которой согласны не меньше двух носителей при зелёных проверках языка.
        </p>
      )}

      {card ? (
        <article className="flex flex-col gap-4 rounded-card border border-line bg-paper p-5 shadow-card" data-testid="decision-card" data-id={card.id.slice(0, 8)}>
          <div className="flex flex-wrap items-center gap-2 text-sm">
            <b>
              {LANG_RU[card.lang]} · {LAYER_RU[card.layer]}
            </b>
            <span className="text-ink-soft">{card.componentRu}</span>
            {card.safe ? <Badge tone="ok">безопасная</Badge> : null}
            {card.prompt ? <Badge tone="near">правка текста ИИ</Badge> : null}
            <span className="ml-auto text-muted">1 из {queue.length}</span>
          </div>
          {card.returned ? <Notice tone="err">Вернулась: {card.returned}</Notice> : null}
          <p className="text-sm text-ink-soft">{card.summary}</p>
          <div className="grid gap-3 sm:grid-cols-2">
            <div className="flex flex-col gap-2 rounded-card border border-line p-3">
              <span className="text-xs tracking-widest text-muted uppercase">Было</span>
              <p className="whitespace-pre-line" lang={card.lang}>
                {card.before || "—"}
              </p>
              {oldAudio ? <audio controls preload="none" src={oldAudio} className="w-full" aria-label="Старый голос" /> : null}
            </div>
            <div className="flex flex-col gap-2 rounded-card border border-success p-3">
              <span className="text-xs tracking-widest text-muted uppercase">Стало</span>
              <p className="whitespace-pre-line" lang={card.lang}>
                {card.after || "— (носитель отметил, но не предложил текст)"}
              </p>
              {newAudio ? <audio controls preload="none" src={newAudio} className="w-full" aria-label="Новый голос" /> : null}
              {!newAudio && (card.layer === "voice" || card.layer === "phrases") ? (
                <span className="text-xs text-muted">Новой записи ещё нет. Её делают на странице «Голос вопросов».</span>
              ) : null}
            </div>
          </div>
          <ul className="flex flex-col gap-1 text-sm">
            {card.who.map((w, i) => (
              <li key={i}>
                <b>{w.reviewer}</b> {w.note ? <span className="text-ink-soft">· {w.note}</span> : null}
              </li>
            ))}
          </ul>
          <p className="text-sm">
            Подтверждений: <b>{card.agree}</b> · проверки языка: {card.evalLine}
          </p>
          {canDecide ? (
            <div className="flex flex-col gap-2 sm:flex-row">
              <Verdict id={card.id} back={back} v="accept" label="Принять" primary />
              <Verdict id={card.id} back={back} v="reject" label="Отклонить" />
              <Verdict id={card.id} back={back} v="second" label="Спросить второго" />
              <Verdict id={card.id} back={back} v="later" label="Позже" />
            </div>
          ) : null}
          {phrase && canDecide ? (
            <Confirm
              action={promoteVoiceAction}
              testId="promote-voice"
              label="Принять озвучку (только эта фраза)"
              question={
                <>
                  <p className="font-medium">Перенести новую запись фразы «{phrase.ref}» на сайт у семей?</p>
                  <p>
                    Семьи сразу услышат её вместо прежней. Весь язык переносят на странице{" "}
                    <Link className="underline" href={`/admin/languages/${phrase.lang}/voice`}>
                      «Голос»
                    </Link>
                    .
                  </p>
                </>
              }
              yes="Да, перенести"
              busy="send"
              fields={{ key: phrase.key, back }}
            />
          ) : null}
        </article>
      ) : (
        <Notice tone="ok">Карточек нет: всё решено.</Notice>
      )}

      <Section title={`Принять работу носителя (${sessions.length})`} hint="Готовые задания. За принятую работу носителю уходит промокод: −50 %, за три работы — 100 % на цифровую «Стандарт», не чаще раза в месяц.">
        {sessions.length ? (
          <ul className="flex flex-col gap-2">
            {sessions.map((t) => (
              <li key={t.linkId} className="flex flex-wrap items-center justify-between gap-2 rounded-card border border-line bg-paper p-3 text-sm">
                <span>
                  {LANG_RU[t.lang]} · {TYPE_RU[t.type] ?? t.type} · {t.reviewer} · ответов {t.answered} из {t.cards}
                  {t.weight !== null ? ` · надёжность ${t.weight.toFixed(2)}` : ""}
                </span>
                {canDecide ? (
                  <Confirm
                    action={acceptSessionAction}
                    testId="accept-session"
                    label="Принять работу"
                    question={<p>Носителю сразу уйдёт письмо с промокодом, если он оставил почту. Отозвать письмо нельзя.</p>}
                    yes="Да, принять"
                    busy="send"
                    fields={{ link: t.linkId, lang: t.lang, back }}
                  />
                ) : null}
              </li>
            ))}
          </ul>
        ) : (
          <p className="text-sm text-ink-soft">Принимать нечего.</p>
        )}
      </Section>
    </Shell>
  );
}
