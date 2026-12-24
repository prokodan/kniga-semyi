// Ц3: в каком состоянии центра меняется оформление — таблица прав lib/authz, вторым рубежом у самой записи.
import { ORG_STATUS_ALLOWS } from "@/lib/authz/can";
import type { OrgStatus } from "@/lib/types";

export const brandOpen = (status: OrgStatus): boolean => ORG_STATUS_ALLOWS[status].has("org_brand");
