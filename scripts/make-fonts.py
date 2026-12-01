"""One-off: subset DotGothic16 (SIL Open Font License) to the characters the cards use.
Run: python3 scripts/make-fonts.py <dotgothic16-latin.woff2> <dotgothic16-jp.woff2>
"""
import sys, re, pathlib
from fontTools import subset
from fontTools.ttLib import TTFont

root = pathlib.Path(__file__).resolve().parent.parent
src = ''.join((root / f).read_text(encoding='utf-8') for f in ('scripts/render.mjs', 'scripts/build.mjs', 'config.json'))
jp = sorted({c for c in src if ord(c) > 0x2FFF})
latin = [chr(c) for c in range(0x20, 0x7F)] + list('·…—–’‘“”×÷°¥')
for path, chars, out in ((sys.argv[1], latin, 'dg-latin.woff2'), (sys.argv[2], jp, 'dg-jp.woff2')):
    font = TTFont(path)
    opts = subset.Options(); opts.flavor = 'woff2'; opts.layout_features = ['*']
    sub = subset.Subsetter(opts)
    sub.populate(text=''.join(chars))
    sub.subset(font)
    font.flavor = 'woff2'
    font.save(root / 'assets' / 'fonts' / out)
    print(out, len(chars), 'chars')
