#!/usr/bin/env python3
"""Write the Font Awesome files the site serves, cut down to the icons its pages use.

    python3 scripts/subset-icons.py           # rewrite site/css/fontawesome.min.css and its fonts (needs fonttools)
    python3 scripts/subset-icons.py --check   # exit 1 if the served CSS is not what this script would write

The full Font Awesome Free 6.4.0 copy lives in scripts/fontawesome/ (its header says where it came from); it is not
published. This script looks for "fa-<name>" in every page and script under site/ (the sample websites have their
own files and are skipped), and writes:
  - site/css/fontawesome.min.css: the full stylesheet with only the icon rules of the icons in use (every rule that
    is not an icon, such as sizes and animations, stays), and only the @font-face rules of the fonts kept;
  - site/css/fonts/fa-solid-900.woff2 and fa-brands-400.woff2 (and fa-regular-400.woff2 if a page uses fa-regular):
    the fonts cut down to those icons' glyphs.
The full set is about 350 KB; the cut set is a few KB. The old v4/v5 family names (FontAwesome, Font Awesome 5)
are left out: the pages use the fa-solid and fa-brands classes.

scripts/build-pages.sh runs --check, so a page that starts using a new icon fails the build until this script has
been run and its output committed. Writing needs fonttools and brotli (pip install fonttools brotli); --check does
not.
"""
import re, sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
SITE = ROOT / 'site'
SRC = ROOT / 'scripts' / 'fontawesome'
CSS_OUT = SITE / 'css' / 'fontawesome.min.css'
FONTS_OUT = SITE / 'css' / 'fonts'
ICON_RULE = re.compile(r'^((?:\.fa-[a-z0-9-]+:before,?)+)\{content:"([^"]+)"\}$')
FONTS = {  # @font-face family + weight -> font file, and when it is needed
    ('Font Awesome 6 Brands', '400'): 'fa-brands-400.woff2',
    ('Font Awesome 6 Free', '900'): 'fa-solid-900.woff2',
    ('Font Awesome 6 Free', '400'): 'fa-regular-400.woff2',
}


def used_names():
    """Every fa-<name> token in the pages and scripts that can show an icon (the sample websites excluded)."""
    names = set()
    for f in SITE.rglob('*'):
        rel = f.relative_to(SITE).parts
        if f.suffix not in ('.html', '.js') or rel[0].startswith('website'):
            continue
        names |= set(re.findall(r'\bfa-([a-z0-9-]+)', f.read_text(errors='replace')))
    return names


def blocks(css):
    """Split a stylesheet into its top-level parts: comments and rules (an @-rule keeps its nested rules)."""
    out, i, n = [], 0, len(css)
    while i < n:
        if css[i].isspace():
            i += 1
        elif css.startswith('/*', i):
            j = css.index('*/', i) + 2
            out.append(css[i:j]); i = j
        else:
            j, depth = css.index('{', i), 0
            while True:
                if css[j] == '{': depth += 1
                elif css[j] == '}':
                    depth -= 1
                    if depth == 0: break
                j += 1
            out.append(css[i:j + 1]); i = j + 1
    return out


def font_face(block):
    family = re.search(r'font-family:"([^"]+)"', block)[1]
    weight = (re.search(r'font-weight:(\d+)', block) or [None, '400'])[1]
    return FONTS.get((family, weight))


def build():
    """The served stylesheet's text, and {font file: set of code points} for the fonts it keeps."""
    names = used_names()
    full = (SRC / 'fontawesome.min.css').read_text()
    parts, icons, codepoints = [], [], {}
    keep_regular = 'regular' in names
    for b in blocks(full):
        m = ICON_RULE.match(b)
        if m:
            sels = [s for s in m[1].rstrip(',').split(',') if s[4:-7] in names]
            if sels:
                parts.append(','.join(sels) + '{content:"%s"}' % m[2])
                icons += [s[4:-7] for s in sels]
            continue
        if b.startswith('@font-face'):
            f = font_face(b)
            if f and (f != 'fa-regular-400.woff2' or keep_regular):
                parts.append(b)
            continue
        if b.startswith('/*') and 'SELF-HOSTED' in b:
            continue  # the provenance note of the full copy; this file gets its own header
        parts.append(b)
    for b in parts:
        m = ICON_RULE.match(b)
        if m:
            cp = int(m[2].lstrip('\\').strip() or '0', 16) if m[2].startswith('\\') else ord(m[2])
            for f in set(FONTS.values()):
                codepoints.setdefault(f, set()).add(cp)
    header = ('/* Font Awesome Free 6.4.0, cut down to the icons this site uses: WRITTEN BY scripts/subset-icons.py from\n'
              ' * the full copy in scripts/fontawesome/ (see its header for provenance). Do not edit; run the script.\n'
              ' * Icons: ' + ', '.join(sorted(icons)) + '\n */\n')
    return header + ''.join(parts) + '\n', codepoints


def main():
    css, codepoints = build()
    if '--check' in sys.argv:
        if not CSS_OUT.exists() or CSS_OUT.read_text() != css:
            print('site/css/fontawesome.min.css does not match the icons the pages use: run python3 scripts/subset-icons.py '
                  'and commit the result', file=sys.stderr)
            return 1
        return 0
    from fontTools import subset
    kept = [font_face(b) for b in blocks(css) if b.startswith('@font-face')]
    for name in set(FONTS.values()):
        (FONTS_OUT / name).unlink(missing_ok=True)
    for name in kept:
        opts = subset.Options()
        opts.flavor, opts.layout_features, opts.name_IDs, opts.name_languages = 'woff2', [], ['*'], ['*']
        opts.notdef_outline, opts.recalc_timestamp = True, False  # the same input always gives the same bytes
        font = subset.load_font(str(SRC / 'fonts' / name), opts)
        cps = sorted(cp for cp in codepoints[name] if cp in font.getBestCmap())
        sub = subset.Subsetter(opts)
        sub.populate(unicodes=cps)
        sub.subset(font)
        subset.save_font(font, str(FONTS_OUT / name), opts)
        print(f'{name}: {len(cps)} icons, {(FONTS_OUT / name).stat().st_size} bytes')
    CSS_OUT.write_text(css)
    print(f'fontawesome.min.css: {len(css.encode())} bytes')
    return 0


if __name__ == '__main__':
    sys.exit(main())
