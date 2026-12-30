import "server-only";
// Ц4: планшеты, дни и коды волонтёров в памяти процесса — запуск без базы и тесты. Контракт — ./types.ts, двойник — ./sql.ts.
// Планшеты и дни — те же массивы, что у MemoryDeskStore (по ним планшет узнают), волонтёры — те же, что у киоска.
import { randomUUID } from "node:crypto";
import { AKNC } from "@/lib/centers/ids";
import type { DayCloser, TabletMode } from "@/lib/types";
import type { KioskVolunteer } from "@/lib/types";
import type { MemoryDeskStore } from "../desk/memory";
import type { MemoryCenterStore } from "../memory";
import type { CenterActor } from "../types";
import { PAUSE_EVENT, TOUCH_MS, type CodeRules, type CodeTry, type NewTabletCode, type SetCode, type TabletCard, type TabletStore, type VolunteerCard } from "./types";

const at = () => new Date().toISOString();

export interface MemoryVolunteers {
  volunteers: Map<string, KioskVolunteer>;
  /** Центр волонтёра; нет записи — АКНЦ */
  volunteerOrg: Map<string, string>;
}

type Day = NonNullable<ReturnType<MemoryDeskStore["days"]["get"]>> & { orgId?: string; tabletId?: string; openedAt?: string; closedBy?: DayCloser };

export class MemoryTabletStore implements TabletStore {
  codes: { orgId: string; hmac: string; name: string; createdBy: string | null; expiresAt: string; usedAt: string | null }[] = [];
  /** волонтёр → его код */
  volunteerCodes = new Map<string, { hmac: string; at: string }>();

  constructor(
    private center: Pick<MemoryCenterStore, "orgs" | "events">,
    private desk: Pick<MemoryDeskStore, "tablets" | "days">,
    private people: () => MemoryVolunteers,
  ) {}

  private write(orgId: string, actor: CenterActor, action: string, ref: string | null) {
    this.center.events.push({ orgId, actorKind: actor.kind, actorRef: actor.ref ?? null, action, ref, at: at() });
  }

  private live(orgId: string, tabletId: string) {
    return this.desk.tablets.find((t) => t.org_id === orgId && t.id === tabletId && !t.revoked_at);
  }

  private openOf(tabletId: string, dayId: string | null): Day | null {
    const d = dayId ? (this.desk.days.get(dayId) as Day | undefined) : undefined;
    return d && !d.closedAt && (d.tabletId ?? tabletId) === tabletId ? d : null;
  }

  private shut(t: { day_id: string | null; family_id: string | null; id: string }, by: DayCloser) {
    const d = this.openOf(t.id, t.day_id);
    if (d) Object.assign(d, { closedAt: at(), closedBy: by });
    t.day_id = null;
    t.family_id = null;
    return Boolean(d);
  }

  private mine(orgId: string) {
    const { volunteers, volunteerOrg } = this.people();
    return [...volunteers.values()].filter((v) => (volunteerOrg.get(v.id) ?? AKNC) === orgId);
  }

  async tablets(orgId: string): Promise<TabletCard[]> {
    return this.desk.tablets
      .filter((t) => t.org_id === orgId)
      .map((t) => {
        const d = this.openOf(t.id, t.day_id);
        return {
          id: t.id,
          name: t.name,
          mode: t.mode,
          pairedAt: t.paired_at,
          lastSeenAt: t.last_seen_at,
          revokedAt: t.revoked_at,
          pausedUntil: t.paused_until,
          day: d ? { id: d.id, volunteerId: d.volunteerId, volunteerName: (d.volunteerId && this.people().volunteers.get(d.volunteerId)?.name) || null, openedAt: d.openedAt ?? t.paired_at, closesAt: d.closesAt } : null,
        };
      })
      .sort((a, b) => b.pairedAt.localeCompare(a.pairedAt));
  }

  async addTabletCode(orgId: string, c: NewTabletCode) {
    if (this.center.orgs.get(orgId)?.status !== "active") return false;
    this.codes.push({ orgId, hmac: c.codeHmac, name: c.name, createdBy: c.createdBy, expiresAt: c.expiresAt, usedAt: null });
    this.write(orgId, c.actor, "tablet_code", `code:${randomUUID()}`);
    return true;
  }

  async revokeTablet(orgId: string, tabletId: string, _by: string | null, actor: CenterActor) {
    const t = this.live(orgId, tabletId);
    if (!t) return false;
    this.shut(t, "cabinet");
    t.revoked_at = at();
    this.write(orgId, actor, "tablet_off", `tablet:${tabletId}`);
    return true;
  }

  async openDay(orgId: string, tabletId: string, codeHmac: string, o: CodeRules): Promise<CodeTry> {
    const t = this.live(orgId, tabletId);
    if (!t) return { r: "gone" };
    if (t.paused_until && Date.parse(t.paused_until) > o.now.getTime()) return { r: "paused", until: t.paused_until, fresh: false };
    const v = this.mine(orgId).find((x) => x.active && this.volunteerCodes.get(x.id)?.hmac === codeHmac);
    if (!v) {
      t.bad_codes += 1;
      t.paused_until = null;
      if (t.bad_codes < o.badCodes) return { r: "wrong", left: o.badCodes - t.bad_codes };
      t.bad_codes = 0;
      t.paused_until = new Date(o.now.getTime() + o.pauseMs).toISOString();
      this.write(orgId, { kind: "tablet", ref: tabletId }, PAUSE_EVENT, `tablet:${tabletId}`);
      return { r: "paused", until: t.paused_until, fresh: true };
    }
    let day = this.openOf(t.id, t.day_id);
    if (!day || day.volunteerId !== v.id || Date.parse(day.closesAt) <= o.now.getTime()) {
      if (day) this.shut(t, day.volunteerId === v.id ? "night" : "switch");
      day = { id: randomUUID(), volunteerId: v.id, closesAt: o.closesAt, closedAt: null, volunteer: { orgId, active: true }, orgId, tabletId, openedAt: o.now.toISOString() };
      this.desk.days.set(day.id, day);
      this.write(orgId, { kind: "volunteer", ref: v.id }, "day_opened", `tablet:${tabletId}`);
    }
    Object.assign(t, { day_id: day.id, mode: "work", bad_codes: 0, paused_until: null, last_seen_at: o.now.toISOString(), family_id: null });
    return { r: "ok", dayId: day.id, volunteerId: v.id, volunteerName: v.name };
  }

  async closeDay(orgId: string, tabletId: string, by: DayCloser, actor: CenterActor) {
    const t = this.desk.tablets.find((x) => x.org_id === orgId && x.id === tabletId);
    if (!t || !this.shut(t, by)) return false;
    this.write(orgId, actor, "day_closed", `tablet:${tabletId}`);
    return true;
  }

  async setMode(orgId: string, tabletId: string, mode: Exclude<TabletMode, "work">) {
    const t = this.live(orgId, tabletId);
    if (t) Object.assign(t, { mode, family_id: null });
    return Boolean(t);
  }

  async setBook(orgId: string, tabletId: string, familyId: string | null) {
    const t = this.live(orgId, tabletId);
    if (t) t.family_id = familyId;
    return Boolean(t);
  }

  async touch(orgId: string, tabletId: string, now: Date) {
    const t = this.live(orgId, tabletId);
    if (t && (!t.last_seen_at || now.getTime() - Date.parse(t.last_seen_at) > TOUCH_MS)) t.last_seen_at = now.toISOString();
  }

  async volunteers(orgId: string): Promise<VolunteerCard[]> {
    return this.mine(orgId)
      .map((v) => ({ id: v.id, name: v.name, active: v.active, codeSetAt: this.volunteerCodes.get(v.id)?.at ?? null }))
      .sort((a, b) => Number(b.active) - Number(a.active) || a.name.localeCompare(b.name, "ru"));
  }

  private taken(orgId: string, hmac: string, except?: string) {
    return this.mine(orgId).some((v) => v.active && v.id !== except && this.volunteerCodes.get(v.id)?.hmac === hmac);
  }

  async addVolunteer(orgId: string, name: string, codeHmac: string, actor: CenterActor) {
    if (this.taken(orgId, codeHmac)) return "taken" as const;
    const { volunteers, volunteerOrg } = this.people();
    const id = randomUUID();
    volunteers.set(id, { id, name, active: true, created_at: at() });
    volunteerOrg.set(id, orgId);
    this.volunteerCodes.set(id, { hmac: codeHmac, at: at() });
    this.write(orgId, actor, "volunteer_added", `volunteer:${id}`);
    return { id };
  }

  async setCode(orgId: string, volunteerId: string, codeHmac: string, actor: CenterActor): Promise<SetCode> {
    const v = this.mine(orgId).find((x) => x.id === volunteerId);
    if (!v) return "not_found";
    if (this.taken(orgId, codeHmac, volunteerId)) return "taken";
    v.active = true;
    this.volunteerCodes.set(volunteerId, { hmac: codeHmac, at: at() });
    this.write(orgId, actor, "volunteer_code", `volunteer:${volunteerId}`);
    return "ok";
  }

  async switchOff(orgId: string, volunteerId: string, actor: CenterActor) {
    const v = this.mine(orgId).find((x) => x.id === volunteerId && x.active);
    if (!v) return false;
    v.active = false;
    this.volunteerCodes.delete(volunteerId);
    for (const t of this.desk.tablets) if (t.org_id === orgId && this.openOf(t.id, t.day_id)?.volunteerId === volunteerId) this.shut(t, "cabinet");
    this.write(orgId, actor, "volunteer_off", `volunteer:${volunteerId}`);
    return true;
  }

  async pausesSince(orgId: string, since: Date) {
    return this.center.events.filter((e) => e.orgId === orgId && e.action === PAUSE_EVENT && e.at >= since.toISOString()).length;
  }

  private liveCode(codeHmac: string, now: Date) {
    const c = this.codes.find((x) => x.hmac === codeHmac && !x.usedAt && x.expiresAt > now.toISOString());
    return c && this.center.orgs.get(c.orgId)?.status === "active" ? c : null;
  }

  async codeCenter(codeHmac: string, now: Date) {
    return this.liveCode(codeHmac, now)?.orgId ?? null;
  }

  async pair(codeHmac: string, tokenHash: string, now: Date) {
    const c = this.liveCode(codeHmac, now);
    if (!c) return null;
    c.usedAt = now.toISOString();
    const id = randomUUID();
    const iso = now.toISOString();
    this.desk.tablets.push({ id, org_id: c.orgId, name: c.name, mode: "work", day_id: null, family_id: null, bad_codes: 0, paused_until: null, paired_by: c.createdBy, paired_at: iso, last_seen_at: iso, revoked_at: null, token_hash: tokenHash });
    this.write(c.orgId, { kind: "tablet", ref: id }, "tablet_on", `tablet:${id}`);
    return { orgId: c.orgId, tabletId: id };
  }

  async dueDays(now: Date) {
    return this.desk.tablets.flatMap((t) => {
      const d = this.openOf(t.id, t.day_id);
      return d && d.closesAt <= now.toISOString() ? [{ id: d.id, orgId: t.org_id, tabletId: t.id, closesAt: d.closesAt, familyId: t.family_id, lastSeenAt: t.last_seen_at }] : [];
    });
  }
}
