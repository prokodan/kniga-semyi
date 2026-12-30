import "server-only";
// #1774: все тексты в базе региона под ключом семьи — одной проверкой для задания keys.dek_rotate.
import { getDbOrNullFor } from "../index";
import { kinRekey } from "../kin";
import { deliveryRekey } from "../payments/deliveries";
import { hintRekey } from "../rod/hints-server";
import type { FamilyKeys } from "./index";

/** Сколько полей осталось под старой версией ключа. Больше нуля — старую версию удалять нельзя. */
export function familyTextsRekey(region: string, keys: Pick<FamilyKeys, "forWrite" | "forRead">): (family: string, version: number) => Promise<number> {
  const hints = hintRekey(region, keys);
  return async (family, version) => {
    let left = 0;
    left += (await hints?.(family, version)) ?? 0;
    left += await kinRekey(region, keys, family, version);
    left += await deliveryRekey(region, keys, family, version, Boolean(getDbOrNullFor(region)));
    return left;
  };
}
