// Л3 (#1185, флаг accounts_v1): строки для семей, пришедших по ссылке-приглашению центра (/start?center=akcc) — на /start и в
// оплате. Отдельный файл: тексты центров пока только по-русски (экраны /start и «Тариф и покупки» переведены на ключи).
import type { Org } from "@/lib/community/orgs";
import { AKNC_LEGACY_REF } from "@/lib/centers/ids";

// Д3d (#1218): вид v3 — только под data-design="v3" (флаг design_v3): лён, радиус карточки v3, текст ≥ 17 px.
const V3 = "in-data-[design=v3]:rounded-card-v3 in-data-[design=v3]:bg-linen in-data-[design=v3]:text-body-v3 in-data-[design=v3]:text-walnut";

export function OrgInviteNote({ org }: { org: Org }) {
  // Ц1: пакет корё-сарам и скидка по коду общины есть только у АКНЦ — другому центру их не обещаем (его экран делает Ц7)
  if (org.ref !== AKNC_LEGACY_REF)
    return (
      <p className={`rounded-card border border-gold bg-paper-deep px-4 py-3 text-ink-soft ${V3}`} data-testid="org-invite" data-org={org.ref}>
        Вас пригласил центр «{org.title}». Книга будет вашей: центр увидит её, только если вы разрешите.
      </p>
    );
  return (
    <p className={`rounded-card border border-gold bg-paper-deep px-4 py-3 text-ink-soft ${V3}`} data-testid="org-invite" data-org={org.ref}>
      Приглашение {org.title}: книга будет в кабинете центра, вопросы и языки для корё-сарам (русский и корейский) уже выбраны,
      скидка {org.title} −15 % подставится при оплате.
    </p>
  );
}

export function OrgCodeNote({ title }: { title: string }) {
  return (
    <p className={`rounded-card border border-gold bg-paper-deep px-4 py-3 text-sm text-ink-soft ${V3}`} data-testid="org-code-note">
      Вы пришли по приглашению {title}: код {title} −15 % подставится при оплате.
    </p>
  );
}
