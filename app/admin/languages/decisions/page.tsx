// /admin/languages/decisions — Л2e (#1306, флаг review_v2): «Решения», одна карточка на экран. Было → стало, ▶ старый и новый
// голос, кто (инициалы + надёжность), подтверждения, eval языка. «Принять» · «Отклонить» · «Спросить второго» · «Позже»;
// сверху — «Принять все безопасные (N)»; на карточке фразы библиотеки — «Принять озвучку» (Л3b, #1341: в прод — ТОЛЬКО эта
// фраза; язык целиком — на слое «Голос · <язык>»); внизу — сессии носителей к принятию.
import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { Badge, Notice, Section, btnCls, btnGhostCls } from "@/components/admin/ui";
import { ActionForm, SubmitButton } from "@/components/ui/form";
import { flag } from "@/lib/flags";
import { isAdminConfigured, isLab } from "../../ai/_lib/session";
import { acceptSafeAction, acceptSessionAction, decideAction, promoteVoiceAction, returnPromptAction } from "../actions";
import { libraryAudio } from "../_lib/audio";
import { overview } from "../_lib/data";
import { libraryPhraseOf, promptQueue } from "../_lib/decisions";
import { LANG_RU, LAYER_RU, isLang, isLayer } from "../_lib/model";
import { kvReady } from "../_lib/kv";
import { rewardsOf, rewardsReady } from "../_lib/rewards";
import { DbHint } from "../_ui/DbHint";
import { Shell, one, type SearchParams } from "../_ui/Shell";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Решения · языки · админка · Книга семьи", robots: { index: false, follow: false } };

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
    <form action={decideAction} className="flex-1">
      <input type="hidden" name="id" value={id} />
      <input type="hidden" name="verdict" value={v} />
      <input type="hidden" name="back" value={back} />
      <button type="submit" className={`${primary ? btnCls : btnGhostCls} w-full`} data-testid={`decide-${v}`}>
        {label}
      </button>
    </form>
  );
}

export default async function DecisionsPage({ searchParams }: { searchParams: SearchParams }) {
  if (!isAdminConfigured() || !(await isLab())) redirect("/admin");
  const sp = await searchParams;
  if (!flag("review_v2"))
    return (
      <Shell title="Решения">
        <Notice tone="info">Экран включается флагом review_v2 (превью / staging).</Notice>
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
  const safe = o.decisions.filter((d) => d.safe && !d.prompt).length;
  const voiced = card && (card.layer === "phrases" || card.layer === "voice");
  const [oldAudio, newAudio] = voiced ? await Promise.all([libraryAudio(card.before), libraryAudio(card.after)]) : [null, null];
  // Л3b: фраза карточки в студийной библиотеке (правка текста — новый текст, отметка голоса — тот же) → «Принять озвучку»
  const phrase = voiced ? await libraryPhraseOf(card.after || card.before).catch(() => null) : null;
  const done = o.tasks.filter((t) => t.status === "done");
  const rewards = await rewardsOf([...new Set(done.map((t) => t.linkId))]).catch(() => new Map());
  const sessions = [...new Map(done.filter((t) => rewards.get(t.linkId)?.status !== "sent").map((t) => [t.linkId, t])).values()];

  return (
    <Shell
      title="Решения"
      sub={lang || layer ? `${lang ? LANG_RU[lang] : "все языки"} · ${layer ? LAYER_RU[layer] : "все слои"}` : "Все языки и слои"}
      msg={one(sp.msg)}
      tone={one(sp.tone)}
    >
      <DbHint ready={kvReady() && rewardsReady()} what="«Принять сессию» не выдаст награду и решения по ступеням не сохранятся" />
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

      <form action={acceptSafeAction}>
        <input type="hidden" name="back" value={back} />
        <button type="submit" className={`${safe ? btnCls : btnGhostCls} w-full`} disabled={!safe} data-testid="accept-safe">
          Принять все безопасные ({safe})
        </button>
        <p className="mt-1 text-xs text-muted">Безопасные — правки текста и голоса, с которыми согласны ≥ 2 носителя, и зелёный eval языка.</p>
      </form>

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
                <span className="text-xs text-muted">Новой озвучки на этом окружении ещё нет — «Голос вопросов» на staging.</span>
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
            Подтверждений: <b>{card.agree}</b> · eval: {card.evalLine}
          </p>
          <div className="flex flex-col gap-2 sm:flex-row">
            <Verdict id={card.id} back={back} v="accept" label="Принять" primary />
            <Verdict id={card.id} back={back} v="reject" label="Отклонить" />
            <Verdict id={card.id} back={back} v="second" label="Спросить второго" />
            <Verdict id={card.id} back={back} v="later" label="Позже" />
          </div>
          {phrase ? (
            <form action={promoteVoiceAction} className="flex flex-col gap-1 border-t border-line pt-3">
              <input type="hidden" name="key" value={phrase.key} />
              <input type="hidden" name="back" value={back} />
              <button type="submit" className={btnGhostCls} data-testid="promote-voice">
                Принять озвучку (только эта фраза)
              </button>
              <span className="text-xs text-muted">
                В прод уедет озвучка одной фразы «{phrase.ref}», выбранная на staging, байт в байт (workflow voice-promote). Язык целиком —{" "}
                <Link className="underline" href={`/admin/languages/${phrase.lang}/voice`}>
                  слой «Голос»
                </Link>
                .
              </span>
            </form>
          ) : null}
        </article>
      ) : (
        <Notice tone="ok">Карточек нет — всё решено.</Notice>
      )}

      <Section title={`Сессии носителей (${sessions.length})`} hint="Готовые задания. «Принять сессию» → награда носителю: −50 %, за 3 сессии — 100 % на цифровую «Стандарт», не чаще раза в месяц.">
        {sessions.length ? (
          <ul className="flex flex-col gap-2">
            {sessions.map((t) => (
              <li key={t.linkId} className="flex flex-wrap items-center justify-between gap-2 rounded-card border border-line bg-paper p-3 text-sm">
                <span>
                  {LANG_RU[t.lang]} · {TYPE_RU[t.type] ?? t.type} · {t.reviewer} · ответов {t.answered} из {t.cards}
                  {t.weight !== null ? ` · надёжность ${t.weight.toFixed(2)}` : ""}
                </span>
                <form action={acceptSessionAction}>
                  <input type="hidden" name="link" value={t.linkId} />
                  <input type="hidden" name="lang" value={t.lang} />
                  <input type="hidden" name="back" value={back} />
                  <button type="submit" className={btnGhostCls} data-testid="accept-session">
                    Принять сессию
                  </button>
                </form>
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
