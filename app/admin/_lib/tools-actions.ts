"use server";
// 3А: «Настройки → Тестовые инструменты» (раньше — на главной админки): сброс тестовой семьи и её голоса. Только превью (staging) и локально:
// seedFixtureBlocked() закрывает прод. Право — lab (инструменты команды), как у остальных экранов этого раздела.
import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { FIXTURE_KIOSK_STORY, FIXTURE_STORAGE_PREFIX, FIXTURE_STORY_SEEDS, FIXTURE_STORYTELLER } from "@/fixtures/sample/family";
import { requestOrigin } from "@/lib/book/chapter";
import { PLAYABLE_SUFFIX } from "@/lib/book/playable";
import { BUCKETS } from "@/lib/db";
import { audioExt } from "@/lib/db/access";
import { adminDemo } from "@/lib/db/admin";
import { objectStoreOrNull } from "@/lib/db/storage/server";
import { seedFixtureBlocked } from "@/lib/fixture";
import { playableCopyInBackground } from "@/lib/pipeline/audio-copy-run";
import { FIXTURE_VOICE_KEYS, seedFixture } from "@/scripts/seed-fixture";
import { isLab } from "../ai/_lib/session";
import { ASK_FIRST, confirmed } from "./confirm";
import { NO_RIGHT } from "./texts";
import { VOICE_LABEL } from "./tools";

const PATH = "/admin?view=tools";
/** Голос — короткая запись с телефона: до минуты. */
const MAX_VOICE_BYTES = 1024 * 1024 - 16 * 1024;

function back(kind: "ok" | "err", message: string): never {
  redirect(`${PATH}&${new URLSearchParams({ [kind]: message }).toString()}`);
}

export async function resetDemo(fd: FormData) {
  if (!(await isLab())) back("err", NO_RIGHT);
  const blocked = seedFixtureBlocked();
  if (blocked) back("err", `Сброс здесь выключен: ${blocked}.`);
  if (!confirmed(fd)) back("err", ASK_FIRST);
  let message: string;
  try {
    // Книгу собирает ручка /api/books (в её функции лежат шрифты PDF)
    const r = await seedFixture({ origin: await requestOrigin(), book: "http" });
    const voices = r.voices.missing.length ? ` Голосов ${r.voices.found} из ${r.voices.total}.` : "";
    const book = r.book.status === "ready" ? `книга ${r.book.pages ?? "?"} стр.` : `книга: ${r.book.status}${r.book.error ? ` (${r.book.error})` : ""}`;
    message = `Тестовая семья собрана заново за ${(r.ms / 1000).toFixed(1)} с: ${r.chapters} глав, сказка, история киоска, ${book}.${voices}`;
  } catch (e) {
    console.error("[admin] сброс фикстуры:", e);
    back("err", `Сброс не удался: ${e instanceof Error ? e.message : String(e)}`);
  }
  revalidatePath("/admin");
  back("ok", message);
}

export async function uploadVoice(fd: FormData) {
  if (!(await isLab())) back("err", NO_RIGHT);
  if (seedFixtureBlocked()) back("err", "Голоса тестовой семьи загружаются только на превью (staging) и локально.");
  const key = String(fd.get("key") ?? "");
  const file = fd.get("file");
  if (!(FIXTURE_VOICE_KEYS as readonly string[]).includes(key)) back("err", "Выберите, к какой главе голос.");
  if (fd.get("consent") !== "on") back("err", "Без согласия человека, чей это голос, загружать нельзя.");
  if (!(file instanceof File) || file.size === 0) back("err", "Выберите файл с записью.");
  if (file.size > MAX_VOICE_BYTES) back("err", "Файл больше 1 МБ — запишите покороче (до минуты).");
  const ext = audioExt(file.type || "audio/mp4");
  if (!ext) back("err", "Этот формат не подходит. Подойдут m4a, mp3, webm, ogg, wav.");
  const store = objectStoreOrNull();
  const demo = adminDemo();
  if (!store || !demo) back("err", "База не настроена.");

  try {
    const folder = FIXTURE_STORAGE_PREFIX;
    const old = await store.list(BUCKETS.audio, folder, { limit: 200 }).catch(() => []);
    // #348: и копию для iPhone `<key>.aac.m4a` (#325) — иначе плеер до ночи играл бы старый голос
    const stale = old
      .filter((f) => f.name.replace(/\.[a-z0-9]+$/i, "") === key || f.name === `${key}${PLAYABLE_SUFFIX}`)
      .map((f) => `${folder}/${f.name}`);
    if (stale.length) await store.delete(BUCKETS.audio, stale).catch(() => 0);
    const path = `${folder}/${key}.${ext}`;
    await store.put(BUCKETS.audio, path, Buffer.from(await file.arrayBuffer()), { contentType: file.type || "audio/mp4", upsert: true });
    // Сразу привязываем к демо, без сброса
    // как раньше: сбой привязки не меняет ответ «загружен» (ошибку только пишем в лог — без путей и содержимого)
    const logFail = (e: unknown) => console.error("[admin] привязка голоса:", e instanceof Error ? e.message : e);
    if (key === "consent") await demo.setConsentAudio(FIXTURE_STORYTELLER.id, path).catch(logFail);
    else {
      const storyId = key === FIXTURE_KIOSK_STORY.key ? FIXTURE_KIOSK_STORY.id : FIXTURE_STORY_SEEDS.find((s) => s.key === key)?.id;
      if (storyId) {
        await demo.setStoryAudio(storyId, path).catch(logFail);
        playableCopyInBackground(storyId, path); // #347: webm / ogg → копия для iPhone сразу
      }
    }
  } catch (e) {
    back("err", `Голос не загрузился: ${e instanceof Error ? e.message : String(e)}`);
  }
  revalidatePath("/admin");
  back("ok", `Голос «${VOICE_LABEL[key] ?? key}» загружен и привязан к тестовой семье.`);
}
