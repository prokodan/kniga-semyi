#!/usr/bin/env python3
"""Шрифты PDF книги v3 (Д4b, флаг design_v3): Cormorant Garamond → public/fonts/v3/pdf/*.ttf и (Д4d) v3/CormorantGaramond-500.ttf.

Запуск (нужен fonttools: pip install fonttools):
    python3 lib/book/pdf/build-v3-fonts.py <папка ofl/cormorantgaramond из google/fonts>

Источник — google/fonts, ofl/cormorantgaramond: переменные CormorantGaramond[wght].ttf и CormorantGaramond-Italic[wght].ttf
(те же, из которых Д1a собрал woff2 для сайта; лицензия OFL — public/fonts/v3/CormorantGaramond-OFL.txt).

Зачем отдельные TTF: @react-pdf/renderer берёт статичный TTF на начертание и не умеет font-feature-settings, а у переменного
шрифта печатает только начертание по умолчанию. Здесь:
  - статичные начертания: 500 (основной текст глав, Д4d), 600 (запасное, если файла 500 нет), 700 (заголовки),
    курсив 500 (цитаты);
  - цифры по умолчанию — лининговые (lnum вшит в cmap): иначе «01» выглядит как «oi» (docs/design/v3/README.md §2);
  - подмножество: латиница, кириллица с казахскими буквами, типографские знаки, ₸ ₽ € №;
  - без хинтинга (для печати он не нужен) и без locl (см. build);
В PDF react-pdf всё равно встраивает только использованные глифы.
"""
import os
import sys

from fontTools.subset import Options as SubsetOptions, Subsetter
from fontTools.ttLib import TTFont
from fontTools.varLib.instancer import instantiateVariableFont

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), "..", "..", ".."))
OUT = os.path.join(ROOT, "public", "fonts", "v3", "pdf")

WANT = [
    (0x20, 0x7E),
    (0xA0, 0xFF),
    (0x100, 0x17F),  # ТР1 (#1528): латиница-расширенная A — турецкие ğ ı İ ş
    (0x400, 0x45F),  # русский
    (0x490, 0x4FF),  # казахские буквы (әғқңөұүһі) и прочая кириллица
    (0x2010, 0x2027),
    (0x2030, 0x203A),
    (0x20AC, 0x20AC),
    (0x20B8, 0x20B8),
    (0x20BD, 0x20BD),
    (0x2116, 0x2116),
    (0x2190, 0x2193),
]
KAZAKH = "ӘәҒғҚқҢңӨөҰұҮүҺһІі"
TURKISH = "ÇĞİÖŞÜçğıöşü"


def codepoints():
    s = set()
    for a, b in WANT:
        s.update(range(a, b + 1))
    return s


def lining_digits(font):
    """Цифры по умолчанию → лининговые: глифы из фичи lnum ставим в cmap на место старостильных."""
    if "GSUB" not in font:
        return 0
    gsub = font["GSUB"].table
    lookups = set()
    for rec in gsub.FeatureList.FeatureRecord:
        if rec.FeatureTag == "lnum":
            lookups.update(rec.Feature.LookupListIndex)
    mapping = {}
    for i in sorted(lookups):
        lk = gsub.LookupList.Lookup[i]
        for st in lk.SubTable:
            if lk.LookupType == 7:  # extension
                st = st.ExtSubTable
            if getattr(st, "mapping", None):
                mapping.update(st.mapping)
    n = 0
    for table in font["cmap"].tables:
        for cp in range(0x30, 0x3A):
            g = table.cmap.get(cp)
            if g in mapping:
                table.cmap[cp] = mapping[g]
                n += 1
    return n


def build(src, wght, out_name, family, style_name):
    font = TTFont(src)
    font = instantiateVariableFont(font, {"wght": wght}, updateFontNames=False)
    changed = lining_digits(font)
    opts = SubsetOptions()
    # без locl: react-pdf (fontkit) применяет его без учёта языка — «й» становилась болгарской формой без юникода
    # (в PDF не находилась поиском и не копировалась). Русскому и казахскому locl не нужен.
    opts.layout_features = ["kern", "liga", "ccmp", "mark", "mkmk"]
    opts.name_IDs = ["*"]
    opts.notdef_outline = True
    opts.glyph_names = False
    opts.hinting = False
    sub = Subsetter(options=opts)
    sub.populate(unicodes=codepoints())
    sub.subset(font)
    name = font["name"]
    for rec in list(name.names):
        if rec.nameID in (1, 16):
            name.setName(family, rec.nameID, rec.platformID, rec.platEncID, rec.langID)
        elif rec.nameID in (2, 17):
            name.setName(style_name, rec.nameID, rec.platformID, rec.platEncID, rec.langID)
        elif rec.nameID == 4:
            name.setName(f"{family} {style_name}", 4, rec.platformID, rec.platEncID, rec.langID)
        elif rec.nameID == 6:
            # имя шрифта в PDF (по нему тест lib/book/pdf/v3.test.ts узнаёт Cormorant)
            name.setName(f"CormorantPDF-{style_name.replace(' ', '')}", 6, rec.platformID, rec.platEncID, rec.langID)
    font["OS/2"].usWeightClass = wght
    cmap = font.getBestCmap()
    missing = [c for c in KAZAKH + TURKISH if ord(c) not in cmap]
    if missing:
        sys.exit(f"{out_name}: нет казахских или турецких букв {''.join(missing)}")
    dst = os.path.join(OUT, out_name)
    font.flavor = None
    font.recalcTimestamp = False  # одинаковый вход — одинаковые байты
    font["head"].modified = font["head"].created
    font.save(dst)
    print(f"{out_name}: {len(cmap)} символов, цифр lnum {changed}, {os.path.getsize(dst) // 1024} КБ")


if __name__ == "__main__":
    if len(sys.argv) != 2:
        sys.exit(__doc__)
    src = sys.argv[1]
    os.makedirs(OUT, exist_ok=True)
    upright = os.path.join(src, "CormorantGaramond[wght].ttf")
    italic = os.path.join(src, "CormorantGaramond-Italic[wght].ttf")
    # Д4d: основной текст глав — 500; лежит уровнем выше, его и берёт fonts-v3.ts (BODY_500)
    build(upright, 500, os.path.join("..", "CormorantGaramond-500.ttf"), "Cormorant PDF", "Medium")
    build(upright, 600, "CormorantGaramond-SemiBold.ttf", "Cormorant PDF", "SemiBold")
    build(upright, 700, "CormorantGaramond-Bold.ttf", "Cormorant PDF", "Bold")
    build(italic, 500, "CormorantGaramond-MediumItalic.ttf", "Cormorant PDF", "Medium Italic")
