# Link-play engine (`/try/_engine/`)

Shared pieces for the unlisted idea try-out pages (`/try/<idea>/`). First user: `/try/teeterwise/`.
Record of all idea pages: game-ideas `todo/items/x-175-try-pages.md`.

## Rules for every try page
- UNLISTED: `<meta name="robots" content="noindex">`, no link from nav / home / games list, not in `sitemap.xml`
  (`scripts/build-pages.sh` checks the sitemap and skips noindex pages).
- The site CSP applies (added at build): no inline `<script>`, no `<style>`, no `style=""`, no `on*=` attributes,
  no `data:` images, no fetch/XHR to our own files (`connect-src` is Google Analytics only). Put level data in a
  `.js` file (`window.X = ...`). Setting `el.style.*` from JS is fine.
- No sign-in, no storage, no personal data, no level counts in text, our own art (code-drawn), no real brands.
- Footer from `TryEngine.shell()` links Privacy + Cookie Policy; `js/consent.js` adds "Cookie settings" there.

## Page skeleton
```html
<head>
<meta charset="UTF-8">   <!-- must be the first tag in <head>: the build puts the CSP right after it -->
<meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
<meta name="robots" content="noindex">
<title>Idea name</title>
<link rel="stylesheet" href="../_engine/engine.css"><link rel="stylesheet" href="idea.css">
<script src="../_engine/engine.js" defer></script><script src="data.js" defer></script><script src="idea.js" defer></script>
<script src="../../js/ga4-config.js" defer></script><script src="../../js/consent.js" defer></script>  <!-- LAST: consent.js adds "Cookie settings" to the footer the page has built -->
</head><body><div id="app" class="te-app"></div></body>
```

## API (`window.TryEngine`)
| Call | What it does |
|---|---|
| `init({idea, title, check})` | Reads `?c=` from the URL, decodes it, keeps it only if `check(payload)` is true. Returns `{challenge}`. |
| `opened(challenge, params)` | Sends `try_open_shared` once, if there is a challenge. Call it on the Start tap (after the cookie banner had its chance). |
| `ga(name, params)` | GA4 event with `idea` added. Sends ONLY if the visitor accepted analytics (`window.gtag` exists); otherwise drops it. Nothing is queued. |
| `link.encode(obj)` / `link.decode(str)` / `link.url(obj)` | Payload ⇄ base64url JSON ⇄ this page's URL with `?c=`. Keep payloads tiny (score + marks), never names. |
| `share({text, url})` | Web Share API; else copy to clipboard (toast); else a sheet with the link selected. Sends `try_send {method}`. |
| `shell(appEl)` | Adds `<main class="te-main">` + footer to `#app`, returns the main. |
| `end(main, {score, max, marks, friend, headline, note, payload, shareText, onAgain, vote})` | Finish screen: score, ✓/✕ row, friend's row + who won, Send to a friend (link carries `payload`), Play again, "Would you play this as a game?" (`try_vote`). |
| `h(tag, attrs, ...kids)` | DOM helper (`text`, `class`, `onclick` …). |

## Events (GA4, all carry `idea`)
`try_start {via_link}` · `try_round {round, correct, answer}` · `try_finish {score, via_link}` ·
`try_send {method: share|copy|shown}` · `try_open_shared {friend_score}` · `try_vote {answer: yes|maybe|no}`.
The page sends `try_start` / `try_round` / `try_finish`; the engine sends the rest.
Only visitors who press **Accept** on the cookie banner are counted, so GA shows a share of real visitors.
For the go/stop reads, compare ratios (finish / start, send / finish), not raw totals.

## Theming
Set on `:root` in the page CSS: `--te-ink`, `--te-soft`, `--te-bg`, `--te-card`, `--te-main`, `--te-ok`, `--te-no`, `--te-line`.
