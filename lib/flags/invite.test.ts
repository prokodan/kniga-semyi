// Приглашение команды (решение Данила 01.12): /start?invite=<TEAM_INVITE_SECRET> → форма v2 и флаги v2 новой семье.
import { describe, expect, it } from "vitest";
import { INVITE_TICKET_TTL_MS, TEAM_INVITE_LABS, inviteLabs, inviteTicket, isInviteTicket, isTeamInvite } from "./invite";
import { cleanLabs } from "./core";
import { isFlagName } from "./registry";

const SECRET = "final-6-12-secret";
const NOW = 1_764_600_000_000;

describe("приглашение команды", () => {
  it("секрет сверяется точно; пустой секрет или пустой invite — не приглашение", () => {
    expect(isTeamInvite(SECRET, SECRET)).toBe(true);
    expect(isTeamInvite(` ${SECRET} `, SECRET)).toBe(true);
    expect(isTeamInvite("wrong", SECRET)).toBe(false);
    expect(isTeamInvite(SECRET.slice(0, -1), SECRET)).toBe(false);
    expect(isTeamInvite("", SECRET)).toBe(false);
    expect(isTeamInvite(undefined, SECRET)).toBe(false);
    expect(isTeamInvite(SECRET, undefined)).toBe(false);
    expect(isTeamInvite("", "")).toBe(false);
    expect(isTeamInvite("x".repeat(500), "x".repeat(500))).toBe(false);
  });

  it("билет формы не содержит секрета и проверяется тем же секретом", () => {
    const t = inviteTicket(SECRET, NOW);
    expect(t).not.toContain(SECRET);
    expect(isInviteTicket(t, SECRET, NOW + 1000)).toBe(true);
    expect(isInviteTicket(t, "другой", NOW)).toBe(false);
    expect(isInviteTicket(t, undefined, NOW)).toBe(false);
    expect(isInviteTicket(SECRET, SECRET, NOW)).toBe(false); // сам секрет — не билет
  });

  it("билет живёт сутки и не подделывается сменой времени", () => {
    const t = inviteTicket(SECRET, NOW);
    expect(isInviteTicket(t, SECRET, NOW + INVITE_TICKET_TTL_MS - 1)).toBe(true);
    expect(isInviteTicket(t, SECRET, NOW + INVITE_TICKET_TTL_MS + 1)).toBe(false);
    const [, sig] = t.split(".");
    expect(isInviteTicket(`${NOW + 5000}.${sig}`, SECRET, NOW + 6000)).toBe(false);
    expect(isInviteTicket(`${NOW}.${sig}x`, SECRET, NOW)).toBe(false);
    expect(isInviteTicket("", SECRET, NOW)).toBe(false);
  });

  it("флаги v2 семьи — список решения 01.12, все из реестра", () => {
    expect([...TEAM_INVITE_LABS]).toEqual([
      "culture_packs",
      "lang_kk",
      "spoken_kk",
      "spoken_mixed",
      "storyteller_gender",
      "family_tree",
      "family_review",
      "interview_ux",
      "book_assembler",
      "little_story",
      "tales_v2",
      "lang_change",
      "followup_addition",
      // #572 (02.12): озвучка вопросов хорошим голосом
      "question_voice",
      "consent_v2", // #577 (02.12)
      "judge_pairwise", // #599 (02.12): ОТК — попарное сравнение «глава против рассказов»
      "gap_questions", // #492 (02.12): вопросы интервью по пробелам собранных глав
      "family_recipe", // #452 (02.12): «Рецепт семьи» — подфлаг сборщика
    ]);
    expect(TEAM_INVITE_LABS.every((n) => isFlagName(n))).toBe(true);
    expect(inviteLabs(true)).toEqual(cleanLabs(TEAM_INVITE_LABS));
    expect(inviteLabs(false)).toEqual([]);
  });
});
