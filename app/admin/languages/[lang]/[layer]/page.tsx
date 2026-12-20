// /admin/languages/<язык>/<слой> — Л2e (#1306, флаг review_v2): страница слоя языка. Ворота и лестница (у «Книги на языке
// рассказа»), карточки (находки → «Решения»), история: задания носителям (с «Принять сессию») и журнал ступеней.
import type { Metadata } from "next";
import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { Badge, Notice, Section, btnCls, btnGhostCls, inputCls } from "@/components/admin/ui";
import { readN2Answer, asrCaseOf, wordErrorShare, dialogTally } from "@/app/review/_lib/n2/core";
import { COMPARE_LANGS } from "@/app/review/_lib/n2/fixtures";
import { dialogPrice } from "@/lib/review/n2/seeds";
import { langsStore } from "@/lib/db/langs";
import { n2Rows } from "@/app/review/_lib/n2/store";
import { flag } from "@/lib/flags";
import { isAdminConfigured, isLab } from "../../../ai/_lib/session";
import { stageAction, acceptSessionAction, promoteLangVoiceAction } from "../../actions";
import { libraryCount, promoteLog } from "../../_lib/decisions";
import { overview, type GateCard } from "../../_lib/data";
import { GATED, LANG_RU, LAYER_RU, STAGES, STAGE_RU, isLang, isLayer, layerApplies, prevStage, type Gate, type Layer } from "../../_lib/model";
import { rewardsOf, type RewardRow } from "../../_lib/rewards";
import { stageLog } from "../../_lib/stages";
import { kvReady } from "../../_lib/kv";
import { DbHint } from "../../_ui/DbHint";
import { NewTaskForm } from "../../_ui/NewTaskForm";
import { Shell, one, type SearchParams } from "../../_ui/Shell";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Слой языка · админка · Книга семьи", robots: { index: false, follow: false } };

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
  return (
    <form action={stageAction} className="flex flex-1 flex-col gap-2">
      <input type="hidden" name="layer" value="story_book" />
      <input type="hidden" name="lang" value={g.lang} />
      <input type="hidden" name="to" value={to} />
      <input type="hidden" name="back" value={back} />
      <input name="reason" placeholder="Почему (в журнал)" className={inputCls} />
      <button type="submit" className={ghost ? btnGhostCls : btnCls} data-testid={testId}>
        {label}
      </button>
    </form>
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
        <Notice tone="info">Экран включается флагом review_v2 (превью / staging).</Notice>
      </Shell>
    );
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
      {gate ? (
        <Section title={`Книга · ${LANG_RU[lang]}`} hint="Лестница языка: выключен → eval → носители → пилот → для всех. Решает Данил; каждый шаг — в журнал.">
          <ol className="flex flex-wrap gap-1 text-sm" aria-label="Лестница" data-testid="stage-ladder">
            {STAGES.map((s) => (
              <li key={s} className={`rounded-button border px-3 py-1 ${s === gate.stage ? "border-ink bg-ink text-paper" : "border-line text-ink-soft"}`}>
                {STAGE_RU[s]}
              </li>
            ))}
          </ol>
          <ul className="mt-3 flex flex-col gap-2 text-sm" data-testid="gate-card">
            <GateLine title="eval" g={gate.eval} />
            <GateLine title="носители" g={gate.reviewers} />
            <GateLine title="пилот" g={gate.pilot} />
          </ul>
          <p className="mt-2 text-xs text-muted" data-testid="gate-report-date">
            {o.report
              ? `Отчёт eval «Языки двумя путями»: ${date(o.report.at)}${o.report.sha ? ` · коммит ${o.report.sha.slice(0, 7)}` : ""} (eval/baseline/langs-two-ways.json).`
              : "Отчёта eval «Языки двумя путями» в репозитории нет (eval/baseline/langs-two-ways.json)."}
          </p>
          <p className="mt-2 text-xs text-muted">
            Ступень читает сборка главы (Л2b-1): на «пилоте» — семьи с book_native_lang в labs, на «для всех» — все с book_any_lang. Потолок в коде:{" "}
            <b>{STAGE_RU[gate.ceiling]}</b>
            {gate.ceilingNote ? ` — ${gate.ceilingNote}` : ""}. Пилот — только агрегаты; меньше 5 семей — «мало данных».
          </p>
          <div className="mt-3 flex flex-col gap-3 sm:flex-row">
            {gate.next && gate.next !== "on" ? (
              <StageForm g={gate} back={backTo} to={gate.next} label={`Следующая ступень: ${STAGE_RU[gate.next]}${gate.ready ? "" : " (ворота не зелёные)"}`} testId="stage-next" />
            ) : null}
            {gate.stage === "pilot" && gate.next === "on" ? <StageForm g={gate} back={backTo} to="on" label="Включить для всех" testId="stage-on" /> : null}
            {prevStage(gate.stage) ? <StageForm g={gate} back={backTo} to={prevStage(gate.stage)!} label="Откатить" testId="stage-back" ghost /> : null}
          </div>
        </Section>
      ) : null}

      {layer === "voice" ? (
        <Section
          title={`Голос · ${LANG_RU[lang]} → прод`}
          hint="Перенос озвучки, выбранной на staging, в прод байт в байт (workflow voice-promote, apply) — только фразы этого языка. Решает суперадмин; каждый перенос — в журнал."
        >
          {voiceCount ? (
            <form action={promoteLangVoiceAction} className="flex flex-col gap-2" data-testid="promote-lang">
              <input type="hidden" name="lang" value={lang} />
              <input type="hidden" name="back" value={backTo} />
              <p className="text-sm">
                Фраз языка в студийной библиотеке: <b>{voiceCount}</b>. Если хоть одна не готова на staging — перенос не начнётся (отчёт — комментарием в #1341).
              </p>
              <input name="confirm" inputMode="numeric" placeholder={`Напишите ${voiceCount}, чтобы подтвердить`} className={inputCls} data-testid="promote-lang-confirm" />
              <button type="submit" className={btnGhostCls} data-testid="promote-lang-voice">
                Перенести озвучку языка в прод
              </button>
            </form>
          ) : (
            <p className="text-sm text-ink-soft">Фраз этого языка в студийной библиотеке пока нет — его озвучивает живой синтез.</p>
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

      <Section title="Прогресс" hint="Проверено карточек носителями, открытых находок, заданий.">
        <p className="text-sm">
          Проверено карточек: <b>{answered}</b> · находок ждут решения: <b>{cards.length}</b> · заданий: <b>{tasks.length}</b>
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
                label={t.type === "dialog" && price ? `${t.label} (заглушка ИИ, бесплатно)` : t.label}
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
        <Section title={`Кейсы распознавания (${asrCases.length})`} hint="Только с галочкой согласия; аудио не храним. В eval/asr-cases — Actions → asr-cases-export (база staging / prod) → PR; или копией блока ниже.">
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

      <Section title="История" hint="Задания носителям (новые сверху). «Принять сессию» — награда носителю (−50 %, за 3 сессии — 100 %; не чаще раза в месяц).">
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
                    <form action={acceptSessionAction}>
                      <input type="hidden" name="link" value={t.linkId} />
                      <input type="hidden" name="lang" value={t.lang} />
                      <input type="hidden" name="back" value={backTo} />
                      <button type="submit" className={btnGhostCls} data-testid="accept-session">
                        Принять сессию
                      </button>
                    </form>
                  ) : null}
                </li>
              );
            })}
          </ul>
        ) : (
          <p className="text-sm text-ink-soft">Заданий по этому слою пока не было.</p>
        )}
        {log.length ? (
          <>
            <h3 className="mt-4 font-medium">Журнал ступеней</h3>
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
