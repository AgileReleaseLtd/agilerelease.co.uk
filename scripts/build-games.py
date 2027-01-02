#!/usr/bin/env python3
"""Write site/games/: the games page and one page per game; site/press/: the press kit; and site/404.html, which shares their header and footer.

    python3 scripts/build-games.py             # commit the result
    python3 scripts/build-games.py --preview   # also shows hidden games; never commit that

Reads scripts/games/: games.json (groups and one-line texts), pages.txt (the text of each page), videos.json (YouTube),
press.json (live store texts, written by scripts/fetch-press.py), tasters.json (x-237: the games with a browser taster at
/c/<slug>/play/ get a "Play in your browser" button and a line under the QR code; scripts/build-tasters.py writes those pages).
videos.json is written by scripts/collect-videos.py, which also fetches the stills (img/v-<video id>.webp).
The header and footer come from site/index.html, so they always match the home page. A game marked "hidden" in pages.txt
is left out everywhere. Pictures: site/games/<id>/img/ has 1.webp, 2.webp ... (540x960), video.webp and og.jpg.
The QR codes need the segno package; without it the existing ones are kept. site/sitemap.xml is kept in step.
"""
import html, json, re, sys
from datetime import datetime
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
SITE, DATA = ROOT / 'site', ROOT / 'scripts/games'
BASE = 'https://agilerelease.co.uk'
DEV = 'https://play.google.com/store/apps/dev?id=4658730428149254369'
PREVIEW = '--preview' in sys.argv
ORG = {'@type': 'Organization', 'name': 'Agile Release Limited', 'url': BASE + '/'}
e = html.escape
try:
    import segno
except ImportError:
    segno = None

# ---- data -----------------------------------------------------------------------------------------------------------
conf = json.loads((DATA / 'games.json').read_text())
# A list per game, written by scripts/collect-videos.py. The pinned one is the large video at the top of the page.
shorts = json.loads((DATA / 'videos.json').read_text())
videos = {i: v[0] for i, v in shorts.items() if v[0].get('pinned')}
CHANNEL = 'https://www.youtube.com/@AgileReleaseGames'
# x-237: the browser tasters (scripts/build-tasters.py writes their pages): game page id -> /c/<slug>/play/ and the QR line's words.
tasters = json.loads((DATA / 'tasters.json').read_text())['tasters']
pages = {}
for line in (DATA / 'pages.txt').read_text().splitlines():
    if not line or line.startswith('#'): continue
    key, rest = line[0], line[2:].strip()
    if key == '=':
        f = [x.strip() for x in rest.split('|')]
        p = pages[f[0]] = {'id': f[0], 'accent': f[1], 'kicker': f[2], 'title': f[3], 'hidden': 'hidden' in f[4:],
                           'F': [], 'S': [], 'T': [], 'Q': []}
    elif key in 'FST': p[key].append(rest.replace('? ', '?: ', 1).split(': ', 1) if ': ' not in rest else rest.split(': ', 1))
    elif key == 'Q': q, a = rest.split('? ', 1); p['Q'].append([q + '?', a])
    elif key == 'M': p['M'] = rest.split()
    else: p[key] = rest
for grp in conf['groups']:
    for i, name, text in grp['games']: pages[i].update(name=name, line=text)
for i, p in list(pages.items()):
    if p['hidden'] and not PREVIEW:
        (SITE / 'games' / i / 'index.html').unlink(missing_ok=True)
        del pages[i]
    else:
        p['shots'] = len(list((SITE / 'games' / i / 'img').glob('[0-9].webp')))
        assert p['shots'] >= 3 and len(p['S']) == 3 and len(p['F']) == 4, i
total = len(pages)


def luminance(c):
    v = [int(c[k:k + 2], 16) / 255 for k in (1, 3, 5)]
    v = [x / 12.92 if x <= .03928 else ((x + .055) / 1.055) ** 2.4 for x in v]
    return .2126 * v[0] + .7152 * v[1] + .0722 * v[2]


for p in pages.values():
    assert 1.05 / (luminance(p['accent']) + .05) >= 4.8, f"{p['id']}: white text on {p['accent']} is hard to read"
(SITE / 'games/themes.css').write_text('/* Written by scripts/build-games.py: one colour per game. */\n' + ''.join(
    f".t-{i} {{ --accent: {p['accent']}; }}\n" for i, p in pages.items()))


# ---- shared parts ---------------------------------------------------------------------------------------------------
def chrome():
    """The home page's <nav> and <footer>, with links that also work from /games/."""
    s = (SITE / 'index.html').read_text()
    def absolute(m):
        href = m[1]
        if href.startswith(('http', 'mailto:', '/')): return m[0]
        return 'href="/%s"' % ('' if href == 'index.html' else href)
    return [re.sub(r'href="([^"]*)"', absolute, re.search(r'<%s\b.*?</%s>' % (t, t), s, re.S)[0]) for t in ('nav', 'footer')]


NAV, FOOTER = chrome()
NEW_TAB = '<span class="visually-hidden"> (opens in a new tab)</span>'


def play(pkg, medium):
    ref = f'utm_source%3Dwebsite%26utm_medium%3D{medium}%26utm_campaign%3D{pkg}'
    return f'https://play.google.com/store/apps/details?id=uk.co.agilerelease.{pkg}&referrer={ref}'


def page(path, title, desc, og, body, ld, theme='', script=False):
    url = f'{BASE}/{path}'
    js = '\n    <script src="/games/game.js" defer></script>' if script else ''
    ld = '\n'.join(f'    <script type="application/ld+json">{json.dumps(x, ensure_ascii=False)}</script>' for x in ld)
    f = SITE / path / 'index.html'
    f.parent.mkdir(parents=True, exist_ok=True)
    f.write_text(f'''<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <meta name="theme-color" content="#0369a1">
    <title>{e(title)}</title>
    <meta name="description" content="{e(desc)}">
    <link rel="canonical" href="{url}">
    <link rel="icon" type="image/svg+xml" href="/favicon.svg">
    <link rel="icon" href="/favicon.ico" sizes="32x32">
    <link rel="apple-touch-icon" href="/apple-touch-icon.png">
    <meta property="og:type" content="website">
    <meta property="og:site_name" content="Agile Release">
    <meta property="og:title" content="{e(title)}">
    <meta property="og:description" content="{e(desc)}">
    <meta property="og:url" content="{url}">
    <meta property="og:image" content="{BASE}{og}">
    <meta property="og:image:width" content="1200">
    <meta property="og:image:height" content="630">
    <meta name="twitter:card" content="summary_large_image">
    <link rel="stylesheet" href="/css/fonts.css">
    <link rel="stylesheet" href="/css/tailwind.css">
    <link rel="stylesheet" href="/css/site.css">
    <link rel="stylesheet" href="/css/fontawesome.min.css">
    <link rel="stylesheet" href="/games/games.css?v=20261227">
    <link rel="stylesheet" href="/games/themes.css">
{ld}
    <script src="/js/site.js" defer></script>
    <script src="/js/ga4-config.js" defer></script>
    <script src="/js/consent.js" defer></script>{js}
</head>
<body class="font-sans text-slate-600 antialiased relative">

{NAV}

<main class="g-main{' t-' + theme if theme else ''}">
{body}
</main>

{FOOTER}

</body>
</html>
''')


def card(i):
    p = pages[i]
    return f'''            <li class="t-{i}"><a class="g-card" href="/games/{i}/">
                <img src="/games/img/{i}.webp" width="72" height="72" alt="" loading="lazy" decoding="async">
                <span class="g-card-text"><span class="g-card-name">{e(p['name'])}</span><span class="g-card-line">{e(p['line'])}</span></span>
            </a></li>'''


# ---- the games page -------------------------------------------------------------------------------------------------
fi = 'hopverge' if 'hopverge' in pages else conf['featured']
fp = pages[fi]
groups = '\n'.join(f'''    <section class="g-wrap g-group">
        <h2>{e(g['title'])}</h2>
        <ul class="g-grid">
{chr(10).join(card(x[0]) for x in g['games'] if x[0] in pages)}
        </ul>
    </section>''' for g in conf['groups'])
page('games/', 'Our Android games | Agile Release',
     f'{total} free Android games from a small UK studio: logic puzzles, word games, sorting and merging, and a few quick action games.',
     '/games/img/og.jpg', f'''    <section class="g-wrap g-intro">
        <h1>Small games, made with care</h1>
        <p class="g-lead">We are a small UK studio. These are our {total} Android games: puzzles, brain teasers and a few that just feel good to play. All of them are free.</p>
    </section>
    <section class="g-wrap t-{fi}">
        <a class="g-feature" href="/games/{fi}/">
            <img src="/games/{fi}/img/og.jpg" width="1200" height="630" alt="" fetchpriority="high">
            <span class="g-feature-text">
                <span class="g-tag">{'New' if fi == 'hopverge' else 'Try this one'}</span>
                <span class="g-feature-name">{e(fp['name'])}</span>
                <span class="g-feature-line">{e(fp['I'])}</span>
                <span class="g-card-go">{'Watch and play' if fi in videos else 'See the game'}</span>
            </span>
        </a>
    </section>
{groups}
    <section class="g-wrap g-group"><p class="g-note"><a href="{DEV}" target="_blank" rel="noopener">See all our games on Google Play{NEW_TAB}</a></p></section>''',
     [{'@context': 'https://schema.org', '@type': 'CollectionPage', 'name': 'Our Android games', 'url': f'{BASE}/games/', 'publisher': ORG}])

def videos_section(i):
    if i not in shorts: return ''
    tiles = []
    for v in shorts[i]:
        still = f"games/{i}/img/v-{v['id']}.webp"
        assert (SITE / still).is_file(), f'{still} is missing: run scripts/collect-videos.py'
        tiles.append(f'''            <li><a class="g-tile" href="https://www.youtube.com/shorts/{v['id']}" data-youtube="{v['id']}" target="_blank" rel="noopener">
                <img src="/{still}" width="360" height="640" alt="Play video: {e(v['title'])}" loading="lazy" decoding="async">
                <span class="g-tile-play"><i class="fa-solid fa-play" aria-hidden="true"></i></span>
            </a><p>{e(v['title'])}</p></li>''')
    return f'''
    <section class="g-wrap g-section">
        <h2>Videos</h2>
        <ul class="g-videos">
{chr(10).join(tiles)}
        </ul>
        <p class="g-videos-more"><button type="button" class="g-button" data-more-videos hidden>More videos</button></p>
        <p class="g-note">Videos play from YouTube when you tap them. <a href="{CHANNEL}" target="_blank" rel="noopener">Our YouTube channel{NEW_TAB}</a></p>
    </section>'''


# ---- one page per game ----------------------------------------------------------------------------------------------
for i, p in pages.items():
    n, pic, v = e(p['name']), f'/games/{i}/img', videos.get(i)
    plain = p['H'].replace('|', ' ')
    def button(medium): return f'<a class="g-button" href="{e(play(i, medium))}" target="_blank" rel="noopener"><i class="fa-brands fa-google-play" aria-hidden="true"></i> Get it free on Google Play{NEW_TAB}</a>'
    taster = tasters.get(i)
    web = f'/c/{taster["slug"]}/play/' if taster else ''
    web_button = f' <a class="g-button g-secondary" href="{web}"><i class="fa-solid fa-play" aria-hidden="true"></i> Play in your browser</a>' if taster else ''
    web_line = f', or <a href="{web}">{e(taster["link"], quote=False)}</a>' if taster else ''
    if segno:
        segno.make(play(i, 'qr'), error='l').save(str(SITE / 'games' / i / 'img/qr.svg'), scale=4, border=2, dark='#0f172a', light='#ffffff')
    if v:
        media = f'''<a class="g-phone" href="https://www.youtube.com/shorts/{v['id']}" data-youtube="{v['id']}" target="_blank" rel="noopener">
                <img src="{pic}/video.webp" width="540" height="960" alt="Play the gameplay video of {n}" fetchpriority="high">
                <span class="g-play"><i class="fa-solid fa-play" aria-hidden="true"></i> Watch it played</span>
            </a>
            <p class="g-video-note">Plays from YouTube when you tap it</p>'''
    else:
        media = f'''<span class="g-phone"><img src="{pic}/{'video' if (SITE / 'games' / i / 'img/video.webp').exists() else 1}.webp" width="540" height="960" alt="{n} being played" fetchpriority="high"></span>'''
    first = 1 if v or (SITE / 'games' / i / 'img/video.webp').exists() else 2
    shots = '\n'.join(f'            <li><img src="{pic}/{k}.webp" width="540" height="960" alt="{n} screenshot {k - first + 1}" loading="lazy" decoding="async"></li>' for k in range(first, p['shots'] + 1))
    faq = [[f"Is {p['name']} free?", p.get('A', 'Yes. It is free to play and supported by ads. An optional purchase removes the banner ads.')],
           ['Can I play without internet?', 'Yes. It plays offline, so it works on a plane, on the train or anywhere else.']] + p['Q'] + [
           ['Do I need an account?', 'No. Install it and play. Signing in to Google Play Games is optional.'],
           ['Is there an iPhone version?', f"Not at the moment. {p['name']} is for Android."]]
    body = f'''    <section class="g-hero">
        <div class="g-wrap g-hero-grid">
            <div class="g-hero-text">
                <p class="g-title"><img src="/games/img/{i}.webp" width="72" height="72" alt=""><span><strong>{n}</strong><br>{e(p['kicker'])}</span></p>
                <h1>{'<br>'.join(e(x) for x in p['H'].split('|'))}</h1>
                <p class="g-lead">{e(p['I'])}</p>
                <p class="g-actions" id="install">{button('gamepage')}{web_button}</p>
                <ul class="g-facts"><li>Free to play</li><li>Works offline</li><li>No account needed</li></ul>
                <div class="g-qr"><img src="{pic}/qr.svg" width="116" height="116" alt="QR code for {n} on Google Play"><p><strong>On a computer?</strong><br>Scan this with your Android phone to install the game{web_line}.</p></div>
            </div>
            <div class="g-hero-media">
            {media}
            </div>
        </div>
    </section>
    <section class="g-section" aria-label="Screenshots">
        <ul class="g-shots" tabindex="0">
{shots}
        </ul>
    </section>
    <section class="g-wrap g-section">
        <h2>Why you will like it</h2>
        <ul class="g-why">
{chr(10).join(f'            <li><h3>{e(a)}</h3><p>{e(b)}</p></li>' for a, b in p['F'])}
        </ul>
    </section>
    <section class="g-wrap g-section">
        <h2>How to play</h2>
        <ol class="g-how">
{chr(10).join(f'            <li><h3>{e(a)}</h3><p>{e(b)}</p></li>' for a, b in p['S'])}
        </ol>
    </section>
    <section class="g-band">
        <div class="g-wrap">
            <h2>Your first level is a minute away</h2>
            <p class="g-actions">{button('gamepage_mid')}</p>
        </div>
    </section>
    <section class="g-wrap g-section g-two">
        <div>
            <h2>Tips from the makers</h2>
            <dl class="g-tips">
{chr(10).join(f'                <div><dt>{e(a)}</dt><dd>{e(b)}</dd></div>' for a, b in p['T'])}
            </dl>
        </div>
        <div class="g-faq">
            <h2>Questions</h2>
{chr(10).join(f'            <details><summary>{e(a)}</summary><p>{e(b)}</p></details>' for a, b in faq)}
        </div>
    </section>
    <section class="g-wrap g-section">
        <h2>You might also like</h2>
        <ul class="g-grid">
{chr(10).join(card(x) for x in p['M'])}
        </ul>
        <p class="g-note"><a href="/games/">See all {total} games</a> &nbsp; <a href="/android/privacy-policy.html">Privacy policy for our games</a></p>
    </section>{videos_section(i)}
    <div class="g-bar" data-install-bar hidden>
        <img src="/games/img/{i}.webp" width="44" height="44" alt=""><span><strong>{n}</strong><br>Free on Google Play</span>
        <a class="g-button" href="{e(play(i, 'gamepage_bar'))}" target="_blank" rel="noopener">Install{NEW_TAB}</a>
    </div>'''
    desc = f"{p['name']} is a free Android game. {p['I']}"
    url, og = f'{BASE}/games/{i}/', f'/games/{i}/img/og.jpg'
    ld = [{'@context': 'https://schema.org', '@type': 'VideoGame', 'name': p['title'], 'url': url, 'description': p['I'], 'image': BASE + og,
           'operatingSystem': 'Android', 'applicationCategory': 'GameApplication', 'gamePlatform': 'Android',
           'offers': {'@type': 'Offer', 'price': '0', 'priceCurrency': 'GBP'}, 'publisher': ORG}]
    if v:
        # videos.json keeps only the day; Google wants uploadDate as a date and time with a timezone, so start of that day, UTC.
        ld.append({'@context': 'https://schema.org', '@type': 'VideoObject', 'name': v['title'], 'description': f"Gameplay of {p['name']}: {plain}",
                   'thumbnailUrl': f'{BASE}{pic}/video.webp', 'uploadDate': f"{v['date']}T00:00:00+00:00", 'embedUrl': f"https://www.youtube-nocookie.com/embed/{v['id']}"})
    page(f'games/{i}/', f"{p['name']}: {plain} | Agile Release", desc, og, body, ld, theme=i, script=True)

# ---- short addresses -------------------------------------------------------------------------------------------------
# agilerelease.co.uk/<short> (games.json "short") sends the visitor to the game on Google Play: for videos, posts and QR codes,
# where the address has to be typed. Pages has no server redirects, so each is a tiny page with a meta refresh and a plain link.
short = conf['short']
# Names the site already uses (or may want): a short address must never take one over.
TAKEN = {p.name for p in SITE.iterdir() if p.is_file()} | {'android', 'c', 'css', 'js', 'img', 'games', 'press', 'try', 'play', 'xpromo'}
assert len(set(short.values())) == len(short), 'games.json: two games share a short address'
for i in pages:
    assert i in short, f'{i}: give it a "short" address in games.json'
    assert re.fullmatch('[a-z]{3,6}', short[i]) and short[i] not in TAKEN, f'{i}: bad short address {short[i]!r}'


def short_play(i):
    return f'https://play.google.com/store/apps/details?id=uk.co.agilerelease.{i}&referrer=utm_source%3Dshort%26utm_campaign%3D{short[i]}'


MARK = 'data-short-link'
for f in SITE.glob('*/index.html'):   # drop the addresses of games that are gone, hidden or renamed
    if MARK in f.read_text() and f.parent.name not in {short[i] for i in pages}:
        f.unlink()
        f.parent.rmdir()
for i, p in pages.items():
    f = SITE / short[i] / 'index.html'
    assert not f.parent.exists() or MARK in f.read_text(), f'{short[i]}: that folder is already something else'
    f.parent.mkdir(exist_ok=True)
    n, url = e(p['name']), e(short_play(i))
    f.write_text(f'''<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <meta http-equiv="refresh" content="0; url={url}">
    <title>{n} on Google Play | Agile Release</title>
    <meta name="robots" content="noindex">
    <link rel="canonical" href="{BASE}/{short[i]}/">
    <link rel="icon" type="image/svg+xml" href="/favicon.svg">
    <link rel="stylesheet" href="/css/short.css">
</head>
<body {MARK}>
<main>
    <img src="/games/img/{i}.webp" width="72" height="72" alt="">
    <h1>{n}</h1>
    <p>Free on Google Play</p>
    <p><a href="{url}">Open Google Play</a></p>
    <p><a class="quiet" href="/games/{i}/">About the game</a></p>
</main>
</body>
</html>
''')

# ---- the press kit --------------------------------------------------------------------------------------------------
# press.json comes from the live store listings (scripts/fetch-press.py). No level counts anywhere on these pages.
press = json.loads((DATA / 'press.json').read_text())
press = {i: press[i] for i in pages if i in press}
# "2048" and "the 15 puzzle" are names, not counts.
COUNTS = re.compile(r'(\b(?!2048\b|15 puzzle\b)\d{2,}(?:,\d{3})*|\d+(?:,\d{3})+\+?|hundreds of|thousands of|ten|twenty|fifty|a hundred)\s+([\w-]+\s+){0,3}?(levels?|puzzles?|jars|towers|crossings|boards|stages|trays|windows)\b', re.I)
MAIL = 'info@agilerelease.co.uk'


def released(i):
    return datetime.strptime(press[i]['released'], '%b %d, %Y')


def day(d):
    return f'{d.day} {d:%B %Y}'


def paragraphs(text):
    return '\n'.join('        <p>%s</p>' % '<br>'.join(e(x) for x in block.split('\n')) for block in re.split(r'\n\s*\n', text))


newest = sorted(press, key=released, reverse=True)
for i in press:
    p, k = pages[i], press[i]
    text = '\n'.join([p['line'], k['short'], k['full']] + [a + ': ' + b for a, b in p['F']])
    assert not COUNTS.search(text), f'{i}: the press kit gives a level count: {COUNTS.search(text)[0]!r}'
    n, pic, v = e(p['name']), f'/press/img/{i}', videos.get(i)
    files = [('icon.png', 'Icon, 512x512 PNG'), ('feature.jpg', 'Feature graphic, 1024x500 JPEG')] + [
        (f'screen{x}.jpg', f'Screenshot {x}') for x in range(1, k['shots'] + 1)]
    assert all((SITE / 'press/img' / i / f).is_file() for f, _ in files), f'{i}: a press picture is missing'
    store = play(i, 'press')
    video = f'\n            <dt>Video</dt><dd><a href="https://www.youtube.com/watch?v={v["id"]}" target="_blank" rel="noopener">{e(v["title"])}{NEW_TAB}</a> (YouTube id {v["id"]})</dd>' if v else ''
    shots = '\n'.join(f'            <li><a href="{pic}/screen{x}.jpg" download="{i}-screenshot-{x}.jpg"><img src="{pic}/screen{x}.jpg" alt="{n} screenshot {x}" loading="lazy" decoding="async"></a></li>' for x in range(1, k['shots'] + 1))
    links = '\n'.join(f'            <li><a href="{pic}/{f}" download="{i}-{f}">{BASE}{pic}/{f}</a> ({label})</li>' for f, label in files)
    page(f'press/{i}/', f"{p['name']} press kit | Agile Release", f"Press kit for {p['name']}, an Android game: description, key features, screenshots and contact.",
         f'/games/{i}/img/og.jpg', f"""    <section class="g-wrap g-intro">
        <p><a href="/press/">Press kit: all games</a></p>
        <p class="g-title"><img src="{pic}/icon.png" width="72" height="72" alt="{n} icon"><span><strong>{n}</strong><br>{e(p['kicker'])}</span></p>
        <h1>{n} press kit</h1>
        <p class="g-lead">{e(p['line'])}</p>
    </section>
    <section class="g-wrap g-section">
        <h2>Fact sheet</h2>
        <dl class="g-facts-sheet">
            <dt>Store name</dt><dd>{e(k['title'])}</dd>
            <dt>Developer</dt><dd>Agile Release Ltd</dd>
            <dt>Released</dt><dd>{day(released(i))}</dd>
            <dt>Platform</dt><dd>Android</dd>
            <dt>Price</dt><dd>Free, with ads and optional purchases</dd>
            <dt>Store page</dt><dd><a href="{e(store)}" target="_blank" rel="noopener">Get it on Google Play{NEW_TAB}</a></dd>
            <dt>Short link</dt><dd><a href="/{short[i]}/">agilerelease.co.uk/{short[i]}</a> (goes to Google Play)</dd>
            <dt>Web page</dt><dd><a href="/games/{i}/">{BASE}/games/{i}/</a></dd>{video}
            <dt>Contact</dt><dd><a href="mailto:{MAIL}">{MAIL}</a></dd>
        </dl>
    </section>
    <section class="g-wrap g-section g-press-text">
        <h2>Short description</h2>
        <p>{e(k['short'])}</p>
        <h2>Description</h2>
{paragraphs(k['full'])}
    </section>
    <section class="g-wrap g-section">
        <h2>Key features</h2>
        <ul class="g-why">
{chr(10).join(f'            <li><h3>{e(a)}</h3><p>{e(b)}</p></li>' for a, b in p['F'])}
        </ul>
    </section>
    <section class="g-wrap g-section">
        <h2>Pictures</h2>
        <p>You may use these pictures in articles and videos about the game. Select one to download it.</p>
        <p><a href="{pic}/feature.jpg" download="{i}-feature.jpg"><img class="g-press-feature" src="{pic}/feature.jpg" width="1024" height="500" alt="{n} feature graphic" loading="lazy" decoding="async"></a></p>
        <ul class="g-press-shots">
{shots}
        </ul>
        <h2>Download all: picture links</h2>
        <ul class="g-press-links">
{links}
        </ul>
    </section>""", [], theme=i)

rows = '\n'.join(f"""            <li class="t-{i}"><a class="g-card" href="/press/{i}/">
                <img src="/games/img/{i}.webp" width="72" height="72" alt="" loading="lazy" decoding="async">
                <span class="g-card-text"><span class="g-card-name">{e(pages[i]['name'])}</span><span class="g-card-line">{e(pages[i]['line'])} Released {day(released(i))}.</span></span>
            </a></li>""" for i in newest)
short_rows = '\n'.join(f'            <li>{e(pages[i]["name"])}: <a href="/{short[i]}/">agilerelease.co.uk/{short[i]}</a></li>'
                       for i in sorted(press, key=lambda i: pages[i]['name'].lower()))
page('press/', 'Press kit | Agile Release', 'Press kit for the Android games of Agile Release Ltd: descriptions, pictures, videos and contact.',
     '/games/img/og.jpg', f"""    <section class="g-wrap g-intro">
        <h1>Press kit</h1>
        <p class="g-lead">Agile Release Ltd is a small UK studio making free Android games. Each page below has the descriptions, key features, store link and downloadable pictures for one game.</p>
        <p>Reviewers, journalists and creators: write to <a href="mailto:{MAIL}">{MAIL}</a>.</p>
    </section>
    <section class="g-wrap g-group">
        <h2>Games, newest first</h2>
        <ul class="g-grid">
{rows}
        </ul>
    </section>
    <section class="g-wrap g-section">
        <h2>Short links to Google Play</h2>
        <p>Easy to type or say: each one opens the game on Google Play.</p>
        <ul class="g-press-links">
{short_rows}
        </ul>
    </section>""", [{'@context': 'https://schema.org', '@type': 'CollectionPage', 'name': 'Press kit', 'url': f'{BASE}/press/', 'publisher': ORG}])

# ---- the "page not found" page -------------------------------------------------------------------------------------
# GitHub Pages serves site/404.html for any address without a page, at that address, so every link in it is absolute
# (NAV and FOOTER already are). It carries noindex, which keeps it out of the sitemap.
(SITE / '404.html').write_text(f'''<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <meta name="theme-color" content="#0369a1">
    <title>Page not found | Agile Release</title>
    <meta name="robots" content="noindex">
    <link rel="icon" type="image/svg+xml" href="/favicon.svg">
    <link rel="icon" href="/favicon.ico" sizes="32x32">
    <link rel="apple-touch-icon" href="/apple-touch-icon.png">
    <link rel="stylesheet" href="/css/fonts.css">
    <link rel="stylesheet" href="/css/tailwind.css">
    <link rel="stylesheet" href="/css/site.css">
    <link rel="stylesheet" href="/css/fontawesome.min.css">
    <script src="/js/site.js" defer></script>
    <script src="/js/ga4-config.js" defer></script>
    <script src="/js/consent.js" defer></script>
</head>
<body class="font-sans text-slate-600 antialiased relative">

{NAV}

<main class="nf">
    <p class="nf-code">404</p>
    <h1>We can&apos;t find that page</h1>
    <p class="nf-lead">It may have moved, or the address may have a typo. Most people are looking for one of these:</p>
    <ul class="nf-links">
        <li><a href="/"><i aria-hidden="true" class="fa-solid fa-house"></i> Home page</a></li>
        <li><a href="/games/"><i aria-hidden="true" class="fa-solid fa-gamepad"></i> Our {total} Android games</a></li>
        <li><a href="/#websites"><i aria-hidden="true" class="fa-solid fa-globe"></i> Websites for businesses</a></li>
        <li><a href="mailto:info@agilerelease.co.uk"><i aria-hidden="true" class="fa-solid fa-envelope"></i> Email us</a></li>
    </ul>
</main>

{FOOTER}

</body>
</html>
''')

# ---- sitemap --------------------------------------------------------------------------------------------------------
f = SITE / 'sitemap.xml'
text = re.sub(r'  <url><loc>[^<]*/(games|press)/[^<]*</loc></url>\n', '', f.read_text())
f.write_text(text.replace('</urlset>', ''.join(f'  <url><loc>{BASE}/games/{x}</loc></url>\n' for x in [''] + [i + '/' for i in pages])
                                        + ''.join(f'  <url><loc>{BASE}/press/{x}</loc></url>\n' for x in [''] + [i + '/' for i in press]) + '</urlset>'))
print(f'wrote the press kit: {len(press)} games')
print(f'wrote the games page and {total} game pages, {sum(i in videos for i in pages)} with a video')
