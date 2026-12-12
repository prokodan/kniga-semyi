// Л3 (#1185, флаг accounts_v1): строки для семей, пришедших по ссылке-приглашению центра (/start?center=akcc) — на /start и в
// оплате. Отдельный файл: тексты центров пока только по-русски (экраны /start и «Тариф и покупки» переведены на ключи).
import type { Org } from "@/lib/community/orgs";

export function OrgInviteNote({ org }: { org: Org }) {
  return (
    <p className="rounded-card border border-gold bg-paper-deep px-4 py-3 text-ink-soft" data-testid="org-invite" data-org={org.ref}>
      Приглашение {org.title}: книга будет в кабинете центра, вопросы и языки для корё-сарам (русский и корейский) уже выбраны,
      скидка {org.title} −15 % подставится при оплате.
    </p>
  );
}

export function OrgCodeNote({ title }: { title: string }) {
  return (
    <p className="rounded-card border border-gold bg-paper-deep px-4 py-3 text-sm text-ink-soft" data-testid="org-code-note">
      Вы пришли по приглашению {title}: код {title} −15 % подставится при оплате.
    </p>
  );
}
