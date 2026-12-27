/* x-237: Tilewend's words for the shared taster kit's end card (../../_kit/kit.js). The game reports {seconds, moves}. */
(function () {
    'use strict';
    function clock(sec) {
        var m = Math.floor(sec / 60), s = sec % 60;
        return m + ':' + (s < 10 ? '0' : '') + s;
    }
    window.ChallengeGame = {
        endCard: function (r) {
            var sec = Math.max(0, r.seconds | 0), n = Math.max(0, r.moves | 0), m = n + (n === 1 ? ' move' : ' moves');
            return {
                title: 'Tray in order!',
                result: m + ' \u00b7 ' + clock(sec),
                line: "It is today's Daily Tray with its full pattern. New players in the app start with simpler ones, and a new tray comes every day.",
                share: "I put today's Tilewend Daily Tray in order in " + m + ' (' + clock(sec) + '). Can you beat it?'
            };
        }
    };
})();
