// Д1a (#1196, флаг design_v3): базовые компоненты дизайна v3 «Голос в доме» (docs/design/v3/README.md §4).
// Цвета v3 есть только под <html data-design="v3"> — компоненты ставим только на экраны за флагом design_v3.
// Образец всех компонентов на светлом и тёмном фоне — /design-v3 (внутренняя, только при флаге).
export { Button, ButtonLink, buttonCls, type ButtonSize, type ButtonVariant } from "./Button";
export { Card, cardCls, type CardPad, type CardTone } from "./Card";
export { Eyebrow, eyebrowCls } from "./Eyebrow";
export { Accent, SectionHeading, headingCls } from "./SectionHeading";
export { SiteHeaderV3, NAV_CLS, type NavItem } from "./SiteHeaderV3";
export { SiteFooterV3 } from "./SiteFooterV3";
export { LangStatusChip, chipCls, dotCls, statusTextCls, type LangPart, type LangStatus } from "./LangStatusChip";
export type { Tone } from "./tone";
