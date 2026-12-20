#!/usr/bin/env python3
"""Write site/games/: the games page and one page per game; and site/404.html, which shares their header and footer.

    python3 scripts/build-games.py             # commit the result
    python3 scripts/build-games.py --preview   # also shows hidden games; never commit that

Reads scripts/games/: games.json (groups and one-line texts), pages.txt (the text of each page), videos.json (YouTube).
The header and footer come from site/index.html, so they always match the home page. A game marked "hidden" in pages.txt
is left out everywhere. Pictures: site/games/<id>/img/ has 1.webp, 2.webp ... (540x960), video.webp and og.jpg.
The QR codes need the segno package; without it the existing ones are kept. site/sitemap.xml is kept in step.
"""
import html, json, re, sys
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
videos = json.loads((DATA / 'videos.json').read_text())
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
    <link rel="stylesheet" href="/games/games.css">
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

# ---- one page per game ----------------------------------------------------------------------------------------------
for i, p in pages.items():
    n, pic, v = e(p['name']), f'/games/{i}/img', videos.get(i)
    plain = p['H'].replace('|', ' ')
    def button(medium): return f'<a class="g-button" href="{e(play(i, medium))}" target="_blank" rel="noopener"><i class="fa-brands fa-google-play" aria-hidden="true"></i> Get it free on Google Play{NEW_TAB}</a>'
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
    faq = [[f"Is {p['name']} free?", 'Yes. It is free to play and supported by ads. An optional purchase removes the banner ads.'],
           ['Can I play without internet?', 'Yes. It plays offline, so it works on a plane, on the train or anywhere else.']] + p['Q'] + [
           ['Do I need an account?', 'No. Install it and play. Signing in to Google Play Games is optional.'],
           ['Is there an iPhone version?', f"Not at the moment. {p['name']} is for Android."]]
    body = f'''    <section class="g-hero">
        <div class="g-wrap g-hero-grid">
            <div class="g-hero-text">
                <p class="g-title"><img src="/games/img/{i}.webp" width="72" height="72" alt=""><span><strong>{n}</strong><br>{e(p['kicker'])}</span></p>
                <h1>{'<br>'.join(e(x) for x in p['H'].split('|'))}</h1>
                <p class="g-lead">{e(p['I'])}</p>
                <p class="g-actions" id="install">{button('gamepage')}</p>
                <ul class="g-facts"><li>Free to play</li><li>Works offline</li><li>No account needed</li></ul>
                <div class="g-qr"><img src="{pic}/qr.svg" width="116" height="116" alt="QR code for {n} on Google Play"><p><strong>On a computer?</strong><br>Scan this with your Android phone to install the game.</p></div>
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
    </section>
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
        ld.append({'@context': 'https://schema.org', '@type': 'VideoObject', 'name': v['title'], 'description': f"Gameplay of {p['name']}: {plain}",
                   'thumbnailUrl': f'{BASE}{pic}/video.webp', 'uploadDate': v['date'], 'embedUrl': f"https://www.youtube-nocookie.com/embed/{v['id']}"})
    page(f'games/{i}/', f"{p['name']}: {plain} | Agile Release", desc, og, body, ld, theme=i, script=True)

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
text = re.sub(r'  <url><loc>[^<]*/games/[^<]*</loc></url>\n', '', f.read_text())
f.write_text(text.replace('</urlset>', ''.join(f'  <url><loc>{BASE}/games/{x}</loc></url>\n' for x in [''] + [i + '/' for i in pages]) + '</urlset>'))
print(f'wrote the games page and {total} game pages, {sum(i in videos for i in pages)} with a video')
