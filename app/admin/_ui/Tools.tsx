import "server-only";
// 3А: «Настройки → Тестовые инструменты» (/admin?view=tools; на проде нет). Раньше эти блоки стояли на главной админки.
import { ActionForm, SubmitButton } from "@/components/ui/form";
import { Confirm } from "@/components/admin/Confirm";
import { Notice, Section, btnCls, inputCls } from "@/components/admin/ui";
import { FIXTURE_KIOSK_FAMILY, FIXTURE_STORY_SEEDS, FIXTURE_STORYTELLER } from "@/fixtures/sample/family";
import { requestOrigin } from "@/lib/book/chapter";
import { env } from "@/lib/env";
import { FIXTURE_VOICE_KEYS, fixtureLinks } from "@/scripts/seed-fixture";
import { loadToolsState, VOICE_LABEL, type DemoState } from "../_lib/tools";
import { resetDemo, uploadVoice } from "../_lib/tools-actions";

export async function Tools() {
  const origin = (env.prodUrl() ?? (await requestOrigin())).replace(/\/+$/, "");
  let state: DemoState | null = null;
  let failed = false;
  try {
    state = await loadToolsState();
  } catch (e) {
    console.error("[admin] тестовая семья:", e instanceof Error ? e.message.slice(0, 120) : "ошибка");
    failed = true;
  }
  return (
    <>
      {failed ? <Notice tone="err">Не удалось прочитать тестовую семью. Обновите страницу.</Notice> : null}
      {!state && !failed ? <Notice tone="info">База не настроена: тестовая семья собирается только с базой.</Notice> : null}
      <Section
        title="Тестовая семья: Ким"
        hint={`Вымышленный рассказчик ${FIXTURE_STORYTELLER.name}, подписан как пример. Есть только на превью (staging) и локально.`}
      >
        {state ? (
          <ul className="flex flex-col gap-1 text-ink-soft">
            <li>Семья: {state.exists ? "есть" : "нет — нажмите «Собрать заново»"}</li>
            <li>
              Готовых глав: {state.chapters} из {FIXTURE_STORY_SEEDS.length}, с голосом: {state.withVoice}
            </li>
            <li>Книга: {state.book}</li>
            <li>История киоска: {state.kiosk ? "есть" : "нет"}</li>
          </ul>
        ) : null}
        <Confirm
          action={resetDemo}
          testId="tools-reset"
          label="Собрать заново"
          question={<p>Главы, уточнения, сказка, история киоска и книга тестовой семьи пересоздадутся. Всё, что вы в ней поменяли, пропадёт. Ссылки и QR останутся прежними.</p>}
          yes="Да, собрать заново"
          busy="wait"
        />
      </Section>

      <Section title="Ссылки тестовой семьи" hint="Открывать с телефона. Они не меняются.">
        <ul className="flex flex-col gap-2">
          {fixtureLinks().map((l) => (
            <li key={l.path}>
              <a href={`${origin}${l.path}`} className="flex min-h-12 items-center rounded-button border border-line bg-paper px-4 break-all">
                {l.label}
              </a>
            </li>
          ))}
        </ul>
        <p className="text-xs text-muted">Семья киоска: {FIXTURE_KIOSK_FAMILY.name}.</p>
      </Section>

      <Section
        title="Голоса тестовой семьи"
        hint="Только запись человека, который согласился озвучить вымышленного рассказчика. Файл до 1 МБ (около минуты). Привязывается сразу и остаётся после «Собрать заново»."
      >
        <ul className="grid grid-cols-1 gap-1 text-sm sm:grid-cols-2">
          {FIXTURE_VOICE_KEYS.map((k) => (
            <li key={k} className={state?.voices.has(k) ? "text-success" : "text-muted"}>
              {state?.voices.has(k) ? "✓" : "○"} {VOICE_LABEL[k] ?? k}
            </li>
          ))}
        </ul>
        <ActionForm action={uploadVoice} className="flex flex-col gap-3">
          <select name="key" className={inputCls} required defaultValue="">
            <option value="" disabled>
              К какой главе голос
            </option>
            {FIXTURE_VOICE_KEYS.map((k) => (
              <option key={k} value={k}>
                {VOICE_LABEL[k] ?? k}
              </option>
            ))}
          </select>
          <input className={inputCls} name="file" type="file" accept="audio/*" required />
          <label className="flex min-h-12 items-center gap-3">
            <input type="checkbox" name="consent" required className="size-6" />
            <span>Человек, чей это голос, согласен, что запись звучит в тестовой семье как пример</span>
          </label>
          <SubmitButton busy="send" className={btnCls}>
            Загрузить голос
          </SubmitButton>
        </ActionForm>
      </Section>
    </>
  );
}
