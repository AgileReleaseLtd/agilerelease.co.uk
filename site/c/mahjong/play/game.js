/* x-237: Mahjong Solitaire's words for the shared taster kit's end card (../../_kit/kit.js). The game reports {seconds, tiles}. */
(function () {
    'use strict';
    function clock(sec) {
        var m = Math.floor(sec / 60), s = sec % 60;
        return m + ':' + (s < 10 ? '0' : '') + s;
    }
    window.ChallengeGame = {
        endCard: function (r) {
            var sec = Math.max(0, r.seconds | 0);
            return {
                title: 'Board cleared!',
                result: clock(sec),
                line: 'Every pair matched. It is the same Daily board the app has today, and a new one comes tomorrow.',
                share: "I cleared today's Mahjong Solitaire Daily board in " + clock(sec) + '. Can you beat it?'
            };
        }
    };
})();
