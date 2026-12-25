# Challenge kit (`/c/_kit/`, x-209b)

The shared shell of the browser challenge pages: `/c/<game>/play/` plays TODAY's Daily of the real game in the browser,
then shows an end card with the time, Play again, Share and the official "Get it on Google Play" badge.
First page: `/c/hopverge/play/` (Hopverge, game40). Record: game-ideas `todo/items/x-209b.md`.

## Rules for every challenge page
- UNLISTED until the owner says otherwise: `<meta name="robots" content="noindex">`, not in `sitemap.xml`, no link from
  nav, home, game pages or the app.
- No cookies, no storage (the game runs on in-memory preferences), no analytics (the page does NOT load
  `js/ga4-config.js` or `js/consent.js`), no ads, nothing from another site. The only counting is Google Play's own
  install referrer in the Play links (`utm_medium=challenge_bar|challenge_end|challenge_game`, `utm_campaign=<game>`).
- `<body data-webgame="<game>">`: `scripts/build-pages.sh` gives the page the CSP additions a TeaVM build needs.
- Site CSP: no inline `<script>`, `<style>`, `style=""` or `on*=` (setting `el.style` from JS is fine).
- Play badge: `google-play-badge-en.png` is Google's current English badge, unmodified (646x250, its own clear space
  built in). Keep it at least 28 px high (the strip uses 48, the card 64), never recolour or crop it, keep the line
  "Google Play and the Google Play logo are trademarks of Google LLC." on the end card, and use the localized badge
  if a page is ever translated. No level counts or content counts in the page text (portfolio rule).

## The page (copy `/c/hopverge/play/`)
| File | What it is |
|---|---|
| `index.html` | the markup: canvas, loading card, end card, bottom strip (ids `ck-*` are what `kit.js` looks for) |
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
`box()` -> {w, h} · `day()` -> 'yyyy-mm-dd' · `ready()` · `done({tenths, acorns})` · `takeReplay()` -> boolean.

## Checks before a page goes anywhere
- `bash scripts/build-pages.sh` passes; `python3 -m http.server -d _site 8000`; open `/c/<game>/play/` on a phone size.
- The Daily matches the app: the browser console prints `[challenge] daily <date> fp=<hex>/<lanes>`; the game repo's
  `./gradlew :web:dailyPrint -Pdays=<date>` prints the same line from the JVM (the app's code path).
- Test-only switches (nothing on the page sets them; a test script sets them before the page loads):
  `window.__ckTestDay = 'yyyy-mm-dd'` (another day's deal) and `window.__ckTestBot = true` (the game's capture bot
  plays the crossing, so a script can reach the end card).
