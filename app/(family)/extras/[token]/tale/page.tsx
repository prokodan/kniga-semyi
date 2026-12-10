import { redirect } from "next/navigation";
import { getFamilyByToken } from "@/lib/db/access";
import { flagFor } from "@/lib/source-flag";
import { LinkNotFound } from "../../../_ui/LinkNotFound";
import { toFamilyRegion } from "@/lib/regions/redirect";

export const dynamic = "force-dynamic";

// /extras/<token>/tale — старый адрес сказки (I8). #532: два продукта — две страницы; чат 2C-7 (#922): сказки 1.0 больше
// нет, адрес только ведёт на новые страницы — «История для самых маленьких» (/extras/<token>/little-story), а
// ?kind=tale2 при tales_v2 — «Сказка 2.0» (/extras/<token>/tale2).
export default async function TalePage({ params, searchParams }: { params: Promise<{ token: string }>; searchParams: Promise<{ kind?: string }> }) {
  const { token } = await params;
  await toFamilyRegion(token, `/extras/${token}/tale`); // А2г-2: семья другого региона — 307 на его хост (REGION_HOSTS)
  const view = await getFamilyByToken(token);
  if (!view) return <LinkNotFound token={token} />;
  const ctx = { familyId: view.family.id, labs: view.family.labs, source: view.family.source };
  if ((await searchParams).kind === "tale2" && flagFor("tales_v2", ctx)) redirect(`/extras/${token}/tale2`);
  redirect(`/extras/${token}/little-story`);
}
