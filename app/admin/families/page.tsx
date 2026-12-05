// /admin/families — наша админка «Семьи» (#201): все семьи (family и kiosk), источник, главы готово / всего,
// статус книги, цена книги (тариф + допы из demo_orders), расход ИИ, ссылки на семью, книгу и словарь имён.
// Вход — наш ADMIN_PIN (cookie та же, что у /admin и /admin/ai). Токены семей — только в ссылках этой страницы.
// #223: флаги функций — список с описанием и где включены; у семьи — переключатели families.labs.
// #587: «Киоск на v2» — переключатель (app_settings, поверх флага окружения kiosk_v2) и список KIOSK_LABS новой семьи киоска.
// Чат P4: режим семьи «v1 / v2 / новая v2» — готовый набор labs одной операцией (lib/flags/presets.ts); запись "!имя"
// выключает флаг семье поверх окружения (staging включает все флаги). У «Киоск на v2» — режим новых семей киоска.
// Чат D3: «Режим семьи по приглашению» — какой набор labs получает семья по /start?invite=… (app_settings, invite_mode).
import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { Badge, fmtUsd, Notice } from "@/components/admin/ui";
import { env } from "@/lib/env";
import { currentEnvFlags, flag, flagValues, FLAG_NAMES, FLAGS, isFlagName, isLabOff, type FlagName } from "@/lib/flags";
import { formatKzt } from "@/lib/payments/plans";
import { isAdmin, isAdminConfigured } from "../ai/_lib/session";
import { buildAdminFamilies, filterAdminFamilies, gapsLabel, labsCount, priceLabel, totals, type AdminFamily, type SourceView } from "./_lib/families";
import { clearFamilyLabOff, familyForMode, loadAdminFamilyRows, setFamilyLab, setFamilyLabs } from "./_lib/load";
import { kioskNewFamilyLabs, kioskV2State, setKioskMode, setKioskV2, type KioskV2ModeState } from "@/lib/flags/kiosk-switch";
import { inviteMode, setInviteMode } from "@/lib/flags/invite-switch";
import { FAMILY_MODES, inviteModeLabs, KIOSK_MODES, MODE_HINTS, MODE_LABELS, PLUS_FLAGS, isFamilyMode, isKioskMode, modeLabs, modeOf, type FamilyMode, type InviteModeSetting, type KioskMode, type KioskModeSetting } from "@/lib/flags/presets";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Семьи · админка · Книга семьи", robots: { index: false, follow: false } };

type Search = Promise<Record<string, string | string[] | undefined>>;

const VIEWS: { view: SourceView; label: string }[] = [
  { view: "all", label: "Все" },
  { view: "family", label: "Сами (/start)" },
  { view: "kiosk", label: "Киоск АКНЦ" },
];

const BOOK: Record<AdminFamily["book"]["status"], { label: string; tone: "ok" | "near" | "over" | "off" | "info" }> = {
  none: { label: "нет книги", tone: "off" },
  draft: { label: "черновик", tone: "info" },
  building: { label: "собирается", tone: "near" },
  ready: { label: "готова", tone: "ok" },
  failed: { label: "ошибка сборки", tone: "over" },
};

const date = (iso: string) =>
  new Intl.DateTimeFormat("ru-RU", { timeZone: "Asia/Almaty", day: "2-digit", month: "2-digit", hour: "2-digit", minute: "2-digit" }).format(new Date(iso));

const link = "flex min-h-12 items-center rounded-button border border-line bg-paper px-4 text-sm";

function href(view: SourceView, hideDemo: boolean): string {
  const q = new URLSearchParams();
  if (view !== "all") q.set("source", view);
  if (hideDemo) q.set("demo", "hide");
  const s = q.toString();
  return `/admin/families${s ? `?${s}` : ""}`;
}

const ISSUES = "https://github.com/prokodan/kniga-semyi/issues";

/** Куда вернуться после переключения: только эта страница (с её фильтрами), без чужих адресов. */
function backTo(raw: FormDataEntryValue | null, kind: "ok" | "err", message: string): never {
  const path = typeof raw === "string" && /^\/admin\/families(\?[^#]*)?$/.test(raw) ? raw : "/admin/families";
  const u = new URL(path, "http://x");
  u.searchParams.delete("ok");
  u.searchParams.delete("err");
  u.searchParams.delete("confirm");
  u.searchParams.set(kind, message);
  redirect(`${u.pathname}${u.search}`);
}

async function toggleLabAction(fd: FormData) {
  "use server";
  const ret = fd.get("return");
  if (!(await isAdmin())) backTo(ret, "err", "Сессия истекла — введите PIN ещё раз в /admin.");
  const familyId = String(fd.get("family") ?? "");
  const name = String(fd.get("flag") ?? "");
  const on = fd.get("on") === "1";
  if (!familyId || !isFlagName(name)) backTo(ret, "err", "Неизвестный флаг или семья.");
  let message: string;
  try {
    await setFamilyLab(familyId, name, on);
    message = `${name}: ${on ? "включён" : "выключен"} семье ${familyId.slice(0, 8)}`;
  } catch (e) {
    console.error("[admin/families] labs:", e instanceof Error ? e.message : e);
    backTo(ret, "err", `Не удалось изменить флаг: ${e instanceof Error ? e.message : String(e)}`);
  }
  revalidatePath("/admin/families");
  backTo(ret, "ok", message);
}

/** Чат P4: кнопка «⊘ имя — выключен семье»: снять запрет "!имя" — флаг снова решают окружение и labs. */
async function clearLabOffAction(fd: FormData) {
  "use server";
  const ret = fd.get("return");
  if (!(await isAdmin())) backTo(ret, "err", "Сессия истекла — введите PIN ещё раз в /admin.");
  const familyId = String(fd.get("family") ?? "");
  const name = String(fd.get("flag") ?? "");
  if (!familyId || !isFlagName(name)) backTo(ret, "err", "Неизвестный флаг или семья.");
  try {
    await clearFamilyLabOff(familyId, name);
  } catch (e) {
    console.error("[admin/families] labs:", e instanceof Error ? e.message : e);
    backTo(ret, "err", `Не удалось изменить флаг: ${e instanceof Error ? e.message : String(e)}`);
  }
  revalidatePath("/admin/families");
  backTo(ret, "ok", `${name}: запрет снят у семьи ${familyId.slice(0, 8)} — решает окружение`);
}

/** Куда вернуться за подтверждением: та же страница + ?confirm=<семья>:<режим> (карточка покажет вопрос). */
function askConfirm(raw: FormDataEntryValue | null, familyId: string, mode: FamilyMode): never {
  const path = typeof raw === "string" && /^\/admin\/families(\?[^#]*)?$/.test(raw) ? raw : "/admin/families";
  const u = new URL(path, "http://x");
  u.searchParams.delete("ok");
  u.searchParams.delete("err");
  u.searchParams.set("confirm", `${familyId}:${mode}`);
  redirect(`${u.pathname}${u.search}#family-${familyId}`);
}

/**
 * Чат P4: режим семьи — labs переписываются целиком одной операцией. У семьи уже есть записи — сначала вопрос
 * «Режим меняется посреди интервью» (без JS: возврат на страницу с ?confirm=, кнопка «Да, сменить» шлёт confirmed=1).
 */
async function familyModeAction(fd: FormData) {
  "use server";
  const ret = fd.get("return");
  if (!(await isAdmin())) backTo(ret, "err", "Сессия истекла — введите PIN ещё раз в /admin.");
  const familyId = String(fd.get("family") ?? "");
  const mode = fd.get("mode");
  if (!/^[0-9a-f-]{36}$/.test(familyId) || !isFamilyMode(mode)) backTo(ret, "err", "Неизвестный режим или семья.");
  let step: "same" | "ask" | "done";
  try {
    const fam = await familyForMode(familyId);
    if (modeOf(fam.labs, fam.source) === mode) step = "same";
    else if (fam.records > 0 && fd.get("confirmed") !== "1") step = "ask";
    else {
      await setFamilyLabs(familyId, modeLabs(mode, fam.source));
      step = "done";
    }
  } catch (e) {
    console.error("[admin/families] режим:", e instanceof Error ? e.message : e);
    backTo(ret, "err", `Не удалось сменить режим: ${e instanceof Error ? e.message : String(e)}`);
  }
  if (step === "same") backTo(ret, "ok", `Режим семьи ${familyId.slice(0, 8)} уже «${MODE_LABELS[mode]}»`);
  if (step === "ask") askConfirm(ret, familyId, mode);
  revalidatePath("/admin/families");
  backTo(ret, "ok", `Режим «${MODE_LABELS[mode]}» — семье ${familyId.slice(0, 8)}`);
}

/** Чат P4: режим новых семей киоска — «v2» / «новая v2» / не выбран (app_settings, ключ kiosk_v2_mode). */
async function kioskModeAction(fd: FormData) {
  "use server";
  const ret = fd.get("return");
  if (!(await isAdmin())) backTo(ret, "err", "Сессия истекла — введите PIN ещё раз в /admin.");
  const v = String(fd.get("kiosk_mode") ?? "");
  const mode: KioskModeSetting | undefined = isKioskMode(v) ? v : v === "env" ? null : undefined;
  if (mode === undefined) backTo(ret, "err", "Неизвестный режим киоска.");
  try {
    await setKioskMode(mode);
  } catch (e) {
    console.error("[admin/families] kiosk_v2_mode:", e instanceof Error ? e.message : e);
    backTo(ret, "err", `Не удалось выбрать режим киоска: ${e instanceof Error ? e.message : String(e)}`);
  }
  revalidatePath("/admin/families");
  backTo(ret, "ok", mode === null ? "Режим новых семей киоска: как в окружении" : `Режим новых семей киоска: «${MODE_LABELS[mode]}»`);
}

async function kioskV2Action(fd: FormData) {
  "use server";
  const ret = fd.get("return");
  if (!(await isAdmin())) backTo(ret, "err", "Сессия истекла — введите PIN ещё раз в /admin.");
  const v = String(fd.get("kiosk_v2") ?? "");
  const setting = v === "on" ? true : v === "off" ? false : v === "env" ? null : undefined;
  if (setting === undefined) backTo(ret, "err", "Неизвестное значение переключателя.");
  try {
    await setKioskV2(setting);
  } catch (e) {
    console.error("[admin/families] kiosk_v2:", e instanceof Error ? e.message : e);
    backTo(ret, "err", `Не удалось переключить «Киоск на v2»: ${e instanceof Error ? e.message : String(e)}`);
  }
  revalidatePath("/admin/families");
  backTo(ret, "ok", setting === null ? "«Киоск на v2»: как в окружении" : `«Киоск на v2»: ${setting ? "включён" : "выключен"} вручную`);
}

/** Чат M (#848): подпись режима под кнопками выбора — что режим добавляет («новая v2+»). */
function ModeHints({ modes }: { modes: readonly FamilyMode[] }) {
  const withHint = modes.filter((m) => MODE_HINTS[m]);
  if (!withHint.length) return null;
  return (
    <p className="text-sm text-muted" data-mode-hint>
      {withHint.map((m) => `«${MODE_LABELS[m]}» — ${MODE_HINTS[m]}`).join("; ")}
    </p>
  );
}

function KioskV2Section({ state, returnTo }: { state: KioskV2ModeState; returnTo: string }) {
  const newLabs = kioskNewFamilyLabs({ ...state, on: true });
  const envNew = flag("multi_topic") && flag("long_record");
  const envPlus = envNew && PLUS_FLAGS.every((n) => flag(n));
  const modes: { value: KioskMode | "env"; label: string; current: boolean }[] = [
    ...KIOSK_MODES.map((m) => ({ value: m, label: MODE_LABELS[m], current: state.mode === m })),
    { value: "env", label: `Не выбирать — как в окружении (${envPlus ? "новая v2+" : envNew ? "новая v2" : "v2"})`, current: state.mode === null },
  ];
  const why = state.source === "admin" ? "вручную в админке" : `окружением (${env.vercelEnv()})`;
  const buttons: { value: "on" | "off" | "env"; label: string; current: boolean }[] = [
    { value: "on", label: "Включить", current: state.setting === true },
    { value: "off", label: "Выключить", current: state.setting === false },
    { value: "env", label: `Как в окружении (${state.envOn ? "включён" : "выключен"})`, current: state.setting === null },
  ];
  return (
    <section className="flex flex-col gap-3 rounded-card border border-line bg-paper p-4 text-sm" aria-label="Киоск на v2" data-kiosk-v2={state.on ? "on" : "off"}>
      <h2 className="flex flex-wrap items-center gap-2 font-serif text-lg">
        Киоск на v2 <Badge tone={state.on ? "ok" : "off"}>{state.on ? "включён" : "выключен"}</Badge>
      </h2>
      <p className="text-ink-soft">
        Сейчас {state.on ? "включён" : "выключен"} {why}. Включён — новая семья из киоска АКНЦ сразу получает в labs флаги ниже (интервью по
        костяку, связные главы, согласие галочкой); выключен — семья киоска без labs, киоск и кабинет центра v1. Уже созданные семьи не
        меняются — им флаги включают кнопками в карточке.
      </p>
      <div className="flex flex-wrap gap-2">
        {buttons.map((b) => (
          <form key={b.value} action={kioskV2Action}>
            <input type="hidden" name="kiosk_v2" value={b.value} />
            <input type="hidden" name="return" value={returnTo} />
            <button
              type="submit"
              aria-pressed={b.current}
              className={`flex min-h-12 items-center rounded-button border px-4 text-sm ${b.current ? "border-ink bg-ink text-paper" : "border-line bg-paper text-ink"}`}
            >
              {b.current ? `✓ ${b.label}` : b.label}
            </button>
          </form>
        ))}
      </div>
      <div className="flex flex-col gap-2" role="group" aria-label="Режим новых семей киоска" data-kiosk-mode={state.mode ?? "env"}>
        <p className="text-ink-soft">
          Режим новых семей киоска: «v2» — точно как в проде: флаги киоска, остальные выключены записями «!» (в их числе «Один ответ —
          несколько историй» и запись до 20 минут) — и там, где окружение включает все флаги; «новая v2» — с этими двумя. «Не выбирать» — как раньше: эти два флага решает
          окружение. Действует, пока «Киоск на v2» включён.
        </p>
        <div className="flex flex-wrap gap-2">
          {modes.map((b) => (
            <form key={b.value} action={kioskModeAction}>
              <input type="hidden" name="kiosk_mode" value={b.value} />
              <input type="hidden" name="return" value={returnTo} />
              <button
                type="submit"
                aria-pressed={b.current}
                className={`flex min-h-12 items-center rounded-button border px-4 text-sm ${b.current ? "border-ink bg-ink text-paper" : "border-line bg-paper text-ink"}`}
              >
                {b.current ? `✓ ${b.label}` : b.label}
              </button>
            </form>
          ))}
        </div>
        <ModeHints modes={KIOSK_MODES} />
      </div>
      <p className="text-muted">Флаги новой семьи киоска ({newLabs.length}, lib/flags/kiosk.ts · lib/flags/presets.ts · docs/v2/KIOSK_V2.md):</p>
      <p className="font-mono" data-kiosk-labs>
        {newLabs.join(", ")}
      </p>
    </section>
  );
}

/** Чат D3: режим семьи по приглашению команды — «v2» / «новая v2» / не выбран (app_settings, ключ invite_mode). */
async function inviteModeAction(fd: FormData) {
  "use server";
  const ret = fd.get("return");
  if (!(await isAdmin())) backTo(ret, "err", "Сессия истекла — введите PIN ещё раз в /admin.");
  const v = String(fd.get("invite_mode") ?? "");
  const mode: InviteModeSetting | undefined = isKioskMode(v) ? v : v === "none" ? null : undefined;
  if (mode === undefined) backTo(ret, "err", "Неизвестный режим приглашения.");
  try {
    await setInviteMode(mode);
  } catch (e) {
    console.error("[admin/families] invite_mode:", e instanceof Error ? e.message : e);
    backTo(ret, "err", `Не удалось выбрать режим приглашения: ${e instanceof Error ? e.message : String(e)}`);
  }
  revalidatePath("/admin/families");
  backTo(ret, "ok", mode === null ? "Режим семьи по приглашению: не выбран" : `Режим семьи по приглашению: «${MODE_LABELS[mode]}»`);
}

function InviteModeSection({ mode, returnTo }: { mode: InviteModeSetting; returnTo: string }) {
  const newLabs = inviteModeLabs(true, mode);
  const buttons: { value: KioskMode | "none"; label: string; current: boolean }[] = [
    ...KIOSK_MODES.map((m) => ({ value: m, label: MODE_LABELS[m], current: mode === m })),
    { value: "none", label: "Не выбран — как раньше", current: mode === null },
  ];
  return (
    <section className="flex flex-col gap-3 rounded-card bg-paper-deep p-4 text-sm shadow-card" aria-label="Режим семьи по приглашению" data-invite-mode={mode ?? "none"}>
      <h2 className="flex flex-wrap items-center gap-2 font-serif text-lg">
        Режим семьи по приглашению <Badge tone={mode ? "ok" : "off"}>{mode ? MODE_LABELS[mode] : "не выбран"}</Badge>
      </h2>
      <p className="text-ink-soft">
        Какие флаги сразу получает новая семья по ссылке команды /start?invite=…: «v2» — флаги приглашения + навигация по книге и экран под
        голос, остальные выключены записями «!»; «новая v2» — то же и ещё «Один ответ — несколько историй» и запись до 20 минут; «новая v2+» — «новая v2» и правки 05.12. «Не
        выбран» — как раньше: только флаги приглашения. Уже созданные семьи не меняются — им режим выбирают в карточке.
      </p>
      <div className="flex flex-wrap gap-2">
        {buttons.map((b) => (
          <form key={b.value} action={inviteModeAction}>
            <input type="hidden" name="invite_mode" value={b.value} />
            <input type="hidden" name="return" value={returnTo} />
            <button
              type="submit"
              aria-pressed={b.current}
              className={`flex min-h-12 items-center rounded-button border px-4 text-sm ${b.current ? "border-ink bg-ink text-paper" : "border-line bg-paper text-ink"}`}
            >
              {b.current ? `✓ ${b.label}` : b.label}
            </button>
          </form>
        ))}
      </div>
      <ModeHints modes={KIOSK_MODES} />
      <p className="text-muted">Флаги новой семьи по приглашению ({newLabs.length}, lib/flags/invite.ts · lib/flags/presets.ts · docs/v2/TEAM_INVITE.md):</p>
      <p className="font-mono" data-invite-labs>
        {newLabs.join(", ")}
      </p>
    </section>
  );
}

function envLabel(name: FlagName): { text: string; tone: "ok" | "off" } {
  const e = currentEnvFlags();
  if (FLAGS[name].everyone) return { text: "включён всем (everyone)", tone: "ok" };
  if (e.all || e.names.has(name)) return { text: e.source === "FLAGS_ON" ? "включён окружением (FLAGS_ON)" : "включён окружением (по умолчанию не в проде)", tone: "ok" };
  return { text: "в окружении выключен — только семьи из labs", tone: "off" };
}

function FlagsSection({ counts }: { counts: Map<string, number> }) {
  return (
    <section className="flex flex-col gap-2 rounded-card border border-line bg-paper p-4 text-sm" aria-label="Флаги функций">
      <h2 className="font-serif text-lg">Флаги функций</h2>
      <p className="text-ink-soft">
        Окружение: <b>{env.vercelEnv()}</b>. Семье флаг включается кнопкой в её карточке (families.labs) — даже если в
        окружении он выключен. Запись «!имя» в labs выключает флаг семье, даже если окружение его включает (её ставит «Режим» в
        карточке семьи). Как выкатывать — docs/HANDOFF.md §3 «Флаги».
      </p>
      <ul className="flex flex-col gap-2">
        {FLAG_NAMES.map((n) => {
          const info = FLAGS[n];
          const e = envLabel(n);
          return (
            <li key={n} className="flex flex-col gap-1 rounded-card border border-line bg-paper p-3" data-flag={n}>
              <p className="flex flex-wrap items-center gap-2">
                <code className="font-mono">{n}</code>
                <Badge tone={e.tone}>{e.text}</Badge>
              </p>
              <p>{info.description}</p>
              <p className="text-muted">
                {info.scope === "global" ? "глобальный — семьёй не включается" : `семей с флагом: ${counts.get(n) ?? 0}`} · ведёт {info.owner} ·{" "}
                <a className="underline" href={`${ISSUES}/${info.issue}`}>
                  #{info.issue}
                </a>
              </p>
            </li>
          );
        })}
      </ul>
    </section>
  );
}

function LabToggles({ f, returnTo }: { f: AdminFamily; returnTo: string }) {
  // #587: глобальные флаги (kiosk_v2) семьёй не включаются — кнопок для них нет
  const names = FLAG_NAMES.filter((n) => FLAGS[n].scope !== "global");
  if (names.length === 0) return null;
  return (
    <div className="flex flex-wrap gap-2">
      {names.map((n) => {
        const on = f.labs.includes(n);
        // чат P4: "!имя" в labs — флаг выключен семье поверх окружения; кнопка снимает запрет
        if (!on && isLabOff(f.labs, n)) {
          return (
            <form key={n} action={clearLabOffAction}>
              <input type="hidden" name="family" value={f.id} />
              <input type="hidden" name="flag" value={n} />
              <input type="hidden" name="return" value={returnTo} />
              <button type="submit" className="flex min-h-12 items-center rounded-button border border-dashed border-line bg-paper-deep px-4 text-sm text-ink-soft">
                ⊘ {n} — выключен семье, снять запрет
              </button>
            </form>
          );
        }
        return (
          <form key={n} action={toggleLabAction}>
            <input type="hidden" name="family" value={f.id} />
            <input type="hidden" name="flag" value={n} />
            <input type="hidden" name="on" value={on ? "0" : "1"} />
            <input type="hidden" name="return" value={returnTo} />
            <button
              type="submit"
              className={`flex min-h-12 items-center rounded-button border px-4 text-sm ${on ? "border-ink bg-ink text-paper" : "border-line bg-paper text-ink"}`}
            >
              {on ? `✓ ${n} — выключить семье` : `${n} — включить семье`}
            </button>
          </form>
        );
      })}
    </div>
  );
}

/** Чат P4: «Режим: v1 / v2 / новая v2 / новая v2+» — текущий считается по labs; не совпал ни с одним — «свой набор». */
function ModeSwitch({ f, returnTo, confirm }: { f: AdminFamily; returnTo: string; confirm: FamilyMode | null }) {
  const current = modeOf(f.labs, f.source);
  return (
    <div className="flex flex-col gap-2" role="group" aria-label="Режим семьи" data-mode={current}>
      <div className="flex flex-wrap items-center gap-2">
        <span className="text-sm">Режим:</span>
        {FAMILY_MODES.map((m) => (
          <form key={m} action={familyModeAction}>
            <input type="hidden" name="family" value={f.id} />
            <input type="hidden" name="mode" value={m} />
            <input type="hidden" name="return" value={returnTo} />
            <button
              type="submit"
              aria-pressed={current === m}
              className={`flex min-h-12 items-center rounded-button border px-4 text-sm ${current === m ? "border-ink bg-ink text-paper" : "border-line bg-paper text-ink"}`}
            >
              {current === m ? `✓ ${MODE_LABELS[m]}` : MODE_LABELS[m]}
            </button>
          </form>
        ))}
        {current === "custom" ? <Badge tone="info">{MODE_LABELS.custom}</Badge> : null}
      </div>
      <ModeHints modes={FAMILY_MODES} />
      {confirm ? (
        <div className="flex flex-col gap-2 rounded-card border border-line bg-paper-deep p-3 text-sm" role="alert" data-mode-confirm={confirm}>
          <p>
            <b>Режим меняется посреди интервью.</b> У семьи уже есть записи. Сменить режим на «{MODE_LABELS[confirm]}»? Записанное
            останется, но следующие вопросы, главы и страница семьи пойдут по новому режиму.
          </p>
          <div className="flex flex-wrap gap-2">
            <form action={familyModeAction}>
              <input type="hidden" name="family" value={f.id} />
              <input type="hidden" name="mode" value={confirm} />
              <input type="hidden" name="confirmed" value="1" />
              <input type="hidden" name="return" value={returnTo} />
              <button type="submit" className="flex min-h-12 items-center rounded-button border border-ink bg-ink px-4 text-sm text-paper">
                Да, сменить на «{MODE_LABELS[confirm]}»
              </button>
            </form>
            <a className={link} href={returnTo}>
              Не менять
            </a>
          </div>
        </div>
      ) : null}
    </div>
  );
}

function FamilyRow({ f, returnTo, confirm }: { f: AdminFamily; returnTo: string; confirm: FamilyMode | null }) {
  const b = BOOK[f.book.status];
  // чат P4: какие флаги действуют у семьи на этом окружении (окружение + labs с «!») — для проверки режима
  const values = flagValues({ familyId: f.id, labs: f.labs });
  const flagsOn = FLAG_NAMES.filter((n) => values[n] && FLAGS[n].scope !== "global");
  return (
    <li id={`family-${f.id}`} className="flex flex-col gap-2 rounded-card border border-line bg-paper p-3" data-family={f.id} data-flags-on={flagsOn.join(" ")}>
      <div className="flex flex-wrap items-center gap-2">
        <p className="min-w-0 flex-1 truncate font-medium">{f.name}</p>
        <Badge tone={b.tone}>
          книга: {b.label}
          {f.book.pages ? `, ${f.book.pages} стр.` : ""}
        </Badge>
      </div>
      <p className="flex flex-wrap gap-x-3 text-sm text-ink-soft">
        <span>{f.source === "kiosk" ? "киоск АКНЦ" : "сами (/start)"}</span>
        {f.isDemo ? <span className="text-warning">демо</span> : null}
        <span className="font-mono text-muted">{f.shortId}</span>
        <span className="text-muted">создана {date(f.createdAt)}</span>
        {/* #223: демонстрационный флаг — единственное, что он делает */}
        {flag("demo_flag", { familyId: f.id, labs: f.labs }) ? <span title="demo_flag включён">🧪</span> : null}
      </p>
      {f.labs.length > 0 ? <p className="text-sm text-ink-soft">labs: {f.labs.join(", ")}</p> : null}
      {/* #446 (флаг book_assembler): пробелы костяка — пустые обязательные пункты в начатых главах */}
      {f.gaps ? (
        <p className="text-sm text-ink-soft" data-gaps={f.gaps.length}>
          Пробелы костяка: {f.gaps.length === 0 ? <b>нет</b> : <span className="text-warning">{gapsLabel(f.gaps)}</span>}
        </p>
      ) : null}
      <p className="flex flex-wrap gap-x-3 text-sm">
        <span>
          главы: <b>{f.chapters.ready}</b> готово / {f.chapters.total} всего
        </span>
        {f.chapters.failed > 0 ? <span className="text-danger">⚠ ошибка {f.chapters.failed}</span> : null}
        {f.aiUsd > 0 ? <span className="text-ink-soft">ИИ {fmtUsd(f.aiUsd)}</span> : null}
      </p>
      <p className="text-sm">
        <span className="text-muted">Цена книги: </span>
        {f.price ? (
          <>
            <b>{priceLabel(f.price)}</b> <span className="text-muted">· {f.price.status}</span>
          </>
        ) : (
          <span className="text-muted">не выбран</span>
        )}
      </p>
      <div className="flex flex-wrap gap-2">
        <a className={link} href={f.links.family}>
          Семья и главы
        </a>
        <a className={link} href={f.links.book}>
          Книга
        </a>
        <a className={link} href={f.links.names}>
          Словарь имён
        </a>
      </div>
      <ModeSwitch f={f} returnTo={returnTo} confirm={confirm} />
      <LabToggles f={f} returnTo={returnTo} />
    </li>
  );
}

export default async function AdminFamiliesPage({ searchParams }: { searchParams: Search }) {
  if (!isAdminConfigured() || !(await isAdmin())) redirect("/admin");
  const sp = await searchParams;
  const view = (VIEWS.find((v) => v.view === sp.source)?.view ?? "all") as SourceView;
  const hideDemo = sp.demo === "hide";

  let all: AdminFamily[] | null = null;
  let memory = false;
  const [kioskV2, invite] = await Promise.all([kioskV2State(), inviteMode()]);
  try {
    const r = await loadAdminFamilyRows();
    memory = r.source === "memory";
    all = buildAdminFamilies(r.rows);
  } catch (e) {
    console.error("[admin/families]", e instanceof Error ? e.message : e);
  }
  const list = all ? filterAdminFamilies(all, view, hideDemo) : [];
  const t = totals(list);
  const returnTo = href(view, hideDemo);
  const ok = typeof sp.ok === "string" ? sp.ok : null;
  const err = typeof sp.err === "string" ? sp.err : null;
  // чат P4: ?confirm=<семья>:<режим> — вопрос «Режим меняется посреди интервью» в карточке этой семьи
  const cm = typeof sp.confirm === "string" ? /^([0-9a-f-]{36}):([a-z0-9]+)$/.exec(sp.confirm) : null;
  const confirm = cm && isFamilyMode(cm[2]) ? { family: cm[1]!, mode: cm[2] } : null;

  return (
    <main className="mx-auto flex max-w-3xl flex-col gap-4 px-4 py-6 sm:px-6">
      <header className="flex min-h-14 items-center justify-between gap-3 border-b border-line pb-3">
        <div>
          <p className="text-xs tracking-widest text-muted uppercase">Книга семьи · админка</p>
          <h1 className="font-serif text-2xl">Семьи</h1>
        </div>
        <nav className="flex gap-2 text-sm" aria-label="Разделы админки">
          <Link href="/admin" className={link}>
            Пульт
          </Link>
          <Link href="/admin/ai" className={link}>
            ИИ
          </Link>
        </nav>
      </header>

      <nav className="flex flex-wrap items-center gap-2 text-sm" aria-label="Источник семьи">
        {VIEWS.map((v) => (
          <Link
            key={v.view}
            href={href(v.view, hideDemo)}
            aria-current={v.view === view ? "page" : undefined}
            className={`flex min-h-12 items-center rounded-button border px-4 ${v.view === view ? "border-ink bg-ink text-paper" : "border-line bg-paper text-ink"}`}
          >
            {v.label}
          </Link>
        ))}
        <Link href={href(view, !hideDemo)} className="ml-auto flex min-h-12 items-center rounded-button border border-line bg-paper px-4 text-ink-soft">
          {hideDemo ? "☑ демо скрыты" : "☐ скрыть демо"}
        </Link>
      </nav>

      <Notice tone="info">
        Только для команды: ссылки ниже содержат ключ семьи — не пересылайте их и не вставляйте в чаты, логи и PR. Кабинет центра (/center) видит
        только семьи киоска.
      </Notice>
      {ok ? <Notice tone="ok">{ok}</Notice> : null}
      {err ? <Notice tone="err">{err}</Notice> : null}
      {memory ? <Notice tone="info">База не настроена — показана память сервера (локальный режим).</Notice> : null}
      {!all ? <Notice tone="err">Не удалось прочитать семьи. Обновите страницу через минуту.</Notice> : null}

      {all ? (
        <section className="rounded-card border border-line bg-paper p-4 text-sm">
          <p>
            Семей: <b>{t.families}</b> (сами {t.family} · киоск {t.kiosk}) · готовых глав: {t.readyChapters}
          </p>
          <p>
            С выбранным тарифом: {t.withOrder} · сумма заказов: <b>{formatKzt(t.ordersKzt)}</b> <span className="text-muted">(демо, денег нет)</span>
            {t.aiUsd > 0 ? ` · ИИ ${fmtUsd(t.aiUsd)}` : ""}
          </p>
        </section>
      ) : null}

      <KioskV2Section state={kioskV2} returnTo={returnTo} />
      <InviteModeSection mode={invite} returnTo={returnTo} />

      {all ? <FlagsSection counts={labsCount(all)} /> : null}

      {all && list.length === 0 ? <p className="rounded-card bg-paper-deep p-5 text-center text-ink-soft">Семей пока нет.</p> : null}
      {list.length > 0 ? (
        <ul className="flex flex-col gap-2">
          {list.map((f) => (
            <FamilyRow key={f.id} f={f} returnTo={returnTo} confirm={confirm?.family === f.id ? confirm.mode : null} />
          ))}
        </ul>
      ) : null}
    </main>
  );
}
