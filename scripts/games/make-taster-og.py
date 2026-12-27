#!/usr/bin/env python3
"""x-237: the taster page's link preview, site/c/<slug>/play/og.jpg (1200x630): the game page's own og.jpg
(site/games/<id>/img/og.jpg) with a "Play in your browser" pill, placed by the entry's "og" block in tasters.json:

    "og": {"x": 92, "cy": 383, "fill": "#22163a", "text": "#ffd650", "rim": "#faf0dc", "shadow": "#962814",
           "cover": [x0, y0, x1, y1]}      # optional: first paint that box with the colour just left of it, row by row
                                           # (wipes a subtitle on a plain or vertically graded background)

    python3 scripts/games/make-taster-og.py soccer     # one game (its page id); no argument = every entry with "og"
Needs Pillow and the Ubuntu font (fonts-ubuntu). Open the result and look at it before committing.
"""
import json, sys
from pathlib import Path
from PIL import Image, ImageDraw, ImageFont

ROOT = Path(__file__).resolve().parents[2]
FONT = '/usr/share/fonts/truetype/ubuntu/Ubuntu-Italic[wdth,wght].ttf'
tasters = json.loads((ROOT / 'scripts/games/tasters.json').read_text())['tasters']
rgb = lambda h: tuple(int(h[i:i + 2], 16) for i in (1, 3, 5))
for gid in (sys.argv[1:] or [g for g, t in tasters.items() if 'og' in t]):
    t, o = tasters[gid], tasters[gid]['og']
    im = Image.open(ROOT / f'site/games/{gid}/img/og.jpg').convert('RGB')
    assert im.size == (1200, 630), im.size
    if 'cover' in o:
        x0, y0, x1, y1 = o['cover']
        px = im.load()
        for y in range(y0, y1):
            c = px[max(0, x0 - 4), y]
            for x in range(x0, x1): px[x, y] = c
    f = ImageFont.truetype(FONT, o.get('size', 40))
    try: f.set_variation_by_name('Bold Italic')
    except Exception: pass
    text = o.get('label', 'Play in your browser')
    d = ImageDraw.Draw(im)
    l, tp, r, b = d.textbbox((0, 0), text, font=f)
    padx, pady = 26, 22
    w, h = (r - l) + padx * 2, (b - tp) + pady * 2
    x, y = o['x'], o['cy'] - h // 2
    if o.get('shadow'): d.rounded_rectangle((x + 4, y + 6, x + w + 4, y + h + 6), radius=h // 2, fill=rgb(o['shadow']))
    d.rounded_rectangle((x, y, x + w, y + h), radius=h // 2, fill=rgb(o['fill']), outline=rgb(o['rim']) if o.get('rim') else None, width=4)
    d.text((x + padx - l, y + pady - tp), text, font=f, fill=rgb(o['text']))
    out = ROOT / f'site/c/{t["slug"]}/play/og.jpg'
    im.save(out, quality=88, optimize=True, progressive=True)
    print(f'{gid}: {out.relative_to(ROOT)} pill {x},{y} {w}x{h}')
