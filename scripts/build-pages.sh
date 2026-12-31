#!/usr/bin/env bash
# Build the GitHub Pages bundle: site/ -> _site/.
#
#   bash scripts/build-pages.sh          # writes _site/ and checks it; exit 0 = ready to publish
#
# The GitHub Actions workflow (.github/workflows/pages.yml) runs exactly this script, then publishes
# _site/ as the Pages artifact. Run it locally to see what will be published.
#
# What it does, in order:
#   1. copies site/ to _site/ (site/ itself is never modified);
#   2. writes js/ga4-config.js from GA4_MEASUREMENT_ID in pages.conf (the id is checked: G- plus
#      4-20 capitals/digits, anything else fails the build);
#   3. removes HTML comments from every page;
#   4. adds the Content-Security-Policy and referrer policy as <meta> tags right after
#      <meta charset>, before anything the page loads. The policy allows Google Analytics hosts only
#      when GA4_MEASUREMENT_ID is set. (frame-ancestors is not allowed in a <meta> CSP, so it is left out.)
#   5. checks the result, and fails if anything is not as expected -- including that site/sitemap.xml
#      lists exactly the published pages and site/robots.txt names it.
set -euo pipefail

ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
# shellcheck source=../pages.conf
source "${ROOT}/pages.conf"
: "${SITE_APEX:?pages.conf must set SITE_APEX}"
GA4_MEASUREMENT_ID="${GA4_MEASUREMENT_ID:-}"
GOATCOUNTER_CODE="${GOATCOUNTER_CODE:-}"

SRC="${ROOT}/site"
OUT="${ROOT}/_site"

die() { echo "build-pages: $*" >&2; exit 1; }

# Content-Security-Policy. CSP_STRICT applies when GA4_MEASUREMENT_ID is empty; CSP_GA4 when it is
# set. js/consent.js loads Google's tag (www.googletagmanager.com) only after the visitor accepts
# analytics cookies; gtag.js then sends hits to the collection hosts Google documents for GA4.
CSP_STRICT="default-src 'none'; script-src 'self'; style-src 'self'; font-src 'self'; img-src 'self'; connect-src 'none'; base-uri 'none'; form-action 'none'; object-src 'none'"
CSP_GA4="default-src 'none'; script-src 'self' https://www.googletagmanager.com; style-src 'self'; font-src 'self'; img-src 'self' https://*.google-analytics.com https://*.googletagmanager.com; connect-src https://*.google-analytics.com https://*.analytics.google.com https://*.googletagmanager.com; base-uri 'none'; form-action 'none'; object-src 'none'"
REFERRER="strict-origin-when-cross-origin"

command -v perl > /dev/null || die "perl is required"
[[ -f "${SRC}/index.html" ]] || die "site/index.html not found"
[[ ! -e "${SRC}/js/ga4-config.js" ]] || die "site/js/ga4-config.js must not be committed (this build writes it)"

# ── 1. copy ─────────────────────────────────────────────────────────────────────────────────────
rm -rf "$OUT"
cp -a "${SRC}/." "${OUT}/"

# ── 2. js/ga4-config.js ─────────────────────────────────────────────────────────────────────────
if [[ -n "$GA4_MEASUREMENT_ID" ]]; then
    printf '%s' "$GA4_MEASUREMENT_ID" | grep -Eqx 'G-[A-Z0-9]{4,20}' \
        || die "GA4_MEASUREMENT_ID '${GA4_MEASUREMENT_ID}' is not a GA4 measurement id (G- + 4-20 capitals/digits)"
    CSP="$CSP_GA4"
else
    CSP="$CSP_STRICT"
fi
printf 'window.siteGa4MeasurementId = "%s";\n' "$GA4_MEASUREMENT_ID" > "${OUT}/js/ga4-config.js"

# js/count-config.js: the GoatCounter site name for the browser games (x-232). Empty = nothing is counted or sent.
[[ ! -e "${SRC}/js/count-config.js" ]] || die "site/js/count-config.js must not be committed (this build writes it)"
if [[ -n "$GOATCOUNTER_CODE" ]]; then
    printf '%s' "$GOATCOUNTER_CODE" | grep -Eqx '[a-z0-9-]{2,50}' || die "GOATCOUNTER_CODE '${GOATCOUNTER_CODE}' is not a GoatCounter site name"
fi
printf 'window.siteGoatCounterCode = "%s";\n' "$GOATCOUNTER_CODE" > "${OUT}/js/count-config.js"

# ── 3 + 4. pages: strip comments, add the policy <meta> tags ────────────────────────────────────
mapfile -t PAGES < <(cd "$OUT" && find . -name '*.html' -type f | sed 's|^\./||' | sort)
[[ "${#PAGES[@]}" -ge 1 ]] || die "no pages found"
for p in "${PAGES[@]}"; do
    # A page with a click-to-play video (data-youtube, site/games/video.js) may also frame YouTube's no-cookie player.
    page_csp="$CSP"
    if grep -q 'data-youtube=' "${OUT}/${p}"; then page_csp="${CSP}; frame-src https://www.youtube-nocookie.com"; fi
    # A web build of one of our games (<body data-webgame=...>, site/c/<slug>/play/, x-186/x-237) needs, for that page only:
    # 'wasm-unsafe-eval' (the FreeType font engine and libGDX helpers are WebAssembly; this allows compiling Wasm,
    # not JavaScript eval), connect-src 'self' blob: (the game fetches its own assets; the sound player reads them back as blobs) and
    # audio from its own files.
    if grep -q '<body data-webgame=' "${OUT}/${p}"; then
        page_csp="$(printf '%s' "$page_csp" | sed -E "s/script-src 'self'/script-src 'self' 'wasm-unsafe-eval'/; s/connect-src 'none'/connect-src 'self' blob:/; s/connect-src https:/connect-src 'self' blob: https:/")"
        page_csp="${page_csp}; media-src 'self' data: blob:"
        # x-232: the play counter is one picture request to our own GoatCounter address, on the browser games only.
        if [[ -n "$GOATCOUNTER_CODE" ]]; then page_csp="${page_csp/img-src \'self\'/img-src \'self\' https://${GOATCOUNTER_CODE}.goatcounter.com}"; fi
    fi
    CSP="$page_csp" REFERRER="$REFERRER" perl -0777 -i -pe '
        # A comment on a line of its own goes with its line; any other comment just goes.
        s{^[ \t]*<!--.*?-->[ \t]*\n}{}gms;
        s{<!--.*?-->}{}gs;
        # The policy must come before anything the page loads, so it goes right after <meta charset>.
        my $tags = qq{\n    <meta http-equiv="Content-Security-Policy" content="$ENV{CSP}">}
                 . qq{\n    <meta name="referrer" content="$ENV{REFERRER}">};
        s{(<meta charset="UTF-8">)}{$1$tags} == 1 or die "no single <meta charset=\"UTF-8\"> in $ARGV\n";
    ' "${OUT}/${p}"
done

# ── 5. checks ───────────────────────────────────────────────────────────────────────────────────
fail=0
bad() { echo "  FAIL: $*" >&2; fail=1; }

[[ "$(cat "${OUT}/js/ga4-config.js")" == "window.siteGa4MeasurementId = \"${GA4_MEASUREMENT_ID}\";" ]] \
    || bad "js/ga4-config.js does not carry GA4_MEASUREMENT_ID"
[[ "$CSP" != *frame-ancestors* ]] || bad "the <meta> CSP names frame-ancestors (ignored in a <meta>)"
if [[ -n "$GA4_MEASUREMENT_ID" ]]; then [[ "$CSP" == *googletagmanager* ]] || bad "GA4 is on but the CSP allows no Google host"
else [[ "$CSP" != *google* ]] || bad "GA4 is off but the CSP names a Google host"; fi

for p in "${PAGES[@]}"; do
    f="${OUT}/${p}"
    ! grep -q -e '<!--' -e '-->' "$f" || bad "${p}: an HTML comment is still there"
    [[ "$(grep -c 'http-equiv="Content-Security-Policy"' "$f")" == 1 ]] || bad "${p}: not exactly one CSP <meta>"
    # The first two elements after <head> are <meta charset> and the CSP <meta>.
    head_start="$(tr -d '\n' < "$f" | grep -o -E '<head>[[:space:]]*<meta[^>]*>[[:space:]]*<meta[^>]*>' || true)"
    [[ "$head_start" == *'<meta charset="UTF-8">'*'http-equiv="Content-Security-Policy"'* ]] \
        || bad "${p}: the CSP <meta> is not directly after <meta charset> at the top of <head>"
    # What the strict policy relies on: no inline script (JSON-LD data blocks are not scripts), no
    # inline styles, no on*= handlers.
    inline_js="$(grep -o -E '<script[^>]*>' "$f" | grep -v -E 'src=' | grep -v -F 'application/ld+json' || true)"
    [[ -z "$inline_js" ]] || bad "${p}: inline <script>: ${inline_js}"
    ! grep -q -E '<style|[[:space:]]style="' "$f" || bad "${p}: <style> block or style= attribute"
    ! grep -q -E '<[^>]+[[:space:]]on[a-z]+[[:space:]]*=' "$f" || bad "${p}: on*= event handler"
    # Placeholders waiting for the owner (website prices, VAT line, Formspree form id) must never go live.
    ! grep -q -E '£TBC|VAT: TBC|formspree\.io/f/FORM_ID' "$f" || bad "${p}: a placeholder (£TBC, VAT: TBC or FORM_ID) is still there"
    # Removing comments must remove nothing else: the page minus its comments and minus the two added
    # <meta> lines is the source page minus its comments.
    diff -q <(perl -0777 -pe 's{^[ \t]*<!--.*?-->[ \t]*\n}{}gms; s{<!--.*?-->}{}gs' "${SRC}/${p}") \
            <(grep -v -E '^    <meta (http-equiv="Content-Security-Policy"|name="referrer") ' "$f") > /dev/null \
        || bad "${p}: differs from site/${p} by more than comments and the two policy <meta> tags"
done

# Every other file is published byte-for-byte.
while IFS= read -r -d '' f; do
    rel="${f#"${SRC}"/}"
    [[ "$rel" == *.html ]] && continue
    cmp -s "$f" "${OUT}/${rel}" || bad "${rel}: not copied byte-for-byte"
done < <(find "$SRC" -type f -print0)

# sitemap.xml lists exactly the published pages, so a new page cannot be forgotten and a deleted one
# cannot leave a dead URL behind. A page's URL is https://SITE_APEX/ plus its path (index.html is the
# directory URL); a page that carries a canonical <link> must name that same URL. The only way to keep
# a page out is to say so in the page: <meta name="robots" content="noindex">.
SITEMAP_URL="https://${SITE_APEX}/sitemap.xml"
if [[ ! -f "${OUT}/sitemap.xml" ]]; then
    bad "sitemap.xml is missing (site/sitemap.xml)"
else
    declare -A want=()
    for p in "${PAGES[@]}"; do
        case "$p" in
            index.html) url="https://${SITE_APEX}/" ;;
            */index.html) url="https://${SITE_APEX}/${p%index.html}" ;;
            *) url="https://${SITE_APEX}/${p}" ;;
        esac
        canon="$(grep -o -E '<link rel="canonical" href="[^"]*"' "${OUT}/${p}" | sed -E 's/.*href="([^"]*)"/\1/' || true)"
        [[ -z "$canon" || "$canon" == "$url" ]] || bad "${p}: canonical ${canon} is not its published URL ${url}"
        grep -q -E '<meta name="robots" content="[^"]*noindex' "${OUT}/${p}" && continue
        want["$url"]=1
    done
    mapfile -t LOCS < <(grep -o -E '<loc>[^<]*</loc>' "${OUT}/sitemap.xml" | sed -E 's|</?loc>||g')
    declare -A have=()
    for u in "${LOCS[@]}"; do
        [[ -z "${have[$u]:-}" ]] || bad "sitemap.xml lists ${u} twice"
        have["$u"]=1
        [[ -n "${want[$u]:-}" ]] || bad "sitemap.xml lists ${u}, which is not a published page"
    done
    for u in "${!want[@]}"; do [[ -n "${have[$u]:-}" ]] || bad "sitemap.xml does not list ${u}"; done
    [[ "${#want[@]}" -ge 1 && "${#LOCS[@]}" -ge 1 ]] || bad "sitemap.xml check read no pages"
fi
# Android App Links: .well-known/assetlinks.json must be published as valid JSON, and .nojekyll must be there too (a
# dot-folder is otherwise left out of a Jekyll build).
[[ -f "${OUT}/.nojekyll" ]] || bad ".nojekyll is missing (site/.nojekyll)"
if [[ -f "${OUT}/.well-known/assetlinks.json" ]]; then
    python3 -c 'import json, sys; d = json.load(open(sys.argv[1])); assert isinstance(d, list) and d' \
        "${OUT}/.well-known/assetlinks.json" 2> /dev/null || bad ".well-known/assetlinks.json is not a JSON list of statements"
else
    bad ".well-known/assetlinks.json is missing (site/.well-known/assetlinks.json)"
fi
[[ -f "${OUT}/robots.txt" ]] || bad "robots.txt is missing (site/robots.txt)"
grep -q -x -F "Sitemap: ${SITEMAP_URL}" "${OUT}/robots.txt" 2> /dev/null \
    || bad "robots.txt does not name Sitemap: ${SITEMAP_URL}"

# Every live game (a "= id | ..." line in scripts/games/pages.txt not marked hidden) has a card in the home page's games
# list, and the home and About pages give the right number ("32 casual ..."). Hopverge once went live without its card.
python3 - "$SRC" "${ROOT}/scripts/games/pages.txt" <<'PY' || bad "the home page games list or a games count is out of step with scripts/games/pages.txt"
import re, sys
site, pages = sys.argv[1], open(sys.argv[2]).read()
live = [f[0] for f in (l[2:].split(' | ') for l in pages.splitlines() if l.startswith('= ')) if 'hidden' not in f[4:]]
home, about = open(site + '/index.html').read(), open(site + '/about-us.html').read()
problems = [f'home page has no card for {i}' for i in live if f'href="games/{i}/"' not in home]
for name, text in (('index.html', home), ('about-us.html', about)):
    counts = re.findall(r'(\d+) casual', text)
    if counts != [str(len(live))]:
        problems.append(f'{name} says {counts} casual games, there are {len(live)}')
for p in problems: print('  ' + p, file=sys.stderr)
sys.exit(1 if problems else 0)
PY

# x-237: the browser taster pages and their redirects are exactly what scripts/games/taster-page.html + tasters.json give
# (written by scripts/build-tasters.py; a hand edit to one of them is lost at the next run, so it fails here instead).
python3 "${ROOT}/scripts/build-tasters.py" --check > /dev/null 2>&1 \
    || bad "a browser taster page is not what scripts/build-tasters.py writes: run python3 scripts/build-tasters.py"

# Font Awesome is cut down to the icons the pages use (scripts/subset-icons.py). A page that starts using
# another icon fails here until that script has been run again and its output committed.
python3 "${ROOT}/scripts/subset-icons.py" --check \
    || bad "css/fontawesome.min.css is not cut to the icons the pages use: run python3 scripts/subset-icons.py"

[[ "$fail" -eq 0 ]] || die "checks failed; _site/ must not be published"
echo "build-pages: _site/ ready for ${SITE_APEX} (${#PAGES[@]} pages; Google Analytics: ${GA4_MEASUREMENT_ID:-off})"
