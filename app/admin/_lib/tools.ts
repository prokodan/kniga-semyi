import "server-only";
// 3А: «Тестовые инструменты» — состояние тестовой семьи (вымышленной) для экрана /admin?view=tools.
import { FIXTURE_FAMILY, FIXTURE_KIOSK_STORY, FIXTURE_STORAGE_PREFIX, FIXTURE_STORY_SEEDS } from "@/fixtures/sample/family";
import { BUCKETS } from "@/lib/db";
import { adminDemo } from "@/lib/db/admin";
import { objectStoreOrNull } from "@/lib/db/storage/server";

export const VOICE_LABEL: Record<string, string> = {
  ...Object.fromEntries(FIXTURE_STORY_SEEDS.map((s) => [s.key, `Ким · «${s.edit.title}»`])),
  [FIXTURE_KIOSK_STORY.key]: `Киоск · «${FIXTURE_KIOSK_STORY.edit.title}»`,
  consent: "Ким · голосовое согласие",
};

export interface DemoState {
  exists: boolean;
  chapters: number;
  withVoice: number;
  book: string;
  voices: Set<string>;
  kiosk: boolean;
}

export async function loadToolsState(): Promise<DemoState | null> {
  const store = objectStoreOrNull();
  const demo = adminDemo();
  if (!store || !demo) return null;
  const [st, files] = await Promise.all([
    demo.demoState(FIXTURE_FAMILY.id, FIXTURE_KIOSK_STORY.id),
    store.list(BUCKETS.audio, FIXTURE_STORAGE_PREFIX, { limit: 200 }).catch(() => []),
  ]);
  const b = st.book;
  return {
    exists: st.familyExists,
    chapters: st.stories.filter((r) => r.status === "ready").length,
    withVoice: st.stories.filter((r) => r.audio_url).length,
    book: b ? (b.status === "ready" ? `готова, ${b.page_count ?? "?"} стр.` : b.status) : "нет",
    voices: new Set(files.filter((f) => !f.isFolder).map((f) => f.name.replace(/\.[a-z0-9]+$/i, ""))),
    kiosk: st.kioskStoryExists,
  };
}
