"""Shrinks the web fonts to just what the site uses.

Run from the chamra folder:  python scripts/subset-fonts.py
Needs:  pip install fonttools brotli

- Keeps Basic Latin, Latin-1 (accented names for engraving) and common punctuation.
- Limits weights to the range the site uses.
- Newsreader: only used for paragraphs at regular weight, so it becomes a single static font.
Originals stay in fonts-src/; results go to public/fonts/.
"""
from pathlib import Path

from fontTools import subset
from fontTools.ttLib import TTFont
from fontTools.varLib import instancer

UNICODES = (
    list(range(0x20, 0x7F))        # Basic Latin
    + list(range(0xA0, 0x100))     # Latin-1: accented letters, ×, ©, non-breaking space
    + list(range(0x2010, 0x2027))  # dashes, curly quotes, bullet, ellipsis
    + [0x2032, 0x2033, 0x20AC, 0x2122]
)

FONTS = {
    'bricolage-grotesque-latin.woff2': {'wght': (400, 800)},
    'newsreader-latin.woff2': {'wght': 400, 'opsz': 16},
}

src_dir, out_dir = Path('fonts-src'), Path('public/fonts')
for name, axes in FONTS.items():
    font = TTFont(src_dir / name)
    options = subset.Options()
    options.flavor = 'woff2'
    options.layout_features = ['kern', 'liga', 'calt', 'ccmp', 'locl', 'mark', 'mkmk', 'onum', 'pnum', 'tnum', 'lnum']
    options.name_IDs = ['*']
    options.notdef_outline = True
    sub = subset.Subsetter(options)
    sub.populate(unicodes=UNICODES)
    sub.subset(font)
    font = instancer.instantiateVariableFont(font, axes)
    out = out_dir / name
    font.flavor = 'woff2'
    font.save(out)
    before = (src_dir / name).stat().st_size // 1024
    after = out.stat().st_size // 1024
    print(f'{name}: {before} KB -> {after} KB')
