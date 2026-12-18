#!/usr/bin/env python3
"""Шрифты сказок (#466) из github.com/google/fonts → public/fonts/tale/*.ttf.

Решение Данила 01.12 (docs/v2/TALES.md §4.6):
  «Сказка 2.0» (tales_v2)                  — Kurale (RU / KZ) + Gowun Batang (KO);
  «История для самых маленьких» (little_story) — Pangolin (RU / KZ) + Gaegu (KO, набирать на 25 % крупнее).
Все — SIL Open Font License 1.1, встраивание в PDF разрешено (public/fonts/tale/OFL-*.txt).

Запуск (нужен fonttools: pip install fonttools brotli):
    python3 lib/book/pdf/build-tale-fonts.py <папка со скачанными TTF>
где в папке лежат файлы из google/fonts/ofl/<семейство>/ как есть:
    Kurale-Regular.ttf, GowunBatang-Regular.ttf, Pangolin-Regular.ttf, Gaegu-Regular.ttf
    (curl -sLO https://raw.githubusercontent.com/google/fonts/main/ofl/kurale/Kurale-Regular.ttf и т.д.)

Все четыре в google/fonts — статические (не variable, таблицы fvar нет): нарезать статику не нужно; скрипт падает,
если файл окажется переменным, — тогда сначала `fonttools varLib.instancer <файл> wght=400`.
Корейские — только 2 350 слогов, те же, что в книге (public/fonts/NotoSerifKR.syllables.txt): всё, что печатается
сказкой по-корейски, книга уже проверяет тем же списком (missingKorean). Кириллица — с казахскими буквами
(Ә Ғ Қ Ң Ө Ұ Ү Һ І): скрипт падает, если какой-то буквы нет.
"""
import os
import sys

from fontTools.subset import Options as SubsetOptions, Subsetter
from fontTools.ttLib import TTFont

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), "..", "..", ".."))
OUT = os.path.join(ROOT, "public", "fonts", "tale")

ASCII = [(0x20, 0x7E), (0xA0, 0xFF), (0x2010, 0x2027), (0x2030, 0x203A), (0x2116, 0x2116), (0x20B8, 0x20B8)]
CYR = [(0x400, 0x45F), (0x490, 0x4FF)]  # русский + казахские буквы
KAZAKH = "ӘҒҚҢӨҰҮҺІәғқңөұүһі"
# ТР1 (#1528): латиница-расширенная A — турецкие ğ ı İ ş; скрипт падает, если какой-то буквы нет
LATIN_EXT_A = [(0x100, 0x17F)]
TURKISH = "ÇĞİÖŞÜçğıöşü"
RUSSIAN = "АБВГДЕЁЖЗИЙКЛМНОПРСТУФХЦЧШЩЪЫЬЭЮЯабвгдеёжзийклмнопрстуфхцчшщъыьэюя"


def syllables():
    text = open(os.path.join(ROOT, "public", "fonts", "NotoSerifKR.syllables.txt"), encoding="utf-8").read()
    return [(ord(c), ord(c)) for c in text]


HANGUL = syllables() + [(0x1100, 0x11FF), (0x3130, 0x318F), (0x3000, 0x303F), (0xFF01, 0xFF5E), (0x20, 0x7E), (0x2018, 0x201D), (0x2026, 0x2026), (0xB7, 0xB7)]


def cps(ranges):
    s = set()
    for a, b in ranges:
        s.update(range(a, b + 1))
    return s


def build(src_dir, src, out, want, must=""):
    f = TTFont(os.path.join(src_dir, src))
    if "fvar" in f:
        sys.exit(f"{src}: переменный шрифт — сначала нарежьте статику (fonttools varLib.instancer)")
    cmap = f.getBestCmap()
    missing = [c for c in must if ord(c) not in cmap]
    if missing:
        sys.exit(f"{src}: нет букв {''.join(missing)}")
    opts = SubsetOptions()
    opts.layout_features = ["kern", "liga", "ccmp", "locl", "mark", "mkmk"]
    opts.name_IDs = ["*"]
    opts.notdef_outline = True
    opts.glyph_names = False
    opts.hinting = False  # для печати хинтинг не нужен
    sub = Subsetter(options=opts)
    sub.populate(unicodes=cps(want) & set(cmap))
    sub.subset(f)
    f.flavor = None
    dst = os.path.join(OUT, out)
    f.save(dst)
    print(f"{out}: {len(f.getBestCmap())} символов, {os.path.getsize(dst) // 1024} КБ")


if __name__ == "__main__":
    if len(sys.argv) < 2:
        sys.exit(__doc__)
    src_dir = sys.argv[1]
    os.makedirs(OUT, exist_ok=True)
    build(src_dir, "Kurale-Regular.ttf", "Kurale-Regular.ttf", ASCII + LATIN_EXT_A + CYR, RUSSIAN + KAZAKH + TURKISH)
    build(src_dir, "Pangolin-Regular.ttf", "Pangolin-Regular.ttf", ASCII + LATIN_EXT_A + CYR, RUSSIAN + KAZAKH + TURKISH)
    build(src_dir, "GowunBatang-Regular.ttf", "GowunBatang-Regular.ttf", HANGUL)
    build(src_dir, "Gaegu-Regular.ttf", "Gaegu-Regular.ttf", HANGUL)
