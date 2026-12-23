#!/usr/bin/env python3
"""Rewrite scripts/games/videos.json from the posted YouTube Shorts, and fetch their still pictures.

    python3 scripts/collect-videos.py             # then: python3 scripts/build-games.py, commit, push
    python3 scripts/collect-videos.py --dry-run   # only report what would be listed

Run it on the machine that has the poster (~/workspace/social-poster, or $SOCIAL_POSTER), whenever new Shorts have been
posted. It reads the poster's state.json (youtube "done" posts), asks YouTube whether each video is still public (oEmbed
and the watch page; private, deleted and unlisted ones are left out), and leaves out Teeterwise (not on Google Play),
"coming soon" clips and titles that give a number of levels. videos.json holds a list per game: the entry marked
"pinned": true first (it is also the large video at the top of the game page; move that mark by hand), then newest first.
Stills go to site/games/<id>/img/v-<video id>.webp (360x640); ones no longer listed are deleted. Needs Pillow.
"""
import io, json, os, re, sys, time, urllib.error, urllib.request
from pathlib import Path

from PIL import Image

ROOT = Path(__file__).resolve().parent.parent
DATA = ROOT / 'scripts/games'
POSTER = Path(os.environ.get('SOCIAL_POSTER', Path.home() / 'workspace/social-poster'))
DRY = '--dry-run' in sys.argv
TOTAL = re.compile(r'\d[\d,]*\+?\s+([\w-]+\s+){0,2}?(levels|puzzles|stages|boards)\b|(hundreds|thousands) of (levels|puzzles)', re.I)


def get(url, gone=(401, 403, 404)):
    """The body, or None when YouTube says the thing is not there. Anything else stops the run, so that a network
    problem never empties the list."""
    req = urllib.request.Request(url, headers={'User-Agent': 'Mozilla/5.0', 'Accept-Language': 'en-GB,en'})
    for attempt in (1, 2, 3):
        try:
            with urllib.request.urlopen(req, timeout=30) as r:
                return r.read()
        except urllib.error.HTTPError as err:
            if err.code in gone: return None
            if attempt == 3: raise
        except OSError:
            if attempt == 3: raise
        time.sleep(5 * attempt)


def still(vid):
    """The vertical frame YouTube keeps for a Short; else the middle of the wide thumbnail."""
    for name in ('oar2', 'maxresdefault', 'hqdefault'):
        data = get(f'https://i.ytimg.com/vi/{vid}/{name}.jpg')
        if data:
            im = Image.open(io.BytesIO(data)).convert('RGB')
            w, h = im.size
            cw, ch = min(w, round(h * 9 / 16)), min(h, round(w * 16 / 9))
            x, y = (w - cw) // 2, (h - ch) // 2
            return im.crop((x, y, x + cw, y + ch)).resize((360, 640), Image.LANCZOS)
    sys.exit(f'no thumbnail for {vid}')


names = {i: n for g in json.loads((DATA / 'games.json').read_text())['groups'] for i, n, _ in g['games']}
by_name = {n.lower(): i for i, n in names.items()}
old = json.loads((DATA / 'videos.json').read_text())
old = {i: v if isinstance(v, list) else [dict(v, pinned=True)] for i, v in old.items()}

# The calendar's game column, for a title that does not start with the game's name.
calendar = {}
for line in (POSTER / 'posting-calendar.md').read_text().splitlines():
    c = [x.strip() for x in line.strip().strip('|').split('|')]
    m = len(c) >= 6 and re.fullmatch(r'(\d{4}-\d\d-\d\d)(?: (\d\d:\d\d))?', c[2])
    if m:
        platform = c[6].split(',')[0].strip() if len(c) > 6 else 'instagram'
        calendar[f'{m[1]}T{m[2]}-{platform[:2]}' if m[2] else m[1]] = c[4]

# video id -> what we know before asking YouTube
found = {v['id']: dict(v, game=i) for i, vs in old.items() for v in vs}
for key, slot in json.loads((POSTER / 'state.json').read_text()).items():
    rec = slot.get('youtube') or {}
    if rec.get('status') == 'done' and rec.get('post_id'):
        found.setdefault(rec['post_id'], {'id': rec['post_id'], 'date': key[:10], 'game': by_name.get(calendar.get(key, '').lower())})

out, skipped = {}, []
for vid, v in found.items():
    data = get(f'https://www.youtube.com/oembed?url=https://www.youtube.com/shorts/{vid}&format=json')
    if not data:
        skipped.append((vid, 'private or deleted'))
        continue
    title = re.sub(r'\s*#\w+', '', json.loads(data)['title']).strip()
    watch = (get(f'https://www.youtube.com/watch?v={vid}') or b'').decode('utf-8', 'replace')
    game = by_name.get(title.split(':')[0].strip().lower()) or v.get('game')
    why = ('unlisted or private' if '"isUnlisted":true' in watch or '"isPrivate":true' in watch else
           'Teeterwise' if 'teeterwise' in title.lower() else
           'coming soon' if 'coming soon' in title.lower() else
           'states a level total' if TOTAL.search(title) else
           'no matching game' if not game else None)
    if why:
        skipped.append((vid, f'{why}: {title}'))
        continue
    published = re.search(r'"publishDate":"(\d{4}-\d\d-\d\d)', watch)
    entry = {'id': vid, 'title': title, 'date': published[1] if published else v['date']}
    if v.get('pinned'): entry['pinned'] = True
    out.setdefault(game, []).append(entry)

for i in out:
    out[i].sort(key=lambda v: (v.get('pinned', False), v['date'], v['id']), reverse=True)
out = {i: out[i] for i in names if i in out}
for vid, why in skipped: print(f'skipped {vid}: {why}')
print(f'{sum(map(len, out.values()))} videos for {len(out)} games: ' + ', '.join(f'{i} {len(v)}' for i, v in out.items()))
if DRY: sys.exit()

for i in names:
    img = ROOT / 'site/games' / i / 'img'
    if not img.is_dir(): continue
    keep = {f"v-{v['id']}.webp" for v in out.get(i, [])}
    for f in img.glob('v-*.webp'):
        if f.name not in keep: f.unlink()
    for v in out.get(i, []):
        f = img / f"v-{v['id']}.webp"
        if not f.exists(): still(v['id']).save(f, 'WEBP', quality=72, method=6)
(DATA / 'videos.json').write_text(json.dumps(out, indent=1, ensure_ascii=False) + '\n')
