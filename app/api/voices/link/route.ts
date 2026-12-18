// В2b (#1485, флаг book_editions): ссылка для родных «Расскажите о…». Свой токен (voice_links), не ссылка семьи: по ней можно
// только записать свой голос (lib/authz: relative → voice_add). GET — действующая (или null), POST { renew? } — выдать / новая
// (старая перестаёт работать). Выдаёт тот, кто правит книгу (право edit). В ответе — путь, адрес собирает браузер.
import { currentVoiceLink, issueVoiceLink } from "@/lib/voices/server";
import { familyToken, ok, readJson, requireFamily } from "../../_family/http";
import { voicesError, voicesGate } from "../_lib/common";

export const dynamic = "force-dynamic";

const pathOf = (token: string | null) => (token ? `/voices/${token}` : null);

export async function GET(req: Request) {
  try {
    const view = await requireFamily(familyToken(req, null), "edit");
    await voicesGate(view.family);
    return ok({ path: pathOf(await currentVoiceLink(view.family.id)) });
  } catch (e) {
    return voicesError(e);
  }
}

export async function POST(req: Request) {
  try {
    const body = await readJson(req);
    const view = await requireFamily(familyToken(req, body), "edit");
    await voicesGate(view.family);
    return ok({ path: pathOf(await issueVoiceLink(view.family, { renew: body?.renew === true })) });
  } catch (e) {
    return voicesError(e);
  }
}
