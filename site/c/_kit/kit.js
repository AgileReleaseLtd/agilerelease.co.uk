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
 * NOTHING is stored or sent: no cookies, no localStorage, no analytics, no ads, no requests to other sites. The only
 * counting is Google Play's own install referrer on the Play links (utm_* in the link; Play Console shows installs).
 */
(function () {
    'use strict';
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
        try { dateEl.textContent = new Date().toLocaleDateString('en-GB', { weekday: 'long', day: 'numeric', month: 'long' }); }
        catch (e) { dateEl.textContent = DAY; }
    }

    var fill = document.getElementById('ck-bar-fill');
    var pct = 5;
    var timer = setInterval(function () {   // the build has no progress callback: ease towards 90%
        pct = Math.min(90, pct + (90 - pct) * 0.08);
        fill.style.width = pct + '%';
    }, 200);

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
            clearInterval(timer);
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
            end.hidden = false;
        },
        takeReplay: function () { var r = replay; replay = false; return r; }
    };

    document.getElementById('ck-again').addEventListener('click', function () {
        end.hidden = true;
        replay = true;
        var c = document.getElementById('canvas');
        if (c && c.focus) c.focus();
    });
    document.getElementById('ck-share').addEventListener('click', share);
    document.getElementById('canvas').addEventListener('contextmenu', function (e) { e.preventDefault(); });

    window.addEventListener('resize', layout);
    layout();
    window.addEventListener('load', function () {
        if (typeof window.main === 'function') window.main([]);
        else set('ck-loading-text', 'Sorry, this browser could not start the game.');
    });
})();
