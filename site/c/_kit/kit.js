/* x-209b challenge kit (window.ChallengeKit): the shared page side of every /c/<game>/play/ challenge page. See README.md.
 *
 * The game (a TeaVM build of the real libGDX game, app.js) calls:
 *   box()          -> {w, h}  the portrait box in CSS pixels, asked every frame
 *   day()          -> 'yyyy-mm-dd'  today on the visitor's own clock (the app's Daily uses the phone's local date)
 *   ready()        the first frames are on screen: the loading card goes
 *   done(result)   today's challenge is finished: the end card opens (the page's game.js words it)
 *   takeReplay()   true once after "Play again" was pressed
 * The page's game.js sets window.ChallengeGame = { endCard(result) -> {title, result, line, share} }.
 *
 * NOTHING is stored on the visitor's device: no cookies, no localStorage; no ads. Plays are counted with GoatCounter
 * (x-232, count() below); installs with Google Play's own install referrer on the Play links (utm_* in the link).
 */
(function () {
    'use strict';

    // x-232: cookie-free counting. One small picture request per event, no script from another site. The names are
    // <game>-open     the page opened (with the place it was opened from: ?ref=<place>, else the linking site's host)
    // <game>-start    the first touch or key in the game        <game>-again    the same after "Play again"
    // <game>-finish   the end card opened                       <game>-install  a Google Play button was pressed
    // ns=1 (GoatCounter's "no session"): every event counts, also a second play by the same visitor within 8 hours.
    // Off when pages.conf has no GOATCOUNTER_CODE, off the live site and for automated browsers (our own checks).
    // window.__ckTestCount is for test scripts only (nothing on the page sets it).
    var CODE = window.siteGoatCounterCode || '';
    var GAME = (location.pathname.match(/^\/c\/([a-z0-9-]+)\//) || [])[1] || 'unknown';
    var counting = /^[a-z0-9-]{2,50}$/.test(CODE) &&
        (window.__ckTestCount === true || (location.hostname === 'agilerelease.co.uk' && !navigator.webdriver));
    var pending = [];   // keeps the pictures alive until they are sent
    function count(event, from) {
        if (!counting) return;
        try {
            var img = new Image();
            pending.push(img);
            img.onload = img.onerror = function () { pending.splice(pending.indexOf(img), 1); };
            img.src = 'https://' + CODE + '.goatcounter.com/count?e=true&ns=1&p=' + encodeURIComponent(GAME + '-' + event) +
                '&t=' + encodeURIComponent(GAME + ' ' + event) + (from ? '&r=' + encodeURIComponent(from) : '') +
                '&rnd=' + Math.random().toString(36).slice(2);
        } catch (e) { /* counting must never stop the game */ }
    }
    function cameFrom() {
        var m = /[?&]ref=([a-z0-9-]{1,24})(?:&|$)/.exec(location.search);
        if (m) return m[1];
        try { return document.referrer ? new URL(document.referrer).hostname : ''; } catch (e) { return ''; }
    }
    count('open', cameFrom());
    var waitingFor = '';   // 'start' or 'again': the next touch or key in the game is a play
    function played(e) {
        if (!waitingFor || (e.type === 'pointerdown' && e.target.id !== 'canvas')) return;
        count(waitingFor);
        waitingFor = '';
    }
    window.addEventListener('pointerdown', played, true);
    window.addEventListener('keydown', played, true);
    function installTap(e) {
        if (e.type === 'auxclick' && e.button !== 1) return;
        if (e.target.closest && e.target.closest('a[href*="play.google.com/"]')) count('install');
    }
    document.addEventListener('click', installTap, true);
    document.addEventListener('auxclick', installTap, true);

    var MAX_ASPECT = 0.56;   // widest portrait box (width / height) before it is centred with margins
    var box = document.getElementById('ck-box');
    var strip = document.getElementById('ck-strip');
    var loading = document.getElementById('ck-loading');
    var end = document.getElementById('ck-end');
    var replay = false;
    var size = { w: 0, h: 0 };

    function pad(n) { return (n < 10 ? '0' : '') + n; }
    function today() { var d = new Date(); return d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate()); }
    // Fixed for this visit: a crossing that runs past midnight stays the one it started as. window.__ckTestDay is for test
    // scripts only (nothing on the page sets it): they check other days' deals against the app's.
    var DAY = (typeof window.__ckTestDay === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(window.__ckTestDay)) ? window.__ckTestDay : today();

    function layout() {
        var vw = document.documentElement.clientWidth || window.innerWidth;
        var vh = window.innerHeight - strip.offsetHeight;
        var w = vw, h = vh;
        if (w / h > MAX_ASPECT) w = Math.round(h * MAX_ASPECT);
        size = { w: Math.max(1, w), h: Math.max(1, h) };
        box.style.width = size.w + 'px';
        box.style.height = size.h + 'px';
        box.style.flex = '0 0 auto';
        strip.style.width = size.w + 'px';
        var r = box.getBoundingClientRect();
        [loading, end].forEach(function (layer) {
            layer.style.left = r.left + 'px';
            layer.style.top = r.top + 'px';
            layer.style.width = r.width + 'px';
            layer.style.height = r.height + 'px';
        });
    }

    // The date line on the loading card ("Thursday 25 December"), in English like the page.
    var dateEl = document.getElementById('ck-date');
    if (dateEl) {
        var fmt = { weekday: 'long', day: 'numeric', month: 'long' };
        if (window.ChallengeGame && window.ChallengeGame.utcDay) fmt.timeZone = 'UTC';
        try { dateEl.textContent = new Date().toLocaleDateString('en-GB', fmt); }
        catch (e) { dateEl.textContent = DAY; }
    }

    var fill = document.getElementById('ck-bar-fill');
    var pct = 5;
    var timer = setInterval(function () {   // the build has no progress callback: ease towards 90%
        pct = Math.min(90, pct + (90 - pct) * 0.08);
        fill.style.width = pct + '%';
    }, 200);

    // The game could not start: say so and offer the app, instead of a bar that waits at 90% for ever (owner, 27 Dec).
    // The small reason line is what a visitor can read out to us; nothing is sent anywhere.
    var started = false, failCard = null, firstError = '', errorAt = 0, lastCount = -1, lastChange = Date.now(), watch = 0;
    var ERROR_WAIT = 6000, STALL_WAIT = 40000;   // after a script error / with no new file arriving
    function fail(reason) {
        if (started || failCard) return;
        clearInterval(timer);
        loading.classList.add('ck-failed');
        var get = document.querySelector('.ck-strip .ck-get');
        failCard = document.createElement('div');
        failCard.className = 'ck-fail'; failCard.setAttribute('role', 'alert');
        var p = document.createElement('p'); p.className = 'ck-line';
        p.textContent = "This browser couldn't start the game. It runs in the free app, or try another browser.";
        failCard.appendChild(p);
        if (get) {
            var a = document.createElement('a');
            a.className = 'ck-get'; a.href = get.href; a.target = '_blank'; a.rel = 'noopener'; a.textContent = 'Get it on Google Play';
            failCard.appendChild(a);
        }
        var b = document.createElement('button');
        b.type = 'button'; b.className = 'ck-btn'; b.textContent = 'Try again';
        b.addEventListener('click', function () { location.reload(); });
        failCard.appendChild(b);
        var small = document.createElement('p'); small.className = 'ck-small'; small.textContent = 'Reason: ' + reason;
        failCard.appendChild(small);
        loading.appendChild(failCard);
    }
    function noteError(text) { if (!started && !firstError) { firstError = String(text || 'script error').slice(0, 140); errorAt = Date.now(); } }
    window.addEventListener('error', function (e) { noteError(e.message); });
    window.addEventListener('unhandledrejection', function (e) { noteError(e.reason && e.reason.message || e.reason); });
    function hasWebGL() {
        try {
            var gl = document.createElement('canvas').getContext('webgl2') || document.createElement('canvas').getContext('webgl');
            if (!gl) return false;
            var lose = gl.getExtension('WEBGL_lose_context'); if (lose) lose.loseContext();
            return true;
        } catch (e) { return false; }
    }
    function startWatch() {   // a slow connection is not a failure: files still arriving keep the wait going
        lastChange = Date.now();
        watch = setInterval(function () {
            var n = window.performance && performance.getEntriesByType ? performance.getEntriesByType('resource').length : 0;
            if (n !== lastCount) { lastCount = n; lastChange = Date.now(); }
            if (firstError && Date.now() - errorAt > ERROR_WAIT) fail(firstError);
            else if (Date.now() - lastChange > STALL_WAIT) fail('the game did not answer');
        }, 1000);
    }

    function toast(text) {
        var t = document.createElement('div');
        t.className = 'ck-toast'; t.setAttribute('role', 'status'); t.textContent = text;
        document.body.appendChild(t);
        setTimeout(function () { t.classList.add('ck-go'); }, 2000);
        setTimeout(function () { if (t.parentNode) t.parentNode.removeChild(t); }, 2600);
    }

    var shareText = '';
    function share() {
        var url = location.origin + location.pathname;   // the page itself: no ids, no tracking parameters
        if (navigator.share) {
            navigator.share({ text: shareText, url: url }).catch(function () { /* cancelled */ });
        } else if (navigator.clipboard && navigator.clipboard.writeText) {
            navigator.clipboard.writeText(shareText + ' ' + url).then(function () { toast('Link copied'); },
                function () { toast(url); });
        } else {
            toast(url);
        }
    }

    function set(id, text) { var e = document.getElementById(id); if (e) e.textContent = text; }

    window.ChallengeKit = {
        box: function () { return size; },
        day: function () { return DAY; },
        ready: function () {
            if (!started) waitingFor = 'start';
            started = true;
            clearInterval(timer);
            clearInterval(watch);
            if (failCard) { failCard.parentNode.removeChild(failCard); failCard = null; loading.classList.remove('ck-failed'); }
            fill.style.width = '100%';
            loading.classList.add('ck-gone');
            var c = document.getElementById('canvas');
            if (c && c.focus) c.focus();
        },
        done: function (result) {
            var words = (window.ChallengeGame && window.ChallengeGame.endCard) ? window.ChallengeGame.endCard(result) : {};
            set('ck-end-title', words.title || 'Challenge done!');
            set('ck-end-result', words.result || '');
            set('ck-end-line', words.line || '');
            shareText = words.share || document.title;
            if (end.hidden) count('finish');
            end.hidden = false;
        },
        takeReplay: function () { var r = replay; replay = false; return r; }
    };

    document.getElementById('ck-again').addEventListener('click', function () {
        end.hidden = true;
        replay = true;
        waitingFor = 'again';
        var c = document.getElementById('canvas');
        if (c && c.focus) c.focus();
    });
    document.getElementById('ck-share').addEventListener('click', share);
    document.getElementById('canvas').addEventListener('contextmenu', function (e) { e.preventDefault(); });

    window.addEventListener('resize', layout);
    layout();
    window.addEventListener('load', function () {
        if (typeof window.main !== 'function') { fail('the game file did not load'); return; }
        if (!hasWebGL()) { fail('3D graphics (WebGL) are switched off in this browser'); return; }
        startWatch();
        try { window.main([]); } catch (e) { noteError(e && e.message || e); }
    });
})();
