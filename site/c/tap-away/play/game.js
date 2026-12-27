/* x-237: Tap Away's words for the shared taster kit's end card (../../_kit/kit.js). The game reports {tenths, lost}. */
(function () {
    'use strict';
    function clock(tenths) {
        var s = Math.floor(tenths / 10), m = Math.floor(s / 60);
        return m + ':' + (s % 60 < 10 ? '0' : '') + (s % 60) + '.' + (tenths % 10);
    }
    window.ChallengeGame = {
        endCard: function (r) {
            var lost = Math.max(0, r.lost | 0);
            var how = lost === 0 ? 'without losing a heart' : lost === 1 ? 'losing just 1 heart' : 'losing ' + lost + ' hearts';
            return {
                title: lost === 0 ? 'Flawless!' : 'Board cleared!',
                result: clock(r.tenths | 0),
                line: "You cleared today's Daily board " + how + ". It is the same Daily the app has today, and a new one comes tomorrow.",
                share: "I cleared today's Tap Away Daily in " + clock(r.tenths | 0) + ' ' + how + '. Can you beat it?'
            };
        }
    };
})();
