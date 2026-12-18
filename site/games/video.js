// Click to play: nothing is requested from YouTube until the visitor presses play. Without JavaScript the link opens YouTube.
(function () {
    'use strict';
    document.querySelectorAll('[data-youtube]').forEach(function (link) {
        var id = link.getAttribute('data-youtube');
        if (!/^[A-Za-z0-9_-]{11}$/.test(id)) return;
        link.addEventListener('click', function (ev) {
            if (ev.ctrlKey || ev.metaKey || ev.shiftKey) return;
            ev.preventDefault();
            var frame = document.createElement('iframe');
            frame.className = 'g-video';
            frame.src = 'https://www.youtube-nocookie.com/embed/' + id + '?autoplay=1&rel=0';
            frame.title = link.querySelector('img').alt;
            frame.allow = 'autoplay; encrypted-media; fullscreen; picture-in-picture';
            frame.allowFullscreen = true;
            link.replaceWith(frame);
            frame.focus();
        });
    });
})();
