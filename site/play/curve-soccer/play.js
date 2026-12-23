/* x-186: Curve Soccer web demo page. Lays out the portrait box, starts the TeaVM build (app.js: main()), shows the
   "get the full game" card when the game says the demo is over, and sends a few events when analytics is allowed. */
(function () {
    'use strict';
    var MAX_ASPECT = 0.56;          // widest portrait box (width / height) before it is centred with margins
    var box = document.getElementById('cs-box');
    var strip = document.getElementById('cs-strip');

    function track(name, params) {
        if (typeof window.gtag !== 'function') return;   // no consent (or analytics off): send nothing
        try { window.gtag('event', name, params || {}); } catch (e) { /* nothing to do */ }
    }

    // The box the game draws in, in CSS pixels. The game asks for it every frame (WebDemo.boxWidth/boxHeight).
    var size = { w: 0, h: 0 };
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
        [document.getElementById('cs-loading'), document.getElementById('cs-end')].forEach(function (layer) {
            layer.style.left = r.left + 'px';
            layer.style.top = r.top + 'px';
            layer.style.width = r.width + 'px';
            layer.style.height = r.height + 'px';
        });
    }
    window.csBox = function () { return size; };
    window.addEventListener('resize', layout);
    layout();

    var loading = document.getElementById('cs-loading');
    var fill = document.getElementById('cs-bar-fill');
    var started = Date.now();
    var pct = 5;
    var timer = setInterval(function () {          // the build has no progress callback: ease towards 90%
        pct = Math.min(90, pct + (90 - pct) * 0.08);
        fill.style.width = pct + '%';
    }, 200);
    window.csGameReady = function () {
        clearInterval(timer);
        fill.style.width = '100%';
        loading.classList.add('cs-gone');
        var c = document.getElementById('canvas');
        if (c && c.focus) c.focus();
        track('web_demo_ready', { game: 'soccer', load_ms: Date.now() - started });
    };

    var end = document.getElementById('cs-end');
    window.csDemoEnded = function () {
        end.hidden = false;
        track('web_demo_end', { game: 'soccer' });
    };

    document.getElementById('cs-strip-play').addEventListener('click', function () { track('web_demo_play_click', { game: 'soccer', where: 'bar' }); });
    document.getElementById('cs-end-play').addEventListener('click', function () { track('web_demo_play_click', { game: 'soccer', where: 'end' }); });
    document.getElementById('canvas').addEventListener('contextmenu', function (e) { e.preventDefault(); });

    window.addEventListener('load', function () {
        if (typeof window.main === 'function') window.main([]);
        else document.getElementById('cs-loading-text').textContent = 'Sorry, this browser could not start the game.';
    });
})();
