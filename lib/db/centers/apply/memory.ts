import "server-only";
// Ц3: заявки и оформление центров в памяти процесса. Контракт — ./types.ts, двойник — ./sql.ts. Своих данных нет: центры, оформление и
// журнал — из MemoryCenterStore, сотрудники — из MemoryDeskStore.
import { isClosedCountry } from "@/lib/regions/country-gate";
import type { OrgRow } from "@/lib/types";
import type { MemoryDeskStore } from "../desk/memory";
import type { MemoryCenterStore } from "../memory";
import type { CenterActor } from "../types";
import { NEW_BRAND, SETUP_SKIP, skipped, type ApplyStore, type BrandPatch, type NewApplication, type SetupSkip } from "./types";
import { brandOpen } from "./rules";

const at = () => new Date().toISOString();

export class MemoryApplyStore implements ApplyStore {
  constructor(
    private center: Pick<MemoryCenterStore, "orgs" | "brands" | "events" | "addOrg">,
    private desk: Pick<MemoryDeskStore, "memberRows">,
  ) {}

  private write(orgId: string, actor: CenterActor, action: string) {
    this.center.events.push({ orgId, actorKind: actor.kind, actorRef: actor.ref ?? null, action, ref: null, at: at() });
  }

  private editable(orgId: string): OrgRow | null {
    const org = this.center.orgs.get(orgId);
    return org && brandOpen(org.status) ? org : null;
  }

  private brandOf(orgId: string) {
    const row = this.center.brands.get(orgId) ?? { org_id: orgId, updated_at: at(), ...structuredClone(NEW_BRAND) };
    this.center.brands.set(orgId, row);
    return row;
  }

  async submit(a: NewApplication, actor: CenterActor) {
    if (isClosedCountry(a.country)) return "closed" as const;
    const waiting = [...this.center.orgs.values()].some((o) => o.created_by === a.accountId && (o.status === "review" || o.status === "draft"));
    if (waiting) return "open" as const;
    this.center.addOrg({
      id: a.id,
      name: a.name,
      kind: a.kind,
      country: a.country,
      city: a.city,
      tz: a.tz,
      contact_enc: a.contactEnc,
      status: "review",
      created_by: a.accountId,
      submitted_at: at(),
    });
    this.desk.memberRows.push({ org_id: a.id, account_id: a.accountId, role: "manager", title: null, added_by: null, created_at: at(), removed_at: null });
    this.write(a.id, actor, "center_applied");
    return "ok" as const;
  }

  private decide(orgId: string, next: Partial<OrgRow>, actor: CenterActor, action: string) {
    const org = this.center.orgs.get(orgId);
    if (org?.status !== "review") return "gone" as const;
    if (next.status === "active" && isClosedCountry(org.country)) return "closed" as const;
    Object.assign(org, next);
    this.write(orgId, actor, action);
    return "ok" as const;
  }

  async confirm(orgId: string, actor: CenterActor) {
    return this.decide(orgId, { status: "active", active_at: at() }, actor, "center_confirmed");
  }

  async decline(orgId: string, reason: string, actor: CenterActor) {
    return this.decide(orgId, { status: "declined", decline_reason: reason }, actor, "center_declined");
  }

  async saveBrand(orgId: string, { name, city, ...look }: BrandPatch, actor: CenterActor) {
    const org = this.editable(orgId);
    if (!org) return false;
    if (name !== undefined) org.name = name;
    if (city !== undefined) org.city = city;
    if (Object.keys(look).length) Object.assign(this.brandOf(orgId), structuredClone(look), { updated_at: at() });
    this.write(orgId, actor, "brand_saved");
    return true;
  }

  async setLogo(orgId: string, path: string | null, actor: CenterActor) {
    if (!this.editable(orgId)) return undefined;
    const row = this.brandOf(orgId);
    const before = row.logo_path;
    Object.assign(row, { logo_path: path, updated_at: at() });
    this.write(orgId, actor, path ? "logo_saved" : "logo_removed");
    return before;
  }

  async skipSetup(orgId: string, step: SetupSkip, actor: CenterActor) {
    const org = this.editable(orgId);
    if (!org) return false;
    if (!skipped(org.setup_step, step)) {
      org.setup_step |= SETUP_SKIP[step];
      this.write(orgId, actor, "setup_skipped");
    }
    return true;
  }
}
