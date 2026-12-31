# Challenge kit (`/c/_kit/`, x-209b; browser tasters for every game, x-237)

The shared shell of the browser taster pages: `/c/<slug>/play/` plays TODAY's Daily of the real game in the browser (or
the first levels for a game without a Daily), then shows an end card with the result, a plain text "Get <game> free on
Google Play" button, Play again and Share. Pages: `/c/hopverge/play/` (game40, 26 Dec), `/c/curve-soccer/play/` (game23)
and `/c/hourgrain/play/` (game30), 27 Dec. Records: game-ideas `todo/items/x-209b.md`, TODO x-237.
**How to add a game: `~/workspace/port-kit/PORTING-RECIPE-WEB-TASTER.md`** (game side, site side, checks).

## One source for the page (x-237)
- `scripts/games/tasters.json`: one entry per game page id: the address `slug`, the page's words, the og.jpg pill.
- `scripts/build-tasters.py` writes `site/c/<slug>/play/index.html` from `scripts/games/taster-page.html`, plus small
  noindex redirect pages for `/c/<slug>/` (unless it is a page of its own, like Hopverge's landing) and any `old`
  address (`/play/curve-soccer/` -> `/c/curve-soccer/play/`). `build-pages.sh` fails if a page differs (no hand edits).
- `scripts/build-games.py` reads the same json: the game page `/games/<id>/` gets the outline "Play in your browser"
  button next to Google Play and ", or <a>play today's ... in your browser</a>" under the QR code.
- `scripts/games/make-taster-og.py <id>` writes `og.jpg` (the game page's og.jpg + a "Play in your browser" pill).
- Per game, by hand: `game.css` (colours) and `game.js` (end card words for what the game reports to `done()`).

## Rules for every challenge page
- Shared by link, not listed: `<meta name="robots" content="noindex">` and not in `sitemap.xml` (build-pages.sh checks
  that every page out of the sitemap says noindex), no link from nav, home, game pages or the app. Link previews
  (LinkedIn, Facebook, X, WhatsApp) ignore noindex: every page carries Open Graph + Twitter card tags (og:title,
  og:description, og:url, og:image 1200x630 `og.jpg` in the page folder, twitter:card summary_large_image).
- No cookies, no storage (the game runs on in-memory preferences; since x-237 the web module also replaces gdx-teavm's
  `LocalDBStorage` so the backend's IndexedDB `db/assets` is never opened: Hopverge's build predates that), no Google Analytics (the page does NOT load
  `js/ga4-config.js` or `js/consent.js`), no ads, no script from another site. Plays are counted without cookies by `kit.js` at
  agilerelease.goatcounter.com (x-232: `<game>-open|start|again|finish|install`, one picture request each; `GOATCOUNTER_CODE` in
  `pages.conf`, empty = off). Installs are counted by Google Play's own install referrer in the Play links (`utm_medium=challenge_bar|challenge_end|challenge_game`, `utm_campaign=<game>`).
- `<body data-webgame="<game>">`: `scripts/build-pages.sh` gives the page the CSP additions a TeaVM build needs.
- Site CSP: no inline `<script>`, `<style>`, `style=""` or `on*=` (setting `el.style` from JS is fine).
- Play button: a plain TEXT button (`.ck-get`, owner 26 Dec), NOT Google's badge image (that needs Google's brand terms
  accepted on Partner Marketing Hub, which the owner did not do). No level counts or content counts in the page text
  (portfolio rule).

## The page (written by `scripts/build-tasters.py`; do not copy by hand)
| File | What it is |
|---|---|
| `index.html` | generated: og/twitter tags, canvas, loading card, end card, bottom strip (ids `ck-*` are what `kit.js` looks for) |
| `og.jpg` | the 1200x630 link preview (Hopverge's: the game page's og.jpg with a "Play in your browser" pill) |
| `game.css` | the game's colours: `--ck-ink --ck-soft --ck-bg --ck-box --ck-main --ck-main-dark --ck-line` on `:root` |
| `game.js` | `window.ChallengeGame = { endCard(result) -> {title, result, line, share} }`: the end card's words |
| `app.js`, `scripts/`, `assets/` | the TeaVM build of the game (from the game repo's `web/` module, `web/copy-to-site.sh`) |

## The game side (`web/` module in the game repo, branch `wip/x209b-web` for game40; never merged, never shipped)
Template: game40-hopverge `web/` (itself from game23's x-186 web test). Per game:
1. copy `web/`, rename the package, `include 'web'` in `settings.gradle`;
2. `WebChallenge`: create the game, deal today's Daily for `Kit.day()` (the visitor's local date, the date the app's
   Daily uses), put the play screen back when anything leaves it, and call `Kit.done(tenths, score)` from a one-line
   hook on the game's Daily win;
3. the usual TeaVM fixes (x-186 notes): `Pixmap.drawPixel` loops -> write the buffer, `Locale.forLanguageTag` ->
   build the Locale, classlib shims under `web/src/main/java/org/teavm/classlib/`;
4. `./gradlew :web:buildWeb` (inside the build-slot lock), `web/copy-to-site.sh <site>/site/c/<game>/play`.

## Kit API (`window.ChallengeKit`, what the game calls through `Kit.java`)
`box()` -> {w, h} · `day()` -> 'yyyy-mm-dd' · `ready()` · `done(result)` · `takeReplay()` -> boolean.
`result` is whatever the game's `Kit.done` sends and the page's `game.js` words: Hopverge `{tenths, acorns}`, Curve Soccer
`{goals, shots}`, Hourgrain `{tenths, drops, par}`.

## Checks before a page goes anywhere
- `bash scripts/build-pages.sh` passes; `python3 -m http.server -d _site 8000`; open `/c/<game>/play/` on a phone size.
- The Daily matches the app: the browser console prints `[challenge] daily <date> fp=<hex>/<lanes>`; the game repo's
  `./gradlew :web:dailyPrint -Pdays=<date>` prints the same line from the JVM (the app's code path).
- Test-only switches (nothing on the page sets them; a test script sets them before the page loads):
  `window.__ckTestDay = 'yyyy-mm-dd'` (another day's deal) and `window.__ckTestBot = true` (the game's capture bot
  plays the crossing, so a script can reach the end card).

## When a game cannot start

`kit.js` swaps the loading bar for "This browser couldn't start the game" with the Google Play button, Try again and a small
"Reason:" line. It shows when WebGL is off, `app.js` did not load, a script error came before `ready()` (after 6 s), or
nothing new arrived for 40 s. A late `ready()` takes it away again. Test: `game-ideas/port-kit/web-taster/fail-check.mjs`.
