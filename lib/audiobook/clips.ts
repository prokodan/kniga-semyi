// А1 (#1519): клипы студийной библиотеки для аудиокниги — заставки глав и вопросы перед ответами (дорожка B).
// Тот же голос и та же выбранная запись (дубль), что звучат в интервью: currentSpec → строка библиотеки по ключу текста →
// играющий дубль → файл в бакете voice. Нет фразы в библиотеке или файл не готов — null (глава звучит без клипа).
// Клипы библиотеки общие для всех семей (без имён) — не шифруются, лежат в публичной части бакета voice.
import "server-only";
import { AUDIO_VERSION } from "@/lib/voice/audio";
import { getVoiceStore, type LibraryRow, type VoiceStore } from "@/lib/voice/store";
import { currentSpec, fileOf, playingTake } from "@/lib/voice/synth";
import { specKey } from "@/lib/voice/settings";
import { normalizeText, textKey } from "@/lib/voice/text";

/** Загрузчик клипов на одну сборку: строки библиотеки читаются один раз. */
export function libraryClipLoader(store: VoiceStore = getVoiceStore()): (texts: readonly string[], lang: string) => Promise<Uint8Array | null> {
  let rows: Promise<Map<string, LibraryRow>> | null = null;
  const lib = () =>
    (rows ??= currentSpec(store).then(async (spec) => new Map((await store.listLibrary(specKey(spec))).map((r) => [r.text_key, r]))));
  return async (texts) => {
    const map = await lib();
    for (const t of texts) {
      const row = map.get(textKey(normalizeText(t)));
      const hash = row ? playingTake(row) : null;
      if (!hash) continue;
      const clip = (await store.getClips([hash])).get(hash);
      if (clip?.status !== "ready" || (clip.audio_version ?? 0) < AUDIO_VERSION) continue;
      const file = fileOf(clip);
      if (!file) continue;
      try {
        return new Uint8Array(await store.download(file.bucket, file.path));
      } catch {
        continue; // файл пропал — пробуем следующий текст, иначе без клипа
      }
    }
    return null;
  };
}

/** П1 (#1601): есть ли готовый клип библиотеки хотя бы для одного текста — без скачивания (сборка и сторож меряют noclip). */
export function libraryClipCheck(store: VoiceStore = getVoiceStore()): (texts: readonly string[], lang: string) => Promise<boolean> {
  let rows: Promise<Map<string, LibraryRow>> | null = null;
  const lib = () =>
    (rows ??= currentSpec(store).then(async (spec) => new Map((await store.listLibrary(specKey(spec))).map((r) => [r.text_key, r]))));
  return async (texts) => {
    const map = await lib();
    for (const t of texts) {
      const row = map.get(textKey(normalizeText(t)));
      const hash = row ? playingTake(row) : null;
      if (!hash) continue;
      const clip = (await store.getClips([hash])).get(hash);
      if (clip?.status === "ready" && (clip.audio_version ?? 0) >= AUDIO_VERSION && fileOf(clip)) return true;
    }
    return false;
  };
}
