import type { FlagInfo } from "../info";

export default {
  description:
    "Дизайн v3 «Голос в доме» (docs/design/v3/README.md). Д1a (#1196): корневой layout ставит <html data-design=\"v3\"> — " +
    "включаются токены v3 (орех, лён, медь), свои шрифты (Inter — текст, Cormorant Garamond — заголовки v3), favicon и " +
    "manifest из public/brand, внутренняя страница-образец /design-v3. Д1d: письма — HTML с тёмной шапкой, кнопкой и «что " +
    "дальше» плюс текстовая версия (lib/mail/layout.ts, lib/mail/v3; предпросмотр /admin/mail-preview — сотрудникам, без " +
    "флага). Д2a: главная «/» (при landing_v3, кроме входа от АКНЦ) — components/site/v3/HomeV3.tsx, языки — из реестра " +
    "языков. Д4a: киоск АКНЦ (тёмный орех, memoroots, полки, панель «Расскажите свою историю», кнопки ≥ 64 px, текст ≥ 22 px, " +
    "заставка простоя через 3 мин на входе, в очереди и в архиве) и кабинет центра /center. Д4b: PDF книги — " +
    "lib/book/pdf/document-v3.tsx (обложка с эмблемой и «Семья <фамилия>», Cormorant + Noto Serif KR, номер " +
    "главы печатью / нефритом, memoroots в выходных данных; вид входит в хэш состава книги — PDF пересоберётся). Экраны " +
    "переводятся на v3 волнами Д2–Д4 — кнопки, маршруты и data-testid те же. Д4d: текст глав на сайте и в PDF — Cormorant 500, " +
    "в переключателе только языки с ui ≥ beta, админка в токенах v3, в шапке сайта кнопка «Начать». Выключен — сайт, семья, киоск, " +
    "PDF как сейчас, письма прежние (только текст), /design-v3 — 404. Окружением (FLAGS_ON) — всё; одной семье (families.labs) — " +
    "только её экраны по ссылке (/f, главы, /book, /record, /checkout, /extras) и PDF; главная, киоск, /listen и письма — " +
    "окружением (docs/LAUNCH-design-v3.md).",
  owner: "Данил",
  issue: 1196,
} satisfies FlagInfo;
