#!/usr/bin/env python3
"""Arabic text face subset (D-084). Run from the repository root after adding Arabic text with a new character:

    python3 -I scripts/fonts/subset-arabic.py

Reads IBM Plex Sans Arabic (Arabic subset files from @fontsource/ibm-plex-sans-arabic, SIL OFL 1.1), keeps only the
Arabic-script code points that occur anywhere in src/ (plus Arabic-Indic digits for the «٠١٢» setting and the joiners),
with every OpenType layout feature, and writes src/assets/fonts/tayyar-arabic/: one woff2 per weight and
codepoints.json (read back from the written fonts' cmap). Plex has the Reserved Font Name "Plex", so the subset is
renamed "Tayyar Arabic" (OFL §3); copyright and licence names are kept, OFL.txt sits beside the files.
Characters outside the subset fall back to the full IBM Plex Sans Arabic face in the CSS stack, so there is no tofu.
Needs fontTools and brotli (pip install fonttools brotli).
"""
import json, os, sys
from fontTools import subset
from fontTools.ttLib import TTFont

ROOT = os.getcwd()
SRC = os.path.join(ROOT, 'src')
OUT = os.path.join(SRC, 'assets', 'fonts', 'tayyar-arabic')
FS = os.path.join(ROOT, 'node_modules', '@fontsource', 'ibm-plex-sans-arabic', 'files')
WEIGHTS = {400: 'Regular', 500: 'Medium', 600: 'SemiBold', 700: 'Bold'}
ARABIC = [(0x0600, 0x06FF), (0x0750, 0x077F), (0x0870, 0x08FF), (0xFB50, 0xFDFF), (0xFE70, 0xFEFF)]
ALWAYS = set(range(0x0660, 0x066A)) | {0x066A, 0x066B, 0x066C, 0x060C, 0x061B, 0x061F, 0x0640, 0x200C, 0x200D, 0x200E, 0x200F}


def used_code_points():
    cps = set(ALWAYS)
    for root, _dirs, files in os.walk(SRC):
        if os.path.join('assets', 'fonts') in root:
            continue
        for f in files:
            if f.endswith(('.ts', '.tsx', '.css', '.json', '.md', '.mjs')):
                with open(os.path.join(root, f), encoding='utf-8') as fh:
                    for ch in fh.read():
                        o = ord(ch)
                        if any(a <= o <= b for a, b in ARABIC):
                            cps.add(o)
    return cps


def rename(font, style):
    name = font['name']
    fam, full, ps = 'Tayyar Arabic', f'Tayyar Arabic {style}', f'TayyarArabic-{style}'
    for rec in list(name.names):
        if rec.nameID in (16, 17, 21, 22):
            name.removeNames(nameID=rec.nameID)
    for nid, val in ((1, fam), (2, style), (3, f'{ps};subset'), (4, full), (6, ps)):
        name.setName(val, nid, 3, 1, 0x409)
        name.setName(val, nid, 1, 0, 0)


def main():
    cps = used_code_points()
    os.makedirs(OUT, exist_ok=True)
    out_cps = None
    for w, style in WEIGHTS.items():
        src = os.path.join(FS, f'ibm-plex-sans-arabic-arabic-{w}-normal.woff2')
        font = TTFont(src)
        opts = subset.Options()
        opts.layout_features = ['*']
        opts.name_IDs = ['*']
        opts.name_languages = ['*']
        opts.notdef_outline = True
        opts.flavor = 'woff2'
        sub = subset.Subsetter(opts)
        sub.populate(unicodes=sorted(cps))
        sub.subset(font)
        rename(font, style)
        dst = os.path.join(OUT, f'tayyar-arabic-{w}.woff2')
        font.flavor = 'woff2'
        font.save(dst)
        got = sorted(TTFont(dst).getBestCmap().keys())
        out_cps = got if out_cps is None else sorted(set(out_cps) & set(got))
        print(f'{w}: {os.path.getsize(src)} -> {os.path.getsize(dst)} bytes, {len(got)} code points')
    with open(os.path.join(OUT, 'codepoints.json'), 'w', encoding='utf-8') as fh:
        json.dump(out_cps, fh)
        fh.write('\n')
    missing = sorted(cps - set(out_cps))
    if missing:
        print('not in the source font (fall back to the full face):', ' '.join(f'U+{c:04X}' for c in missing))
    return 0


if __name__ == '__main__':
    sys.exit(main())
