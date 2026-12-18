#!/usr/bin/env python3
"""Write site/games/ (the games page and one page per game) from scripts/games/games.json.

    python3 scripts/build-games.py             # writes site/games/*.html; commit the result
    python3 scripts/build-games.py --preview   # also shows the video block before a YouTube id exists (never commit)

The header and footer are taken from site/index.html, so they always match the home page.
A page with "live": false is left out everywhere until its game is on Google Play (--preview shows it).
A page with an empty "youtube" has no video block in the published version. site/sitemap.xml is kept in step.
"""
import html, json, re, sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
SITE = ROOT / 'site'
BASE = 'https://agilerelease.co.uk'
DEV = 'https://play.google.com/store/apps/dev?id=4658730428149254369'
PREVIEW = '--preview' in sys.argv
data = json.loads((ROOT / 'scripts/games/games.json').read_text())
e = html.escape


def chrome():
    """The home page's <nav> and <footer>, with links that also work from /games/."""
    s = (SITE / 'index.html').read_text()
    def absolute(m):
        href = m[1]
        if href.startswith(('http', 'mailto:', '/')): return m[0]
        return 'href="/%s"' % ('' if href == 'index.html' else href)
    out = []
    for tag in ('nav', 'footer'):
        block = re.search(r'<%s\b.*?</%s>' % (tag, tag), s, re.S)[0]
        out.append(re.sub(r'href="([^"]*)"', absolute, block))
    return out


NAV, FOOTER = chrome()


def play(pkg, medium, campaign):
    ref = f'utm_source%3Dwebsite%26utm_medium%3D{medium}%26utm_campaign%3D{campaign}'
    return f'https://play.google.com/store/apps/details?id=uk.co.agilerelease.{pkg}&amp;referrer={ref}'


def page(path, title, desc, og, body, ld, video=False):
    url = f'{BASE}/{path}'
    script = '\n    <script src="/games/video.js" defer></script>' if video else ''
    text = f'''<!DOCTYPE html>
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
    <script type="application/ld+json">{json.dumps(ld, ensure_ascii=False)}</script>
    <script src="/js/site.js" defer></script>
    <script src="/js/ga4-config.js" defer></script>
    <script src="/js/consent.js" defer></script>{script}
</head>
<body class="font-sans text-slate-600 antialiased relative">

{NAV}

<main class="g-main">
{body}
</main>

{FOOTER}

</body>
</html>
'''
    f = SITE / path / 'index.html'
    f.parent.mkdir(parents=True, exist_ok=True)
    f.write_text(text)
    print('wrote', f.relative_to(ROOT))


def card(pkg, name, line, href, label, external=True):
    rel = ' target="_blank" rel="noopener"' if external else ''
    hidden = '<span class="visually-hidden"> (opens in a new tab)</span>' if external else ''
    return f'''            <li><a class="g-card" href="{href}"{rel}>
                <img src="/games/img/{pkg}.webp" width="72" height="72" alt="" loading="lazy" decoding="async">
                <span class="g-card-text"><span class="g-card-name">{e(name)}</span><span class="g-card-line">{e(line)}</span><span class="g-card-go">{label}{hidden}</span></span>
            </a></li>'''


names = {g[0]: g for grp in data['groups'] for g in grp['games']}
for p in data['pages']:
    if not p['live']: (SITE / 'games' / p['id'] / 'index.html').unlink(missing_ok=True)
data['pages'] = [p for p in data['pages'] if p['live'] or PREVIEW]
pages = {p['id']: p for p in data['pages']}


def link(pkg, medium):
    """A game's own page when it has one, otherwise Google Play."""
    if pkg in pages:
        return card(pkg, pages[pkg]['name'], pages[pkg]['hub_line'], f'/games/{pkg}/', 'See the game', False)
    _, name, line = names[pkg]
    return card(pkg, name, line, play(pkg, medium, pkg), 'Google Play')


# ---- the games page -------------------------------------------------------------------------------------------------
new = data['pages'][-1] if data['pages'] else None  # the newest game page is the featured one
total = len(names) + len([p for p in pages if p not in names])
groups = '\n'.join(f'''    <section class="g-wrap g-group">
        <h2>{e(g['title'])}</h2>
        <ul class="g-grid">
{chr(10).join(link(x[0], 'games') for x in g['games'])}
        </ul>
    </section>''' for g in data['groups'])
feature = f'''
    <section class="g-wrap">
        <a class="g-feature" href="/games/{new['id']}/">
            <img src="/games/{new['id']}/img/og.jpg" width="1200" height="630" alt="{e(new['og_alt'])}" fetchpriority="high">
            <span class="g-feature-text">
                <span class="g-tag">New</span>
                <span class="g-feature-name">{e(new['name'])}</span>
                <span class="g-feature-line">{e(new['intro'])}</span>
                <span class="g-card-go">See the game</span>
            </span>
        </a>
    </section>''' if new else ''
body = f'''    <section class="g-wrap g-intro">
        <h1>Small games, made with care</h1>
        <p class="g-lead">We are a small UK studio. These are our {total} Android games: puzzles, brain teasers and a few that just feel good to play. All of them are free.</p>
        <p class="g-actions"><a class="g-button" href="{DEV}" target="_blank" rel="noopener">See them on Google Play<span class="visually-hidden"> (opens in a new tab)</span></a></p>
    </section>{feature}
{groups}'''
page('games/', 'Our Android games | Agile Release',
     f'{total} free Android games from a small UK studio: logic puzzles, word games, sorting and merging, and a few quick action games.',
     '/games/img/og.jpg', body,
     {'@context': 'https://schema.org', '@type': 'CollectionPage', 'name': 'Our Android games', 'url': f'{BASE}/games/',
      'publisher': {'@type': 'Organization', 'name': 'Agile Release Limited', 'url': BASE + '/'}})

# ---- one page per game ----------------------------------------------------------------------------------------------
for p in data['pages']:
    i = p['id']
    shots = '\n'.join(f'''            <li><figure><img src="/games/{i}/img/{f}.webp" width="720" height="960" alt="{e(c)}" loading="lazy" decoding="async"><figcaption>{e(c)}</figcaption></figure></li>''' for f, c in p['shots'][1:])  # the first one is the picture at the top
    video = ''
    if p['youtube'] or PREVIEW:
        y = e(p['youtube'])
        video = f'''
    <section class="g-wrap g-section" id="video">
        <h2>Watch it being played</h2>
        <a class="g-video" href="https://www.youtube.com/watch?v={y}" data-youtube="{y}" target="_blank" rel="noopener">
            <img src="/games/{i}/img/video.webp" width="1280" height="720" alt="Play the video: {e(p['video_title'])}" loading="lazy" decoding="async">
            <span class="g-play" aria-hidden="true"><i class="fa-solid fa-play"></i></span>
        </a>
        <p class="g-note">{e(p['video_title'])}. The video comes from YouTube and loads only when you press play.</p>
    </section>'''
    how = '\n'.join(f'            <li><h3>{e(a)}</h3><p>{e(b)}</p></li>' for a, b in p['how'])
    tips = '\n'.join(f'            <div><dt>{e(a)}</dt><dd>{e(b)}</dd></div>' for a, b in p['tips'])
    faq = '\n'.join(f'        <details><summary>{e(a)}</summary><p>{e(b)}</p></details>' for a, b in p['faq'])
    about = '\n'.join(f'        <p>{e(a)}</p>' for a in p['about'])
    facts = '\n'.join(f'                <li>{e(a)}</li>' for a in p['facts'])
    buy = play(i, 'gamepage', i)
    button = f'<a class="g-button" href="{buy}" target="_blank" rel="noopener">Get it on Google Play<span class="visually-hidden"> (opens in a new tab)</span></a>'
    body = f'''    <section class="g-wrap g-hero">
        <div class="g-hero-text">
            <p class="g-crumb"><a href="/games/">All games</a></p>
            <p class="g-title"><img src="/games/img/{i}.webp" width="64" height="64" alt=""><span><strong>{e(p['name'])}</strong><br>{e(p['kicker'])}</span></p>
            <h1>{'<br>'.join(e(x) for x in p['headline'])}</h1>
            <p class="g-lead">{e(p['intro'])}</p>
            <p class="g-actions">{button}</p>
            <ul class="g-facts">
{facts}
            </ul>
        </div>
        <img class="g-hero-shot" src="/games/{i}/img/{p['shots'][0][0]}.webp" width="720" height="960" alt="{e(p['shots'][0][1])}" fetchpriority="high">
    </section>{video}
    <section class="g-wrap g-section">
        <h2>How to play</h2>
        <ol class="g-how">
{how}
        </ol>
    </section>
    <section class="g-section" aria-label="Screenshots">
        <div class="g-wrap"><h2>From the game</h2></div>
        <ul class="g-shots" tabindex="0">
{shots}
        </ul>
    </section>
    <section class="g-wrap g-section g-prose">
        <h2>{e(p['about_title'])}</h2>
{about}
    </section>
    <section class="g-wrap g-section">
        <h2>Tips for three stars</h2>
        <dl class="g-tips">
{tips}
        </dl>
    </section>
    <section class="g-wrap g-section g-faq">
        <h2>Questions</h2>
{faq}
    </section>
    <section class="g-wrap g-section g-end">
        <h2>Ready to cross?</h2>
        <p class="g-actions">{button}</p>
        <p class="g-note"><a href="/android/privacy-policy.html">Privacy policy for our games</a></p>
    </section>
    <section class="g-wrap g-section">
        <h2>More of our games</h2>
        <ul class="g-grid">
{chr(10).join(link(x, 'gamepage') for x in p['more'])}
        </ul>
        <p class="g-note"><a href="/games/">See all {total} games</a></p>
    </section>'''
    page(f'games/{i}/', f"{p['store_title']} | Agile Release", p['description'], f'/games/{i}/img/og.jpg', body,
         {'@context': 'https://schema.org', '@type': 'VideoGame', 'name': p['store_title'], 'url': f'{BASE}/games/{i}/',
          'description': p['description'], 'image': f'{BASE}/games/{i}/img/og.jpg', 'operatingSystem': 'Android',
          'applicationCategory': 'GameApplication', 'gamePlatform': 'Android',
          'offers': {'@type': 'Offer', 'price': '0', 'priceCurrency': 'GBP'},
          'publisher': {'@type': 'Organization', 'name': 'Agile Release Limited', 'url': BASE + '/'}}, video=bool(video))

# ---- sitemap: the games pages, and only those that exist ------------------------------------------------------------
f = SITE / 'sitemap.xml'
text = re.sub(r'  <url><loc>[^<]*/games/[^<]*</loc></url>\n', '', f.read_text())
lines = ''.join(f'  <url><loc>{BASE}/games/{x}</loc></url>\n' for x in [''] + [p['id'] + '/' for p in data['pages']])
f.write_text(text.replace('</urlset>', lines + '</urlset>'))
