"use client";
// В2b (#1485): шаги родного — согласие (галочка, имя, кто он человеку из книги) → запись тем же рекордером (до 2 мин) →
// «спасибо». Свои записи с этого телефона (id + ключ удаления) — в localStorage, их можно удалить здесь же.
import { useEffect, useState } from "react";
import { clearDraft, Recorder, type Take } from "@/components/recorder";
import { loadDraft } from "@/components/recorder/draft";
import { takeKey } from "@/components/recorder/uploaded";
import { Button, buttonCls, MAIN } from "@/components/ui/Button";
import { cardCls } from "@/components/ui/Card";
import { useEarlyFields } from "@/components/ui/useEarlyFields";
import { useT } from "@/lib/i18n/client";
import { ANSWER_LONG_MS, answerIn } from "@/lib/net-error";
import type { Key } from "@/lib/i18n/dict/ru";

type Mine = { id: string; key: string; name: string };
type Step = "consent" | "record" | "done";

const storeKey = (token: string) => `kniga:voices:${token.slice(0, 16)}`;
/** #1908: запись, которую не успели отправить, — на этом телефоне и только для этой ссылки. */
const draftKeyOf = (token: string) => `voice:${token.slice(0, 16)}`;
const MAX_SEC = 120;

function readMine(token: string): Mine[] {
  try {
    const raw = JSON.parse(localStorage.getItem(storeKey(token)) ?? "[]") as unknown;
    return Array.isArray(raw) ? (raw.filter((m) => m && typeof m.id === "string" && typeof m.key === "string") as Mine[]) : [];
  } catch {
    return [];
  }
}

function writeMine(token: string, list: Mine[]) {
  try {
    localStorage.setItem(storeKey(token), JSON.stringify(list));
  } catch {
    /* приватный режим — запись останется, удалить можно будет через семью */
  }
}

export interface VoiceRecordFlowProps {
  token: string;
  max: number;
  left: number;
  relations: string[];
  needAb?: string[];
  /** П1 (флаг kin_one_screen): согласие и запись — на одном экране; false — шаг за шагом, как раньше */
  oneScreen?: boolean;
  /** #816 (флаг send_on_done): «Готово» само отправляет голос через 10 секунд; false — как раньше */
  autoSend?: boolean;
}

export function VoiceRecordFlow({ token, max, left: left0, relations, needAb = [], oneScreen = false, autoSend = false }: VoiceRecordFlowProps) {
  const { t } = useT();
  const [step, setStep] = useState<Step>("consent");
  const [left, setLeft] = useState(left0);
  const [agree, setAgree] = useState(false);
  const [name, setName] = useState("");
  const [relation, setRelation] = useState("");
  const [relationText, setRelationText] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [note, setNote] = useState<string | null>(null);
  const [mine, setMine] = useState<Mine[]>([]);
  const [take, setTake] = useState(0);
  // П1: последняя отправленная запись («Записать заново») и та, которую новая запись заменит
  const [sent, setSent] = useState<Mine | null>(null);
  const [replace, setReplace] = useState<Mine | null>(null);
  // #1908: закрыли вкладку до отправки — запись ждёт за согласием (галочку ставят заново: её на телефоне не храним)
  const [found, setFound] = useState(false);
  // П1, один экран: найденная запись закрыта целиком (ни прослушать, ни отправить), пока согласие не отмечено заново
  const [checked, setChecked] = useState(false);
  const [opened, setOpened] = useState(false);
  // #2092: имя, «кем приходитесь» и согласие, заполненные до загрузки скриптов, — в состояние
  const early = useEarlyFields<HTMLElement>((field, value) => {
    if (field === "name") setName(value);
    else if (field === "relation") setRelation(value);
    else if (field === "agree") setAgree(value === "true");
  });
  const draftKey = draftKeyOf(token);
  useEffect(() => {
    let alive = true;
    void loadDraft(draftKey).then((d) => {
      if (!alive) return;
      setChecked(true);
      if (!d) return;
      const str = (v: unknown) => (typeof v === "string" ? v : "");
      const rel = str(d.meta.relation);
      setFound(true);
      setName((v) => v || str(d.meta.name));
      setRelation((v) => v || (relations.includes(rel) ? rel : ""));
      setRelationText((v) => v || str(d.meta.relationText));
    });
    return () => {
      alive = false;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps -- один раз при открытии ссылки
  }, [draftKey]);
  // П1 (#1591): свои записи со старым согласием — кнопка «разрешить в аудиокниге»; разрешённые убираем из списка
  const [abLeft, setAbLeft] = useState<string[]>(needAb);

  // свои записи — из этого браузера (localStorage), уже после гидратации: на сервере списка нет
  useEffect(() => {
    const id = window.setTimeout(() => setMine(readMine(token)), 0);
    return () => window.clearTimeout(id);
  }, [token]);

  const consentError = (): Key | null => {
    if (!agree) return "fv.err.consent_required";
    if (!name.trim()) return "fv.err.name_required";
    if (!relation || (relation === "other" && !relationText.trim())) return "fv.err.relation_required";
    return null;
  };

  // П1: пока не всё заполнено, запись на том же экране закрыта; сервер проверяет согласие сам, как и раньше
  const locked = oneScreen && consentError() ? t("fv.one.need") : null;
  if (oneScreen && !locked && !opened) setOpened(true);

  const toRecord = () => {
    const e = consentError();
    setError(e ? t(e) : null);
    if (!e) setStep("record");
  };

  const onSend = async (tk: Take) => {
    setError(null);
    const form = new FormData();
    form.set("agree", agree ? "1" : "");
    form.set("name", name.trim());
    form.set("relation", relation);
    if (relation === "other") form.set("relationText", relationText.trim());
    form.set("durationSec", String(Math.round(tk.durationSec)));
    form.set("key", await takeKey(tk, draftKey)); // #816: ответ потерялся — повтор не создаст второй голос
    form.set("audio", tk.blob, `voice.${tk.mime.includes("mp4") ? "m4a" : "webm"}`);
    const res = await fetch(`/api/voices/r/${encodeURIComponent(token)}`, { method: "POST", body: form, signal: answerIn(ANSWER_LONG_MS) });
    const data = (await res.json().catch(() => null)) as { id?: string; ownerKey?: string; left?: number; message?: string } | null;
    // причину показывает рекордер — над «Отправить», один раз; запись остаётся у человека
    if (!res.ok || !data?.id || !data.ownerKey) throw new Error(data?.message ?? t("fv.err.generic"));
    await clearDraft(draftKey);
    setFound(false);
    setOpened(false);
    const fresh: Mine = { id: data.id, key: data.ownerKey, name: name.trim() };
    let list = [...readMine(token), fresh];
    let free = typeof data.left === "number" ? data.left : Math.max(0, left - 1);
    writeMine(token, list);
    // П1: «Записать заново» — прежнюю запись убираем только теперь, когда новая уже на сервере; не убралась — обе в списке ниже
    if (replace) {
      const old = await fetch(`/api/voices/r/${encodeURIComponent(token)}/${replace.id}`, { method: "DELETE", headers: { "x-voice-key": replace.key } }).catch(() => null);
      if (old && (old.ok || old.status === 404)) {
        list = list.filter((x) => x.id !== replace.id);
        writeMine(token, list);
        if (old.ok) free = Math.min(max, free + 1);
      }
      setReplace(null);
    }
    setMine(list);
    setSent(fresh);
    setLeft(free);
    setError(null);
    setStep("done");
  };

  const remove = async (m: Mine) => {
    if (!window.confirm(t("fv.mine.confirm"))) return;
    const res = await fetch(`/api/voices/r/${encodeURIComponent(token)}/${m.id}`, { method: "DELETE", headers: { "x-voice-key": m.key } }).catch(() => null);
    if (res && (res.ok || res.status === 404)) {
      const list = readMine(token).filter((x) => x.id !== m.id);
      writeMine(token, list);
      setMine(list);
      if (res.ok) setLeft((n) => Math.min(max, n + 1));
      setNote(t("fv.mine.deleted"));
    } else setNote(t("fv.err.generic"));
  };

  const allowAudiobook = async (m: Mine) => {
    const res = await fetch(`/api/voices/r/${encodeURIComponent(token)}/${m.id}`, { method: "PATCH", headers: { "x-voice-key": m.key } }).catch(() => null);
    if (res?.ok) {
      setAbLeft((l) => l.filter((x) => x !== m.id));
      setNote(t("fv.mine.abDone"));
    } else setNote(t("fv.err.generic"));
  };

  /** П1: та же запись ещё раз — имя и «кем приходится» остаются, согласие отмечают заново */
  const redo = () => {
    setReplace(sent);
    setAgree(false);
    setTake((n) => n + 1);
    setStep("consent");
  };

  const again = () => {
    setReplace(null);
    setAgree(false);
    setName("");
    setRelation("");
    setRelationText("");
    setTake((n) => n + 1);
    setStep("consent");
  };

  const full = left <= 0;

  const fields = (
    <>
      <h2 className="font-serif text-xl font-semibold">{t("fv.consent.title")}</h2>
      <label className="flex flex-col gap-1">
        <span>{t("fv.consent.name")}</span>
        <input
          name="name"
          className="min-h-12 rounded-button border border-line bg-paper px-3 text-ink"
          value={name}
          maxLength={60}
          autoComplete="given-name"
          placeholder={t("fv.consent.namePh")}
          onChange={(e) => setName(e.target.value)}
          data-testid="voice-name"
        />
      </label>
      <label className="flex flex-col gap-1">
        <span>{t("fv.consent.relation")}</span>
        <select name="relation" className="min-h-12 rounded-button border border-line bg-paper px-3 text-ink" value={relation} onChange={(e) => setRelation(e.target.value)} data-testid="voice-relation">
          <option value="">{t("fv.consent.relationPick")}</option>
          {relations.map((r) => (
            <option key={r} value={r}>
              {t(`fv.rel.${r}` as Key)}
            </option>
          ))}
        </select>
      </label>
      {relation === "other" && (
        <label className="flex flex-col gap-1">
          <span>{t("fv.consent.relationText")}</span>
          <input
            className="min-h-12 rounded-button border border-line bg-paper px-3 text-ink"
            value={relationText}
            maxLength={40}
            placeholder={t("fv.consent.relationTextPh")}
            onChange={(e) => setRelationText(e.target.value)}
            data-testid="voice-relation-text"
          />
        </label>
      )}
      <label className="flex min-h-12 items-start gap-3">
        <input name="agree" type="checkbox" className="mt-1 size-6 shrink-0 accent-seal" checked={agree} onChange={(e) => setAgree(e.target.checked)} data-testid="voice-agree" />
        <span>{t("fv.consent.agree")}</span>
      </label>
    </>
  );
  const recorder = <Recorder key={take} maxSec={MAX_SEC} onSend={onSend} sendLabel={t("fv.rec.send")} locked={locked} autoSend={autoSend} draftKey={draftKey} draftMeta={{ name: name.trim(), relation, relationText: relationText.trim() }} />;

  return (
    <div className="flex flex-col gap-6">
      <p className="text-ink-soft" data-testid="voice-left">
        {t("fv.left", { n: Math.max(0, left), max })}
      </p>

      {step === "consent" && !full && (
        <section ref={early} className={cardCls("paper", "md", "flex flex-col gap-4")} data-testid="voice-consent">
          {found && !(oneScreen && opened) && (
            <p role="status" data-testid="voice-found" className={cardCls("deep", "none", "px-4 py-3 text-ink")}>
              {t("fv.found")}
            </p>
          )}
          {fields}
          {error && (
            <p className="text-danger" role="alert">
              {error}
            </p>
          )}
          {oneScreen ? (
            <div className="flex flex-col gap-3 border-t border-line pt-4" data-testid="voice-record">
              <p className="text-ink-soft">{t("fv.rec.hint")}</p>
              {!checked ? null : found && !opened ? <p data-testid="record-locked">{locked}</p> : recorder}
            </div>
          ) : (
            <Button variant="primary" size="lg" className={MAIN} onClick={toRecord} data-testid="voice-next">
              {t("fv.consent.next")}
            </Button>
          )}
        </section>
      )}

      {step === "record" && (
        <section className={cardCls("paper", "md", "flex flex-col gap-4")} data-testid="voice-record">
          <h2 className="font-serif text-xl font-semibold">{t("fv.rec.title")}</h2>
          <p className="text-ink-soft">{t("fv.rec.hint")}</p>
          {recorder}
          {error && (
            <p className="text-danger" role="alert">
              {error}
            </p>
          )}
        </section>
      )}

      {(step === "done" || (full && step === "consent")) && (
        <section className={cardCls("paper", "md", "flex flex-col gap-3")} data-testid={step === "done" ? "voice-done" : "voice-full"}>
          {step === "done" ? (
            <>
              <h2 className="font-serif text-xl font-semibold">{t("fv.done.title")}</h2>
              <p className="text-elder text-ink-soft">{t("fv.done.text")}</p>
              {oneScreen && !full && sent && mine.some((m) => m.id === sent.id) && (
                <button type="button" className={buttonCls("secondary", "md")} onClick={redo} data-testid="voice-redo">
                  {t("fv.done.redo")}
                </button>
              )}
              {!full && (
                <button type="button" className={buttonCls(oneScreen ? "quiet" : "secondary", "md")} onClick={again} data-testid="voice-again">
                  {t("fv.done.again")}
                </button>
              )}
            </>
          ) : (
            <p className="text-elder text-ink-soft">{t("fv.full")}</p>
          )}
        </section>
      )}

      {mine.length > 0 && (
        <section className="flex flex-col gap-3" data-testid="voice-mine">
          <h2 className="font-serif text-lg font-semibold">{t("fv.mine.title")}</h2>
          {mine.map((m) => (
            <div key={m.id} className="flex flex-wrap items-center justify-between gap-3 border-b border-line pb-3">
              <span>{t("fv.mine.item", { name: m.name })}</span>
              <button type="button" className={buttonCls("quiet", "md")} onClick={() => void remove(m)} data-testid="voice-delete">
                {t("fv.mine.delete")}
              </button>
              {abLeft.includes(m.id) && (
                <div className="flex w-full flex-col gap-2" data-testid="voice-ab">
                  <p className="text-ink-soft">{t("fv.mine.abNote")}</p>
                  <button type="button" className={buttonCls("secondary", "md", "self-start")} onClick={() => void allowAudiobook(m)} data-testid="voice-ab-allow">
                    {t("fv.mine.ab")}
                  </button>
                </div>
              )}
            </div>
          ))}
          {note && <p className="text-ink-soft" aria-live="polite">{note}</p>}
        </section>
      )}
    </div>
  );
}
