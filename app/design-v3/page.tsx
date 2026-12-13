// Д1a (#1196, флаг design_v3): внутренняя страница-образец дизайна v3 — все базовые компоненты components/ui/v3 на тёмном и
// светлом фоне, шрифты и цифры. Без флага — 404; закрыта от индексации. Это не экран продукта: тексты здесь — подписи образца.
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import type { ReactNode } from "react";
import { loginOn } from "@/components/site/gate";
import {
  Accent,
  Button,
  ButtonLink,
  Card,
  Eyebrow,
  LangStatusChip,
  SectionHeading,
  SiteFooterV3,
  SiteHeaderV3,
  type CardTone,
  type LangPart,
  type LangStatus,
  type NavItem,
  type Tone,
} from "@/components/ui/v3";
import { flag } from "@/lib/flags";

// Флаг — окружением, поэтому страница не кэшируется на этапе сборки
export const dynamic = "force-dynamic";

export const metadata: Metadata = { title: "Дизайн v3 · образец · Книга семьи", robots: { index: false, follow: false } };

// Только существующие маршруты сайта (правило §0.3) — те же, что в шапке и подвале нынешнего сайта (components/site/SiteShell.tsx)
const NAV: readonly NavItem[] = [
  { href: "/pricing", label: "site.nav.pricing" },
  { href: "/centers", label: "site.nav.centers" },
  { href: "/contacts", label: "site.nav.contacts" },
];
const FOOTER: readonly NavItem[] = [
  ...NAV,
  { href: "/legal/offer", label: "site.footer.offer" },
  { href: "/legal/refund", label: "site.footer.refund" },
  { href: "/legal/privacy", label: "site.footer.privacy" },
];

// Образец чипов: все сочетания «что × статус». На экранах статусы — из реестра языков (#1197), не руками.
const CHIPS: readonly [LangPart, LangStatus][] = [
  ["story", "ready"],
  ["book", "soon"],
  ["ui", "preparing"],
];

const SECTION: Readonly<Record<"dark" | "paper" | "linen", string>> = {
  dark: "bg-walnut-deep text-paper",
  paper: "bg-paper text-walnut",
  linen: "bg-linen text-walnut",
};

function Section({ id, bg, label, children }: { id: string; bg: keyof typeof SECTION; label: string; children: ReactNode }) {
  return (
    <section aria-label={label} data-testid={`design-v3-${id}`} className={SECTION[bg]}>
      <div className="mx-auto flex max-w-v3 flex-col gap-8 px-4 py-16 sm:px-8">{children}</div>
    </section>
  );
}

const cardTones = (tone: Tone): readonly CardTone[] => (tone === "dark" ? ["dark", "dark-outline"] : ["light", "light"]);

function Samples({ tone }: { tone: Tone }) {
  const sub = tone === "dark" ? "text-on-dark" : "text-ink-soft";
  return (
    <>
      <div className="flex flex-wrap items-center gap-3">
        <Button tone={tone}>Основная кнопка</Button>
        <Button tone={tone} variant="secondary">
          Вторичная кнопка
        </Button>
        <ButtonLink tone={tone} size="lg" href="/design-v3">
          Основная, крупная (56 px)
        </ButtonLink>
        <Button tone={tone} disabled>
          Недоступна
        </Button>
      </div>
      <div className="flex flex-wrap items-center gap-3">
        <Button tone={tone} size="kiosk">
          Киоск — 64 px
        </Button>
        <Button tone={tone} size="kiosk" variant="secondary">
          Киоск, вторичная
        </Button>
      </div>
      <div className="grid gap-4 sm:grid-cols-2">
        {cardTones(tone).map((ct, i) => (
          <Card key={`${ct}-${i}`} tone={ct} className="flex flex-col gap-3">
            <Eyebrow tone={tone}>Карточка · {ct}</Eyebrow>
            <h3 className="font-display text-3xl font-bold">Глава 01 · 1946–2026</h3>
            <p className={`text-body-v3 ${sub}`}>
              Текст карточки — Inter 17 px. Казахские буквы: Әә Ғғ Ққ Ңң Өө Ұұ Үү Һһ Іі. Цена — 12 900 ₸, № 7.
            </p>
          </Card>
        ))}
      </div>
      <div className="flex flex-wrap gap-2">
        {CHIPS.map(([part, status]) => (
          <LangStatusChip key={`${part}-${status}`} part={part} status={status} tone={tone} />
        ))}
      </div>
    </>
  );
}

export default function DesignV3Page() {
  if (!flag("design_v3")) notFound();
  const login = loginOn() ? "/login" : null;
  return (
    <div data-testid="design-v3">
      <SiteHeaderV3 nav={NAV} loginHref={login} />
      <main>
        <Section id="dark" bg="dark" label="Тёмный фон">
          <SectionHeading
            level="h1"
            tone="dark"
            eyebrow="Образец дизайна v3 · тёмный фон"
            title={
              <>
                Заголовок H1 — Cormorant Garamond, <Accent tone="dark">курсив 500</Accent>
              </>
            }
            lead="Вводный абзац раздела — Inter 18 px. Только для команды: страница показывает базовые компоненты components/ui/v3."
          />
          <Samples tone="dark" />
        </Section>

        <Section id="paper" bg="paper" label="Светлый фон">
          <SectionHeading
            tone="light"
            eyebrow="Светлый фон · paper"
            title={
              <>
                Заголовок H2 — <Accent>с акцентом</Accent>
              </>
            }
            lead="Надзаголовок на светлом — seal-dark, на тёмном — copper-light. Основные кнопки везде медные."
          />
          <Samples tone="light" />
        </Section>

        <Section id="linen" bg="linen" label="Лён">
          <SectionHeading tone="light" eyebrow="Светлый раздел · linen" title="Цифры 0123456789 — прописные" />
          <div className="grid gap-4 sm:grid-cols-3">
            <Card>
              <p className="font-display text-4xl font-semibold">Cormorant 600</p>
            </Card>
            <Card>
              <p className="font-display text-4xl font-bold">Cormorant 700</p>
            </Card>
            <Card>
              <p className="font-display text-4xl font-medium italic">Cormorant italic</p>
            </Card>
            <Card>
              <p className="text-xl font-normal">Inter 400</p>
            </Card>
            <Card>
              <p className="text-xl font-medium">Inter 500</p>
            </Card>
            <Card>
              <p className="text-xl font-semibold">Inter 600</p>
            </Card>
          </div>
        </Section>

        <Section id="chrome-light" bg="paper" label="Шапка и подвал на светлом">
          <Eyebrow>Шапка и подвал — светлый вариант</Eyebrow>
          <div className="overflow-hidden rounded-card-v3 border border-line">
            <SiteHeaderV3 nav={NAV} loginHref={login} tone="light" />
            <SiteFooterV3 links={FOOTER} tone="light" />
          </div>
        </Section>
      </main>
      <SiteFooterV3 links={FOOTER} />
    </div>
  );
}
