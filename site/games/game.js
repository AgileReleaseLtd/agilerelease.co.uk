// Game pages: click-to-play video, and the install bar on phones.
(function () {
    'use strict';
    // Nothing is requested from YouTube until the visitor presses play. Without JavaScript the link opens YouTube.
    document.querySelectorAll('[data-youtube]').forEach(function (link) {
        var id = link.getAttribute('data-youtube');
        if (!/^[A-Za-z0-9_-]{11}$/.test(id)) return;
        link.addEventListener('click', function (ev) {
            if (ev.ctrlKey || ev.metaKey || ev.shiftKey) return;
            ev.preventDefault();
            var frame = document.createElement('iframe');
            frame.className = link.className;
            frame.src = 'https://www.youtube-nocookie.com/embed/' + id + '?autoplay=1&rel=0&playsinline=1';
            frame.title = link.querySelector('img').alt;
            frame.allow = 'autoplay; encrypted-media; fullscreen; picture-in-picture';
            frame.referrerPolicy = 'strict-origin-when-cross-origin';
            frame.allowFullscreen = true;
            link.replaceWith(frame);
            frame.focus();
        });
    });
    // Six videos at first; the button brings the rest. Without JavaScript they are all there.
    var more = document.querySelector('[data-more-videos]');
    var extra = document.querySelectorAll('.g-videos li:nth-child(n+7)');
    if (more && extra.length) {
        extra.forEach(function (li) { li.hidden = true; });
        more.hidden = false;
        more.addEventListener('click', function () {
            extra.forEach(function (li) { li.hidden = false; });
            more.parentNode.hidden = true;
            var next = extra[0].querySelector('a');
            if (next) next.focus();
        });
    }
    // The bar shows once the first install button has scrolled off the top.
    var bar = document.querySelector('[data-install-bar]');
    var first = document.getElementById('install');
    if (bar && first && 'IntersectionObserver' in window) {
        new IntersectionObserver(function (seen) {
            bar.hidden = seen[0].isIntersecting || seen[0].boundingClientRect.top > 0;
        }).observe(first);
    }
})();
