"use client";
// В2b (#1485): шаги родного — согласие (галочка, имя, кто он человеку из книги) → запись тем же рекордером (до 2 мин) →
// «спасибо». Свои записи с этого телефона (id + ключ удаления) — в localStorage, их можно удалить здесь же.
import { useEffect, useState } from "react";
import { clearDraft, Recorder, type Take } from "@/components/recorder";
import { loadDraft } from "@/components/recorder/draft";
import { Button, buttonCls, MAIN } from "@/components/ui/Button";
import { cardCls } from "@/components/ui/Card";
import { useT } from "@/lib/i18n/client";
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

export function VoiceRecordFlow({ token, max, left: left0, relations, needAb = [] }: { token: string; max: number; left: number; relations: string[]; needAb?: string[] }) {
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
  // #1908: закрыли вкладку до отправки — запись ждёт за согласием (галочку ставят заново: её на телефоне не храним)
  const [found, setFound] = useState(false);
  const draftKey = draftKeyOf(token);
  useEffect(() => {
    let alive = true;
    void loadDraft(draftKey).then((d) => {
      if (!alive || !d) return;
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

  const toRecord = () => {
    const e = consentError();
    setError(e ? t(e) : null);
    if (!e) setStep("record");
  };

  const onSend = async (tk: Take) => {
    const form = new FormData();
    form.set("agree", agree ? "1" : "");
    form.set("name", name.trim());
    form.set("relation", relation);
    if (relation === "other") form.set("relationText", relationText.trim());
    form.set("durationSec", String(Math.round(tk.durationSec)));
    form.set("audio", tk.blob, `voice.${tk.mime.includes("mp4") ? "m4a" : "webm"}`);
    const res = await fetch(`/api/voices/r/${encodeURIComponent(token)}`, { method: "POST", body: form }).catch(() => null);
    const data = (await res?.json().catch(() => null)) as { id?: string; ownerKey?: string; left?: number; message?: string } | null;
    if (!res?.ok || !data?.id || !data.ownerKey) {
      const msg = data?.message ?? t("fv.err.generic");
      setError(msg);
      throw new Error(msg);
    }
    await clearDraft(draftKey);
    setFound(false);
    const list = [...readMine(token), { id: data.id, key: data.ownerKey, name: name.trim() }];
    writeMine(token, list);
    setMine(list);
    setLeft(typeof data.left === "number" ? data.left : Math.max(0, left - 1));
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

  const again = () => {
    setAgree(false);
    setName("");
    setRelation("");
    setRelationText("");
    setTake((n) => n + 1);
    setStep("consent");
  };

  const full = left <= 0;

  return (
    <div className="flex flex-col gap-6">
      <p className="text-ink-soft" data-testid="voice-left">
        {t("fv.left", { n: Math.max(0, left), max })}
      </p>

      {step === "consent" && !full && (
        <section className={cardCls("paper", "md", "flex flex-col gap-4")} data-testid="voice-consent">
          {found && (
            <p role="status" data-testid="voice-found" className={cardCls("deep", "none", "px-4 py-3 text-ink")}>
              {t("fv.found")}
            </p>
          )}
          <h2 className="font-serif text-xl font-semibold">{t("fv.consent.title")}</h2>
          <label className="flex flex-col gap-1">
            <span>{t("fv.consent.name")}</span>
            <input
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
            <select className="min-h-12 rounded-button border border-line bg-paper px-3 text-ink" value={relation} onChange={(e) => setRelation(e.target.value)} data-testid="voice-relation">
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
            <input type="checkbox" className="mt-1 size-6 shrink-0 accent-seal" checked={agree} onChange={(e) => setAgree(e.target.checked)} data-testid="voice-agree" />
            <span>{t("fv.consent.agree")}</span>
          </label>
          {error && (
            <p className="text-danger" role="alert">
              {error}
            </p>
          )}
          <Button variant="primary" size="lg" className={MAIN} onClick={toRecord} data-testid="voice-next">
            {t("fv.consent.next")}
          </Button>
        </section>
      )}

      {step === "record" && (
        <section className={cardCls("paper", "md", "flex flex-col gap-4")} data-testid="voice-record">
          <h2 className="font-serif text-xl font-semibold">{t("fv.rec.title")}</h2>
          <p className="text-ink-soft">{t("fv.rec.hint")}</p>
          <Recorder key={take} maxSec={MAX_SEC} onSend={onSend} sendLabel={t("fv.rec.send")} draftKey={draftKey} draftMeta={{ name: name.trim(), relation, relationText: relationText.trim() }} />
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
              {!full && (
                <button type="button" className={buttonCls("secondary", "md")} onClick={again} data-testid="voice-again">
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
