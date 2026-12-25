import "server-only";
import type { FamilyView } from "@/lib/db/access";
import { kinLinkFor, kinQuestions } from "@/lib/db/kin";
import type { KinRow } from "./KinManage";

/** Ссылка для вопросов и сами вопросы — для «Внуки спрашивают» (отдельный экран и П1: вместе с «Голосами семьи»). Право проверяет вызывающий. */
export async function loadKin(view: FamilyView): Promise<{ link: string; rows: KinRow[] }> {
  const { family } = view;
  const [link, questions] = await Promise.all([kinLinkFor(family.id), kinQuestions(family.id)]);
  const names = new Map(view.storytellers.map((s) => [s.id, s.name.trim().split(/\s+/)[0] ?? ""]));
  const rows: KinRow[] = questions
    .sort((a, b) => b.createdAt.localeCompare(a.createdAt))
    .map((q) => ({
      id: q.id,
      text: q.text,
      by: q.by,
      age: q.age,
      to: q.storytellerId ? (names.get(q.storytellerId) ?? null) : null,
      hard: q.verdict !== "ok" && q.verdict !== "declined",
      state: q.status === "removed" ? "removed" : q.answerStoryId ? "answered" : q.verdict === "declined" ? "declined" : q.verdict === "ok" ? "waiting" : "hard",
    }));
  return { link, rows };
}
