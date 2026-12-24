// Ц7 (флаг centers_v1): страница ссылки центра «со скидкой общины» — components/center/link/LinkPage.tsx.
import { LinkPage, linkMetadata } from "@/components/center/link/LinkPage";

export const dynamic = "force-dynamic";
export const generateMetadata = linkMetadata;

export default async function Page({ params }: { params: Promise<{ token: string }> }) {
  return <LinkPage kind="community" token={(await params).token} />;
}
