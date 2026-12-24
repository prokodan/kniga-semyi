// Ц3 (docs/v3/CENTERS.md §4.1, §12.1, §12.5): заявка центра, решение команды и оформление — хранилище записи. Читают центр и оформление
// прежние CenterStore.org и CenterStore.brand. Два адаптера: Kysely (./sql.ts) и память (./memory.ts), контракт один (./apply.test.ts).
//
// ПРАВИЛО то же, что у CenterStore: первый аргумент — orgId; исключения — в APPLY_BY_KEY, их сторожит lib/centers/isolation.test.ts.
// Каждая правка пишет журнал центра той же транзакцией: журнал не записался — правки нет (§5.7).
import type { OrgBrandRow, OrgIdle, OrgColor, OrgKind } from "@/lib/types";
import type { CenterActor } from "../types";

export interface NewApplication {
  /** id даёт вызывающий: от него зависит шифр контакта (AAD) */
  id: string;
  name: string;
  kind: OrgKind;
  country: string;
  city: string | null;
  tz: string;
  contactEnc: string;
  /** Кто подал: он же первый руководитель */
  accountId: string;
}

/** Правка оформления: чего нет в объекте — то не меняется. */
export interface BrandPatch {
  name?: string;
  city?: string | null;
  color?: OrgColor;
  greeting?: Record<string, string>;
  langs?: string[];
  packs?: string[];
  idle?: OrgIdle;
}

/** open — у этого человека уже есть центр, который ждёт проверки; closed — страна закрыта. */
export type ApplyResult = "ok" | "open" | "closed";
/** gone — заявки в этом состоянии уже нет: её решили раньше; closed — страна закрыта. */
export type DecideResult = "ok" | "gone" | "closed";

export interface ApplyStore {
  /** Центр сразу «на проверке», заявитель — руководитель. Второй центр на проверке у одного человека не появится. */
  submit(application: NewApplication, actor: CenterActor): Promise<ApplyResult>;
  confirm(orgId: string, actor: CenterActor): Promise<DecideResult>;
  decline(orgId: string, reason: string, actor: CenterActor): Promise<DecideResult>;
  /** false — такого центра нет или его состояние правку оформления не разрешает */
  saveBrand(orgId: string, patch: BrandPatch, actor: CenterActor): Promise<boolean>;
  /** Новый путь логотипа (null — убрать). Ответ — прежний путь: файл по нему удаляет вызывающий. undefined — центра нет. */
  setLogo(orgId: string, path: string | null, actor: CenterActor): Promise<string | null | undefined>;
  /** Мастер: шаг пропущен (SETUP_SKIP). Хранится суммой в orgs.setup_step */
  skipSetup(orgId: string, step: SetupSkip, actor: CenterActor): Promise<boolean>;
}

/** Какие шаги мастера можно пропустить: разряды orgs.setup_step (0–3). */
export const SETUP_SKIP = { logo: 1, people: 2 } as const;
export type SetupSkip = keyof typeof SETUP_SKIP;
export const skipped = (setupStep: number, step: SetupSkip): boolean => (setupStep & SETUP_SKIP[step]) !== 0;

export const APPLY_BY_KEY = ["submit"] as const satisfies readonly (keyof ApplyStore)[];

export const NEW_BRAND: Omit<OrgBrandRow, "org_id" | "updated_at"> = { logo_path: null, color: "walnut", greeting: {}, langs: [], packs: [], idle: "covers" };
