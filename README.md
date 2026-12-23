# agilerelease.co.uk

The company website of **Agile Release Limited** (Company No. 13237670): a static site published with
[GitHub Pages](https://docs.github.com/en/pages) at **https://agilerelease.co.uk** (`www.agilerelease.co.uk` redirects to it).

## What is here

| Path | What it is |
| --- | --- |
| `site/` | The website, exactly as it is published, apart from what the build adds (below). Plain HTML, CSS and JavaScript; no build tools, no external fonts or scripts. |
| `site/c/roost/` | The landing page for a Roost friend-challenge link: it sends the visitor to the game on Google Play, with the challenge attached. Not indexed. |
| `site/.well-known/assetlinks.json` | Android App Links: lets the Roost app open `https://agilerelease.co.uk/c/roost` links itself. Lists the app's package and its signing certificate fingerprints. |
| `pages.conf` | The site's settings: its domain and its Google Analytics 4 measurement id. |
| `scripts/build-pages.sh` | Builds `_site/` from `site/` and checks the result. |
| `site/press/`, `scripts/fetch-press.py` | The press kit (linked from the footer). `python3 scripts/fetch-press.py` refreshes texts and pictures from the live store listings; `python3 scripts/build-games.py` then writes the pages. No level counts anywhere. |
| `scripts/collect-videos.py` | The "Videos" section of the game pages. After new YouTube Shorts are posted: `python3 scripts/collect-videos.py` (on the machine with `~/workspace/social-poster`; needs Pillow), then `python3 scripts/build-games.py`, then commit and push. It writes `scripts/games/videos.json` and the stills `site/games/<id>/img/v-*.webp`. |
| `site/<short>/` | One short address per live game (`agilerelease.co.uk/hop`) that sends the visitor to Google Play. Written by `python3 scripts/build-games.py` from `"short"` in `scripts/games/games.json`: give every new game one (3-6 lowercase letters); never change one that has been printed or shown in a video. |
| `scripts/subset-icons.py`, `scripts/fontawesome/` | The site serves Font Awesome cut down to the icons its pages use (a few KB instead of about 350 KB). `scripts/fontawesome/` holds the full copy, which is not published; the script writes the cut-down CSS and fonts into `site/css/`. |
| `.github/workflows/pages.yml` | Runs the build and publishes `_site/` to GitHub Pages. |
| `CNAME` | The custom domain, for reference. With the GitHub Actions publishing source the domain is set in Settings → Pages. |
| `site/websiteNN-*/` | Sample websites for made-up businesses. Each one lives in its own private repo of the same name; `scripts/sync-sample.sh` copies it in. |
| `LICENSE` | Copyright notice: all rights reserved, and the third-party parts with their own licences. |

**Copyright:** © 2026 Agile Release Limited. All rights reserved. This repository is public so that GitHub
can publish the website, not as an offer to reuse it; see `LICENSE`.

## Publishing

Every push to `main` publishes the site. The workflow can also be run by hand from the **Actions** tab
(*Publish to GitHub Pages* → *Run workflow*).

To change the site: edit the files in `site/`, check the result locally (below), commit, push to `main`, and
watch the run in the **Actions** tab. A failed build publishes nothing; the previous version stays online.

### What the build adds

`scripts/build-pages.sh` copies `site/` to `_site/`, then:

- writes `js/ga4-config.js` from `GA4_MEASUREMENT_ID` in `pages.conf`. Empty = no cookie banner and nothing
  loaded from Google. With an id, `js/consent.js` shows an opt-in banner and loads Google Analytics only after
  the visitor accepts. Anything that is not a `G-` id fails the build;
- removes HTML comments from the pages;
- adds a `Content-Security-Policy` and a referrer policy as `<meta>` tags at the top of every page. The policy
  allows only this site's own files, plus Google Analytics' hosts when an id is set. Pages therefore must not use
  inline `<script>` code, `<style>` blocks, `style=` attributes or `on…=` handlers, or load anything from
  another site; the build fails if they do;
- checks that `site/sitemap.xml` lists exactly the published pages (https://<site>/ plus the page path, `index.html`
  as its directory), that a page's canonical link names that same URL, and that `site/robots.txt` names the
  sitemap. **Add every new page to `site/sitemap.xml`**, or mark it `<meta name="robots" content="noindex">`; the
  build fails otherwise.
- checks that the home page has a card for every live game in `scripts/games/pages.txt` (one not marked `hidden`),
  and that the home and About pages give the right number of games;
- checks that `css/fontawesome.min.css` carries exactly the icons the pages use. **After using a new icon, run
  `python3 scripts/subset-icons.py`** (it needs `pip install fonttools brotli`) and commit what it writes.

### Check locally before pushing

```sh
bash scripts/build-pages.sh                 # builds _site/ and runs the checks
python3 -m http.server -d _site 8000        # then open http://localhost:8000/
```

`_site/` is not committed.

## One-time GitHub settings

- **Settings → Pages → Build and deployment → Source:** GitHub Actions.
- **Settings → Pages → Custom domain:** `agilerelease.co.uk`, then tick **Enforce HTTPS** once the certificate has been issued.
- The domain is verified for the organisation (organisation Settings → Pages), which stops anyone else's
  repository from claiming it.

## DNS

The domain's DNS points the apex at GitHub Pages (`A` and `AAAA` records) and `www` at the organisation's
`github.io` host (`CNAME`), as described in
[GitHub's custom-domain guide](https://docs.github.com/en/pages/configuring-a-custom-domain-for-your-github-pages-site/managing-a-custom-domain-for-your-github-pages-site).
Mail records (`MX`, `SPF`, `DKIM`, `DMARC`) are separate and unaffected by the website.
