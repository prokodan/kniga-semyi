// /admin/languages/<язык>/<слой> — Л2e (#1306, флаг review_v2): страница слоя языка. Ворота и лестница (у «Книги на языке
// рассказа»), карточки (замечания → «Решить»), история: задания носителям и журнал этапов.
import type { Metadata } from "next";
import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { Confirm } from "@/components/admin/Confirm";
import { Badge, Notice, Section, btnCls, btnGhostCls, inputCls } from "@/components/admin/ui";
import { ActionForm, SubmitButton } from "@/components/ui/form";
import { allowed } from "@/lib/authz/server";
import { readN2Answer, asrCaseOf, wordErrorShare, dialogTally } from "@/app/review/_lib/n2/core";
import { COMPARE_LANGS } from "@/app/review/_lib/n2/fixtures";
import { dialogPrice } from "@/lib/review/n2/seeds";
import { langsStore } from "@/lib/db/langs";
import { n2Rows } from "@/app/review/_lib/n2/store";
import { flag } from "@/lib/flags";
import { isAdminConfigured, isLab } from "../../../ai/_lib/session";
import { stageAction, promoteLangVoiceAction } from "../../actions";
import { libraryCount, promoteLog } from "../../_lib/decisions";
import { overview, type GateCard } from "../../_lib/data";
import { GATED, LANG_RU, LAYER_RU, STAGES, STAGE_RU, isLang, isLayer, layerApplies, prevStage, type Gate, type Layer, type Stage } from "../../_lib/model";
import { rewardsOf, type RewardRow } from "../../_lib/rewards";
import { stageLog } from "../../_lib/stages";
import { kvReady } from "../../_lib/kv";
import { Compare, canCompare, compareHref } from "../../_ui/Compare";
import { DbHint } from "../../_ui/DbHint";
import { NewTaskForm } from "../../_ui/NewTaskForm";
import { Shell, one, type SearchParams } from "../../_ui/Shell";

export const dynamic = "force-dynamic";
/** «Собрать моделью» в «Сравнить сборки» ждёт модель — до лимита функции */
export const maxDuration = 60;
export const metadata: Metadata = { title: "Часть языка · админка · Книга семьи", robots: { index: false, follow: false } };

const date = (iso: string) =>
  new Intl.DateTimeFormat("ru-RU", { timeZone: "Asia/Almaty", day: "2-digit", month: "2-digit", hour: "2-digit", minute: "2-digit" }).format(new Date(iso));

const TONE = { ok: "ok", red: "over", wait: "off", few: "near" } as const;
const MARK = { ok: "✓", red: "✗", wait: "…", few: "…" } as const;

const TASKS: Record<Layer, { type: string; label: string }[]> = {
  ui: [{ type: "ui", label: "Задание: интерфейс" }],
  phrases: [
    { type: "phrases", label: "Задание: фразы" },
    { type: "dialog", label: "Задание: живой диалог" },
  ],
  voice: [{ type: "phrases", label: "Задание: фразы с голосом" }],
  asr: [{ type: "asr", label: "Задание: «Нас понимают?»" }],
  book: [{ type: "book", label: "Задание: перевод книги" }],
  story_book: [{ type: "book_compare", label: "Задание: книга — сравнение" }],
};
const TYPE_RU: Record<string, string> = {
  phrases: "фразы",
  ui: "интерфейс",
  book: "книга",
  book_compare: "книга: сравнение",
  asr: "нас понимают?",
  dialog: "живой диалог",
};
const REWARD_RU: Record<RewardRow["status"], string> = {
  sent: "награда отправлена",
  no_contact: "принята · ждём почту",
  cooldown: "принята · код раз в месяц",
  not_configured: "принята · промокоды не настроены",
  error: "принята · код не выдан",
};

function GateLine({ title, g }: { title: string; g: Gate }) {
  return (
    <li className="flex flex-wrap items-center gap-2">
      <Badge tone={TONE[g.state]}>
        {MARK[g.state]} {title}
      </Badge>
      <span className="text-ink-soft">{g.line}</span>
    </li>
  );
}

function StageForm({ g, back, to, label, testId, ghost }: { g: GateCard; back: string; to: string; label: string; testId: string; ghost?: boolean }) {
  const risky = !ghost && !g.ready;
  return (
    <Confirm
      action={stageAction}
      testId={testId}
      label={label}
      question={
        <>
          <p className="font-medium">
            {LANG_RU[g.lang]}: {STAGE_RU[g.stage]} → {STAGE_RU[to as Stage]}?
          </p>
          <p>{ghost ? "Семьи на новых главах сразу вернутся к прежнему способу сборки." : to === "on" ? "Главы на этом языке пойдут новым способом у всех семей." : "Вернуть можно кнопкой «Откатить»."}</p>
          {risky ? <p className="text-danger">Проверки языка не зелёные. Напишите, почему включаете дальше.</p> : null}
        </>
      }
      yes={ghost ? "Да, откатить" : "Да, включить"}
      busy="save"
      fields={{ layer: "story_book", lang: g.lang, to, back }}
    >
      <label className="flex w-full flex-col gap-1 text-sm">
        {risky ? "Почему" : "Почему (можно не писать)"}
        <input name="reason" required={risky} maxLength={300} className={inputCls} />
      </label>
    </Confirm>
  );
}

export default async function LayerPage({ params, searchParams }: { params: Promise<{ lang: string; layer: string }>; searchParams: SearchParams }) {
  if (!isAdminConfigured() || !(await isLab())) redirect("/admin");
  const { lang, layer } = await params;
  if (!isLang(lang) || !isLayer(layer) || !layerApplies(lang, layer)) notFound();
  const sp = await searchParams;
  const backTo = `/admin/languages/${lang}/${layer}`;
  if (!flag("review_v2"))
    return (
      <Shell title="Языки">
        <Notice tone="info">Проверка носителями на этом сайте выключена.</Notice>
      </Shell>
    );
  const compare = layer === "story_book" && canCompare(lang);
  if (compare && one(sp.view) === "compare") return <Compare lang={lang} sp={sp} />;
  const canDecide = await allowed("staff", { action: "platform_manage" });
  const o = await overview();
  const cell = o.cells[lang][layer];
  const tasks = o.tasks.filter((t) => t.lang === lang && t.layer === layer);
  const cards = o.decisions.filter((d) => d.lang === lang && d.layer === layer);
  const gate = GATED.has(layer) ? o.gates.find((g) => g.lang === lang) : undefined;
  const log = GATED.has(layer) ? await stageLog({ layer, lang }).catch(() => []) : [];
  const rewards = await rewardsOf(tasks.filter((t) => t.status === "done").map((t) => t.linkId)).catch(() => new Map<string, RewardRow>());
  const n2 = layer === "asr" || layer === "phrases" ? await n2Rows().catch(() => []) : [];
  // Л4d (#1314): «Живой диалог» — симуляция Л2a; цена прогона моделью — оценкой по заглушке (на кнопке)
  const price = layer === "phrases" ? await dialogPrice(lang).catch(() => null) : null;
  const asrCases =
    layer === "asr"
      ? n2
          .filter((r) => r.kind === "asr" && r.lang === lang)
          .flatMap((r) =>
            r.bundle.items.map((i) =>
              asrCaseOf({
                id: `${r.bundle.link.id.slice(0, 8)}-${i.position}`,
                lang,
                question: i.model_text,
                answer: readN2Answer(r.bundle.feedback.find((f) => f.item_id === i.id && f.paragraph === -1)?.terms),
              }),
            ),
          )
          .filter((c) => c !== null)
      : [];
  const dialog =
    layer === "phrases"
      ? dialogTally(
          n2
            .filter((r) => r.kind === "dialog" && r.lang === lang)
            .flatMap((r) => r.bundle.feedback.filter((f) => f.paragraph === -1).map((f) => readN2Answer(f.terms))),
        )
      : null;
  const answered = tasks.reduce((s, t) => s + t.answered, 0);
  // Л3b (#1341): голос языка в прод — только этим переносом (по языку), не всей библиотекой
  const voiceCount = layer === "voice" ? await libraryCount(lang).catch(() => 0) : 0;
  const voiceLog = layer === "voice" ? await promoteLog(lang).catch(() => []) : [];

  return (
    <Shell title={`${LAYER_RU[layer]} · ${LANG_RU[lang]}`} sub={`Сейчас: ${cell.label}`} msg={one(sp.msg)} tone={one(sp.tone)}>
      <DbHint ready={kvReady() && langsStore() !== null} />
      {compare ? (
        <Link href={compareHref(lang)} className={`${btnGhostCls} flex items-center`} data-testid="layer-compare">
          Сравнить две сборки одной главы →
        </Link>
      ) : null}
      {gate ? (
        <Section title={`Книга · ${LANG_RU[lang]}`} hint="Этапы: выключен → проверки → носители → проба на части семей → для всех. Каждый шаг записываем в журнал.">
          <ol className="flex flex-wrap gap-1 text-sm" aria-label="Лестница" data-testid="stage-ladder">
            {STAGES.map((s) => (
              <li key={s} className={`rounded-button border px-3 py-1 ${s === gate.stage ? "border-ink bg-ink text-paper" : "border-line text-ink-soft"}`}>
                {STAGE_RU[s]}
              </li>
            ))}
          </ol>
          <ul className="mt-3 flex flex-col gap-2 text-sm" data-testid="gate-card">
            <GateLine title="проверки" g={gate.eval} />
            <GateLine title="носители" g={gate.reviewers} />
            <GateLine title="проба на части семей" g={gate.pilot} />
          </ul>
          <p className="mt-2 text-xs text-muted" data-testid="gate-report-date">
            {o.report
              ? `Отчёт проверок: ${date(o.report.at)}${o.report.sha ? ` · коммит ${o.report.sha.slice(0, 7)}` : ""} (eval/baseline/langs-two-ways.json).`
              : "Отчёта проверок пока нет."}
          </p>
          <p className="mt-2 text-xs text-muted">
            На этапе «проба» новым способом собираются главы только у семей, которым включена эта функция, на «для всех» — у всех. Дальше этого этапа пока нельзя:{" "}
            <b>{STAGE_RU[gate.ceiling]}</b>
            {gate.ceilingNote ? ` — ${gate.ceilingNote}` : ""}. Пробу показываем только общими числами; меньше 5 семей — «мало данных».
          </p>
          {canDecide ? null : <p className="mt-3 text-sm text-ink-soft">Этап меняет только суперадмин.</p>}
          <div className="mt-3 flex flex-col gap-3">
            {canDecide && gate.next && gate.next !== "on" ? (
              <StageForm g={gate} back={backTo} to={gate.next} label={`Следующий этап: ${STAGE_RU[gate.next]}${gate.ready ? "" : " (проверки не зелёные)"}`} testId="stage-next" />
            ) : null}
            {canDecide && gate.stage === "pilot" && gate.next === "on" ? <StageForm g={gate} back={backTo} to="on" label="Включить для всех" testId="stage-on" /> : null}
            {canDecide && prevStage(gate.stage) ? <StageForm g={gate} back={backTo} to={prevStage(gate.stage)!} label="Откатить" testId="stage-back" ghost /> : null}
          </div>
        </Section>
      ) : null}

      {layer === "voice" ? (
        <Section
          title={`Голос · ${LANG_RU[lang]}: перенести на сайт у семей`}
          hint="Переносятся ровно те записи, что выбраны на странице «Голос вопросов», и только этого языка. Каждый перенос записываем в журнал."
        >
          {!canDecide ? (
            <p className="text-sm text-ink-soft">Переносит озвучку только суперадмин.</p>
          ) : voiceCount ? (
            <ActionForm action={promoteLangVoiceAction} className="flex flex-col gap-2" data-testid="promote-lang">
              <input type="hidden" name="lang" value={lang} />
              <input type="hidden" name="back" value={backTo} />
              <p className="text-sm">
                Готовых записей: <b>{voiceCount}</b>. Если хоть одной не хватает, перенос не начнётся. Отчёт придёт комментарием в задачу №1341.
              </p>
              <input name="confirm" inputMode="numeric" placeholder={`Напишите ${voiceCount}, чтобы подтвердить`} className={inputCls} data-testid="promote-lang-confirm" />
              <SubmitButton busy="send" className={btnGhostCls} data-testid="promote-lang-voice">
                Перенести озвучку языка на сайт
              </SubmitButton>
            </ActionForm>
          ) : (
            <p className="text-sm text-ink-soft">Готовых записей этого языка пока нет: его озвучивает живой голос.</p>
          )}
          {voiceLog.length ? (
            <ul className="mt-3 flex flex-col gap-1 text-xs text-muted" data-testid="promote-log">
              {voiceLog.map((e) => (
                <li key={e.at}>
                  {date(e.at)} · {e.what} · фраз {e.phrases} · {e.by}
                </li>
              ))}
            </ul>
          ) : null}
        </Section>
      ) : null}

      <Section title="Прогресс" hint="Проверено карточек носителями, открытых замечаний, заданий.">
        <p className="text-sm">
          Проверено карточек: <b>{answered}</b> · замечаний ждут решения: <b>{cards.length}</b> · заданий: <b>{tasks.length}</b>
        </p>
        {dialog && dialog.turns ? (
          <p className="text-sm">
            Живой диалог: реплик {dialog.turns} · естественно {Math.round((dialog.share.natural ?? 0) * 100)} % · понятно{" "}
            {Math.round((dialog.share.clear ?? 0) * 100)} % · уважительно {Math.round((dialog.share.respectful ?? 0) * 100)} %
          </p>
        ) : null}
        <div className="mt-3 flex flex-col gap-3">
          {TASKS[layer]
            .filter((t) => t.type !== "book" || lang === "ko" || lang === "kk")
            .filter((t) => t.type !== "book_compare" || COMPARE_LANGS.includes(lang))
            .map((t) => (
              <NewTaskForm
                key={t.type}
                lang={lang}
                type={t.type}
                label={t.type === "dialog" && price ? `${t.label} (без ИИ, бесплатно)` : t.label}
                realLabel={t.type === "dialog" && price ? `Смоделировать моделью · ${price}` : undefined}
              />
            ))}
        </div>
      </Section>

      <Section title={`Карточки (${cards.length})`} hint="Решения — по одной на экране.">
        {cards.length ? (
          <>
            <ul className="flex flex-col gap-1 text-sm">
              {cards.slice(0, 10).map((c) => (
                <li key={c.id} className="rounded-card border border-line bg-paper px-3 py-2">
                  {c.componentRu}: {c.summary}
                </li>
              ))}
            </ul>
            <Link href={`/admin/languages/decisions?lang=${lang}&layer=${layer}`} className={`${btnCls} mt-2`} data-testid="layer-decisions">
              Решить по одной →
            </Link>
          </>
        ) : (
          <p className="text-sm text-ink-soft">Решать нечего.</p>
        )}
      </Section>

      {layer === "asr" ? (
        <Section title={`Кейсы распознавания (${asrCases.length})`} hint="Только с галочкой согласия, сам голос не храним.">
          {asrCases.length ? (
            <>
              <ul className="flex flex-col gap-1 text-sm">
                {asrCases.slice(0, 20).map((c) => (
                  <li key={c.id} className="rounded-card border border-line bg-paper px-3 py-2">
                    <span lang={lang}>«{c.heard}» → «{c.said}»</span>{" "}
                    <span className="text-muted">ошибок слов {Math.round(wordErrorShare(c.heard, c.said) * 100)} %</span>
                  </li>
                ))}
              </ul>
              <pre className="mt-2 overflow-x-auto rounded-card bg-linen p-3 text-xs" data-testid="asr-cases-json">
                {JSON.stringify(asrCases, null, 2)}
              </pre>
            </>
          ) : (
            <p className="text-sm text-ink-soft">Кейсов пока нет: расшифровка совпала со сказанным или заданий не было.</p>
          )}
        </Section>
      ) : null}

      <Section title="История" hint="Задания носителям, новые сверху.">
        {tasks.length ? (
          <ul className="flex flex-col gap-2">
            {tasks.map((t) => {
              const rw = rewards.get(t.linkId);
              return (
                <li key={`${t.linkId}-${t.layer}`} className="flex flex-col gap-1 rounded-card border border-line bg-paper p-3 text-sm" data-task={t.linkId.slice(0, 8)}>
                  <div className="flex flex-wrap items-center gap-2">
                    <b>{TYPE_RU[t.type] ?? t.type}</b>
                    <span>{t.reviewer}</span>
                    <Badge tone={t.status === "done" ? "ok" : t.status === "active" ? "info" : "off"}>
                      {t.status === "done" ? "готово" : t.status === "active" ? "идёт" : t.status === "expired" ? "истекло" : "отозвано"}
                    </Badge>
                    {rw ? <Badge tone={rw.status === "sent" ? "ok" : "near"}>{REWARD_RU[rw.status]}</Badge> : null}
                  </div>
                  <p className="text-ink-soft">
                    ответов {t.answered} из {t.cards}
                    {t.weight !== null ? ` · надёжность ${t.weight.toFixed(2)}` : ""} · {date(t.created_at)} · id {t.linkId.slice(0, 8)}
                  </p>
                  {t.status === "done" && rw?.status !== "sent" ? (
                    <Link href="/admin/languages/decisions" className="flex min-h-12 items-center underline">
                      Принять работу — на странице «Решить»
                    </Link>
                  ) : null}
                </li>
              );
            })}
          </ul>
        ) : (
          <p className="text-sm text-ink-soft">Заданий по этой части пока не было.</p>
        )}
        {log.length ? (
          <>
            <h3 className="mt-4 font-medium">Журнал этапов</h3>
            <ul className="flex flex-col gap-1 text-sm" data-testid="stage-log">
              {log.map((e) => (
                <li key={e.at}>
                  {date(e.at)} · {STAGE_RU[e.from]} → {STAGE_RU[e.to]} · {e.by}
                  {e.reason ? ` · ${e.reason}` : ""}
                </li>
              ))}
            </ul>
          </>
        ) : null}
      </Section>
    </Shell>
  );
}
