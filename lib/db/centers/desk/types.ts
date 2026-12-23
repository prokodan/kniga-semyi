// Ц2 (docs/v3/CENTERS.md §5.1, §6): люди центра, приглашения, планшет по cookie, журнал — хранилище входов и кабинета.
// Два адаптера: Kysely (./sql.ts) и память (./memory.ts), контракт один (./desk.test.ts).
//
// ПРАВИЛО то же, что у CenterStore: первый аргумент — orgId. Исключения — вопросы «кто пришёл» по аккаунту или по хэшу секрета и
// список центров для команды: они перечислены в DESK_BY_KEY, список сторожит lib/centers/isolation.test.ts.
// Каждая правка пишет журнал центра той же транзакцией: журнал не записался — правки нет (§5.7).
import type { MemberRole, OrgEvent, OrgMemberRow, OrgRow, OrgTabletRow } from "@/lib/types";
import type { CenterActor } from "../types";

/** Центр, где человек сейчас сотрудник. */
export interface MemberCenter {
  org: OrgRow;
  role: MemberRole;
  title: string | null;
}

/** Планшет по хэшу cookie: сам планшет, его центр и открытый день — уже проверенные условия §5.1 собирает lib/authz/actor.ts. */
export interface TabletSession {
  tablet: OrgTabletRow;
  org: OrgRow;
  day: { id: string; volunteerId: string | null; closesAt: string; closedAt: string | null; volunteer: { orgId: string; active: boolean } | null } | null;
}

export interface OrgInviteRow {
  id: string;
  org_id: string;
  email_hmac: string;
  email_enc: string;
  role: MemberRole;
  expires_at: string;
  accepted_at: string | null;
  revoked_at: string | null;
  created_by: string | null;
  created_at: string;
}

export interface NewInvite {
  /** id даёт вызывающий: из него выводится ссылка (centerLinkToken), в базу идёт только её хэш */
  id: string;
  emailHmac: string;
  emailEnc: string;
  role: MemberRole;
  tokenHmac: string;
  expiresAt: string;
  createdBy: string | null;
  actor: CenterActor;
}

export interface OrgEventRow extends OrgEvent {
  id: number;
  at: string;
}

export interface OrgCounts {
  managers: number;
  staff: number;
  tablets: number;
}

/** Числа сводки, которых нет в прежних счётчиках кабинета. balance — null, пока строки баланса нет. */
export interface DeskHome {
  handed: number;
  confirm: number;
  eldersToday: number;
  balance: number | null;
}

export type OrgListRow = OrgRow & { counts: OrgCounts };

/** last_manager — «Сначала назначьте другого»; not_found — в этом центре такого нет. */
export type MemberChange = "ok" | "not_found" | "last_manager";
export type AcceptInvite = "ok" | "gone";
export type PinChange = "ok" | "not_found" | "not_ready";

export interface DeskStore {
  /** Сотрудники центра: и действующие, и снятые (снятые — для подписей в журнале). */
  members(orgId: string): Promise<OrgMemberRow[]>;
  setRole(orgId: string, accountId: string, role: MemberRole, actor: CenterActor): Promise<MemberChange>;
  removeMember(orgId: string, accountId: string, actor: CenterActor): Promise<MemberChange>;
  /** Действующие приглашения: не приняты, не отозваны, срок не вышел. */
  invites(orgId: string): Promise<OrgInviteRow[]>;
  /** false — открытых приглашений уже max */
  addInvite(orgId: string, invite: NewInvite, max: number): Promise<boolean>;
  revokeInvite(orgId: string, id: string, actor: CenterActor): Promise<boolean>;
  /** Принять: только действующее приглашение этого центра. Уже сотрудник — роль из приглашения. */
  acceptInvite(orgId: string, id: string, accountId: string): Promise<AcceptInvite>;
  counts(orgId: string): Promise<OrgCounts>;
  /** today — день по часам центра, YYYY-MM-DD */
  home(orgId: string, today: string): Promise<DeskHome>;
  /** Общий PIN центра и киоска. Выключить можно, когда есть чем войти: руководитель и подключённый планшет (§6). */
  setPinLogin(orgId: string, on: boolean, actor: CenterActor): Promise<PinChange>;
  log(orgId: string, actor: CenterActor, action: string, ref?: string | null): Promise<void>;
  events(orgId: string, o: { limit: number; before?: number | null }): Promise<OrgEventRow[]>;

  // ── кто пришёл ──
  centersOf(accountId: string): Promise<MemberCenter[]>;
  tabletByHash(tokenHash: string): Promise<TabletSession | null>;
  inviteByHash(tokenHash: string): Promise<(OrgInviteRow & { org: OrgRow }) | null>;
  /** Все центры — только для админки команды (право orgs_view) */
  allOrgs(): Promise<OrgListRow[]>;
}

export const DESK_BY_KEY = ["centersOf", "tabletByHash", "inviteByHash", "allOrgs"] as const satisfies readonly (keyof DeskStore)[];
