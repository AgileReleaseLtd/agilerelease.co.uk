#!/usr/bin/env python3
"""Write the browser taster pages (x-209b, x-237): site/c/<slug>/play/index.html for every entry in scripts/games/tasters.json,
from the shared template scripts/games/taster-page.html. Commit the result.

    python3 scripts/build-tasters.py            # write every page
    python3 scripts/build-tasters.py --check    # exit 1 if a page is not what the template + json give (nothing written)

The page's other files are per game and are not written here: game.css (colours), game.js (end card words), og.jpg
(1200x630, scripts/games/make-taster-og.py), and app.js + scripts/ + assets/ (the game's TeaVM build, web/copy-to-site.sh).
scripts/build-games.py reads the same json for the 'Play in your browser' button on /games/<id>/. How to add a game:
~/workspace/port-kit/PORTING-RECIPE-WEB-TASTER.md and site/c/_kit/README.md.
"""
import html, json, re, sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
SITE, DATA = ROOT / 'site', ROOT / 'scripts/games'
CHECK = '--check' in sys.argv
FIELDS = ('slug', 'name', 'repo', 'branch', 'theme', 'title', 'description', 'og_title', 'og_description',
          'twitter_description', 'og_alt', 'kicker', 'loading', 'end_title', 'link')

REDIRECT_MARK = 'x-237 redirect, WRITTEN BY scripts/build-tasters.py'


def redirect_page(t, to):
    esc = lambda v: html.escape(v, quote=False).replace('"', '&quot;')
    return f'''<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="robots" content="noindex">
<meta http-equiv="refresh" content="0; url={to}">
<title>{esc(t['title'])}</title>
<link rel="icon" type="image/svg+xml" href="/favicon.svg">
</head>
<body>
<!-- {REDIRECT_MARK} (scripts/games/tasters.json): this address moved to {to} -->
<p><a href="{to}">{esc(t['name'])}: {esc(t['link'])}</a></p>
</body>
</html>
'''


template = (DATA / 'taster-page.html').read_text()
tasters = json.loads((DATA / 'tasters.json').read_text())['tasters']
bad = []
for gid, t in tasters.items():
    missing = [f for f in FIELDS if not t.get(f)]
    if missing: sys.exit(f'build-tasters: {gid} is missing {missing}')
    if not re.fullmatch(r'[a-z0-9-]{2,40}', t['slug']): sys.exit(f'build-tasters: {gid}: slug {t["slug"]!r} is not a-z0-9-')
    if re.search(r'\b\d+\s+(levels?|jars?|puzzles?|boards?|pictures?)\b', ' '.join(str(v) for v in t.values()), re.I):
        sys.exit(f'build-tasters: {gid}: a level or content count in the text (portfolio rule)')
    values = dict(t, id=gid, pkg=t.get('pkg', f'uk.co.agilerelease.{gid}'), campaign=t.get('campaign', gid))
    page = re.sub(r'\{\{(\w+)\}\}', lambda m: html.escape(str(values[m.group(1)]), quote=False).replace('"', '&quot;'), template)
    folder = SITE / 'c' / t['slug'] / 'play'
    out = folder / 'index.html'
    for need in ('game.css', 'game.js', 'og.jpg', 'app.js'):
        if not (folder / need).exists(): print(f'build-tasters: warning: {folder.relative_to(ROOT)}/{need} is missing', file=sys.stderr)
    if CHECK:
        if not out.exists() or out.read_text() != page: bad.append(str(out.relative_to(ROOT)))
    else:
        folder.mkdir(parents=True, exist_ok=True)
        out.write_text(page)
    # /c/<slug>/ (unless it is a page of its own) and any earlier address: a small noindex page that sends the visitor on.
    for rel in [f'c/{t["slug"]}'] + t.get('old', []):
        rpath = SITE / rel / 'index.html'
        if rpath.exists() and REDIRECT_MARK not in rpath.read_text(): continue   # e.g. Hopverge's landing /c/hopverge/
        rpage = redirect_page(t, f'/c/{t["slug"]}/play/')
        if CHECK:
            if not rpath.exists() or rpath.read_text() != rpage: bad.append(str(rpath.relative_to(ROOT)))
        else:
            rpath.parent.mkdir(parents=True, exist_ok=True)
            rpath.write_text(rpage)
if bad: sys.exit('build-tasters: not as the template + json give (run python3 scripts/build-tasters.py): ' + ', '.join(bad))
print(f'build-tasters: {"checked" if CHECK else "wrote"} {len(tasters)} taster pages')
