import "server-only";
// Ц7 (docs/v3/CENTERS.md §8.3): счёт центра в PDF — на языке того, кто открыл. Пока нет юрлица, на счёте крупно «Демо-счёт, не для
// оплаты» — сверху и поперёк листа, а вместо реквизитов стоит заглушка. Состав и цены — снимок из счёта, прайс здесь не читаем.
import { Document, Page, renderToBuffer, StyleSheet, Text, View } from "@react-pdf/renderer";
import { primeBookFonts } from "@/lib/book/pdf/fonts";
import { FAMILY_V3, FAMILY_V3_KO, primeV3Fonts, registerV3Fonts } from "@/lib/book/pdf/fonts-v3";
import { COLOR_V3 as C } from "@/lib/book/pdf/theme-v3";
import type { Locale } from "@/lib/i18n/locales";
import { makeT, type T } from "@/lib/i18n/translate";
import { formatKzt } from "@/lib/payments/plans";
import type { OrgInvoiceRow, OrgRow } from "@/lib/types";
import { invoiceLegal } from "./invoices";
import { itemOf } from "./prices";

const s = StyleSheet.create({
  page: { padding: 48, fontSize: 12, lineHeight: 1.35, color: C.walnut, backgroundColor: "#ffffff" },
  demo: { borderWidth: 2, borderColor: C.seal, color: C.seal, paddingVertical: 12, paddingHorizontal: 14, marginBottom: 22 },
  demoBig: { fontSize: 25, fontWeight: 700, lineHeight: 1.15, textAlign: "center" },
  demoText: { fontSize: 12, textAlign: "center", marginTop: 4 },
  mark: { position: "absolute", left: -40, right: -40, top: 430, textAlign: "center", fontSize: 46, fontWeight: 700, color: C.seal, opacity: 0.12, transform: "rotate(-32deg)" },
  title: { fontSize: 27, fontWeight: 700, lineHeight: 1.15 },
  date: { fontSize: 13, color: C.inkSoft, marginTop: 2, marginBottom: 20 },
  sides: { flexDirection: "row", gap: 24, marginBottom: 22 },
  side: { flex: 1 },
  label: { fontSize: 11, color: C.muted, marginBottom: 2 },
  name: { fontSize: 14, fontWeight: 600 },
  row: { flexDirection: "row", borderBottomWidth: 1, borderColor: C.line, paddingVertical: 8 },
  head: { color: C.muted, fontSize: 11 },
  what: { flex: 1, paddingRight: 8 },
  num: { width: 82, textAlign: "right" },
  qty: { width: 48, textAlign: "right" },
  total: { flexDirection: "row", justifyContent: "flex-end", marginTop: 14, fontSize: 18, fontWeight: 700 },
  after: { marginTop: 24, color: C.inkSoft },
});

type Invoice = Pick<OrgInvoiceRow, "number" | "lines" | "total_kzt" | "status" | "demo" | "created_at">;

function InvoiceDoc({ inv, org, legal, locale, t }: { inv: Invoice; org: Pick<OrgRow, "name" | "city" | "tz">; legal: string | null; locale: Locale; t: T }) {
  const day = new Intl.DateTimeFormat(locale, { day: "numeric", month: "long", year: "numeric", timeZone: org.tz }).format(new Date(inv.created_at));
  const title = t("cm.pdf.title", { n: inv.number });
  const demo = inv.demo || !legal;
  return (
    <Document title={title} author="memoroots" language={locale}>
      <Page size="A4" style={[s.page, { fontFamily: locale === "ko" ? FAMILY_V3_KO : FAMILY_V3 }]}>
        {demo && <Text style={s.mark}>{t("cm.pdf.demo")}</Text>}
        {demo && (
          <View style={s.demo}>
            <Text style={s.demoBig}>{t("cm.pdf.demo")}</Text>
            <Text style={s.demoText}>{t("cm.pdf.demo.text")}</Text>
          </View>
        )}
        {inv.status === "cancelled" && (
          <View style={s.demo}>
            <Text style={s.demoBig}>{t("cm.pdf.cancelled")}</Text>
          </View>
        )}
        <Text style={s.title}>{title}</Text>
        <Text style={s.date}>{day}</Text>
        <View style={s.sides}>
          <View style={s.side}>
            <Text style={s.label}>{t("cm.pdf.from")}</Text>
            <Text style={s.name}>memoroots</Text>
            <Text>{demo ? t("cm.pdf.legal.soon") : legal}</Text>
          </View>
          <View style={s.side}>
            <Text style={s.label}>{t("cm.pdf.to")}</Text>
            <Text style={s.name}>{org.name}</Text>
            {org.city ? <Text>{org.city}</Text> : null}
          </View>
        </View>
        <View style={[s.row, s.head]}>
          <Text style={s.what}>{t("cm.pdf.what")}</Text>
          <Text style={s.qty}>{t("cm.pdf.qty")}</Text>
          <Text style={s.num}>{t("cm.pdf.unit")}</Text>
          <Text style={s.num}>{t("cm.pdf.sum")}</Text>
        </View>
        {inv.lines.map((l) => {
          const item = itemOf(l.sku);
          return (
            <View key={l.sku} style={s.row} wrap={false}>
              <Text style={s.what}>{item ? t(`cm.item.${item}`) : l.title}</Text>
              <Text style={s.qty}>{l.qty}</Text>
              <Text style={s.num}>{formatKzt(l.unitKzt)}</Text>
              <Text style={s.num}>{formatKzt(l.totalKzt)}</Text>
            </View>
          );
        })}
        <View style={s.total}>
          <Text>
            {t("cm.pdf.total")}: {formatKzt(inv.total_kzt)}
          </Text>
        </View>
        <Text style={s.after}>{t("cm.pdf.after")}</Text>
      </Page>
    </Document>
  );
}

/** Счёт, выписанный без реквизитов, остаётся демонстрационным и после того, как они появятся: платить по нему нельзя. */
export async function renderInvoice(inv: Invoice, org: Pick<OrgRow, "name" | "city" | "tz">, locale: Locale, legal: string | null = invoiceLegal()): Promise<Buffer> {
  registerV3Fonts();
  await Promise.all([primeBookFonts(), primeV3Fonts()]);
  return renderToBuffer(<InvoiceDoc inv={inv} org={org} legal={legal} locale={locale} t={makeT(locale)} />);
}
