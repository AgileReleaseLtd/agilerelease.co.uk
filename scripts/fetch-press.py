#!/usr/bin/env python3
"""Refresh the press kit data from the LIVE Google Play listings.

    python3 scripts/fetch-press.py [game ...]   # only these games; none = all. Then: python3 scripts/build-games.py, look at the pictures, commit

Writes scripts/games/press.json (title, release date, short and long description) and site/press/img/<id>/
(icon.png, feature.jpg, screen1.jpg ...), for every game shown in scripts/games/pages.txt that has a live store page.
The press kit never gives level counts: EDITS below rewrites those lines, and build-games.py fails on any it missed.
"""
import html, json, re, sys, time, urllib.request
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
SHOTS = 6
# Live screenshots (numbered from 1) with a high level number (above 30), which hints at the size of the game.
SKIP = {'gripspire': {2, 5}, 'swingbough': {1, 2, 4, 5}, 'fizzlift': {5}, 'carvelet': {2, 4, 5}, 'pulsepond': {1, 2, 5}}

# game -> [(regular expression, replacement)], applied to the short and long description. '*' is every game.
# A replacement of None drops the whole line.
EDITS = {
    '*': [(r' (on|with) Google Play Games', ''), (r'Google Play Games (?=leaderboard)', ''), (r'Google Play (?=leaderboard|awards)', '')],
    'capsuletwist': [(r'Hundreds of hand-tuned rotate puzzle levels, with more to come', 'Hand-tuned rotate puzzle levels, with more to come')],
    'coinsort': [(r' over the first 25 levels', '')],
    'discwell': [(r'^- 300 levels in eight stages.*', '- Levels in stages, then Endless play')],
    'hopverge': [(r'^300 CROSSINGS IN 10 WORLDS', 'CROSSINGS ACROSS MANY WORLDS'), (r'^- Endless:.*', None)],
    'hourgrain': [(r', 300 jars\b', ''), (r'300 jars, offline\.', 'Plays offline.'), (r' with 300 jars', ''),
                  (r'^- 300 jars on 15 shelves, up to 3 stars each, and a shelf bonus for every full shelf', '- Shelves of jars, up to 3 stars each, and a shelf bonus for every full shelf')],
    'nudgewood': [(r'1,000 calm wooden logic puzzles to solve\.', 'Calm wooden logic puzzles.'),
                  (r'^- 1,000 levels in ten workshops.*', '- Levels in workshops, from a gentle start to deep puzzles, then endless trays')],
    'pixtopple': [(r'^- 200 domino puzzle levels in 10 albums, then endless levels', '- Domino puzzle levels in albums, then endless levels')],
    'rollgloss': [(r'300 maze levels', 'maze levels'), (r'^- 300 levels in 10 worlds', '- Levels in themed worlds')],
    'rosewindow': [(r'Ten chapels of twenty windows each, then endless windows', 'Chapel after chapel of windows, then endless windows')],
    'cleanbreak': [(r'Ten tables of twenty hand-made levels, then endless tables', 'Table after table of hand-made levels, then endless tables')],
    'pipeconnect': [(r'a free flow-style line game', 'a line drawing game'), (r'a pipe puzzle, flow puzzle or dot link puzzle', 'a pipe puzzle or dot link puzzle')],
    'sneakwit': [(r'^- 20 trick puzzles, each', '- Trick puzzles, each')],
    'taparrows': [(r'Hard levels from level 25, every few levels|Hard levels from level 25, one every 5 to 10 levels', 'Hard levels as you climb')],
    'towerlush': [(r'300 towers, plays offline\.', 'Plays offline.'), (r' with 300 garden towers', ' set in garden towers'),
                  (r'^- 300 towers in 10 garden districts', '- Towers in garden districts')],
    'tracewell': [(r'^- 200 levels in 10 themes, from (.*), then Endless levels', r'- Themed levels, from \1, then Endless levels')],
    'winduptoyshop': [(r'Hundreds of hand-checked gear puzzles, then endless boards', 'Hand-checked gear puzzles, then endless boards')],
}


def get(url):
    req = urllib.request.Request(url, headers={'User-Agent': 'Mozilla/5.0'})
    with urllib.request.urlopen(req, timeout=60) as r:
        return r.read()


def plain(x):
    return html.unescape(re.sub(r'<br\s*/?>', '\n', x)).replace('<b>', '').replace('</b>', '').strip()


def clean(game, text):
    out = []
    for line in text.split('\n'):
        for pattern, new in EDITS['*'] + EDITS.get(game, []):
            if new is None:
                if re.search(pattern, line): line = None; break
            else:
                line = re.sub(pattern, new, line)
        if line is not None: out.append(line)
    return '\n'.join(out)


only = set(sys.argv[1:])  # game ids to refresh; none = all
live = [f[0] for f in (l[2:].split(' | ') for l in (ROOT / 'scripts/games/pages.txt').read_text().splitlines()
                       if l.startswith('= ')) if 'hidden' not in f[4:]]
PRESS = ROOT / 'scripts/games/press.json'
old_data = json.loads(PRESS.read_text()) if only else {}
assert only <= set(live), only - set(live)
data = {}
for game in live:
    if only and game not in only:
        if game in old_data: data[game] = old_data[game]
        continue
    page = get(f'https://play.google.com/store/apps/details?id=uk.co.agilerelease.{game}&hl=en_US&gl=GB').decode()
    d = json.loads(re.search(r"AF_initDataCallback\(\{key: 'ds:5'.*?data:(.*?), sideChannel: \{\}\}\);</script>", page, re.S)[1])[1][2]
    img = ROOT / 'site/press/img' / game
    img.mkdir(parents=True, exist_ok=True)
    for old in img.iterdir(): old.unlink()
    (img / 'icon.png').write_bytes(get(d[95][0][3][2] + '=s512-rp'))
    (img / 'feature.jpg').write_bytes(get(d[96][0][3][2] + '=w1024-h500-rj'))
    shots = [s[3][2] for k, s in enumerate(d[78][0][:SHOTS], 1) if k not in SKIP.get(game, ())]
    for k, u in enumerate(shots, 1):
        (img / f'screen{k}.jpg').write_bytes(get(u + '=w1080-rj-l80'))
    data[game] = {'title': d[0][0], 'released': d[10][0], 'short': clean(game, plain(d[73][0][1])),
                  'full': clean(game, plain(d[72][0][1])), 'shots': len(shots)}
    print(game, len(shots), flush=True)
    time.sleep(0.5)
PRESS.write_text(json.dumps(data, indent=1, ensure_ascii=False) + '\n')
