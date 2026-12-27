/* x-237: Coin Sort's words for the shared taster kit's end card (../../_kit/kit.js). The game reports {tenths, moves}. */
(function () {
    'use strict';
    function clock(tenths) {
        var s = Math.floor(tenths / 10), m = Math.floor(s / 60);
        return m + ':' + (s % 60 < 10 ? '0' : '') + (s % 60) + '.' + (tenths % 10);
    }
    window.ChallengeGame = {
        endCard: function (r) {
            var n = Math.max(0, r.moves | 0);
            var moves = n === 1 ? '1 move' : n + ' moves';
            return {
                title: 'All sorted!',
                result: clock(r.tenths | 0),
                line: "You sorted today's Daily in " + moves + ". It is the same Daily the app has today, and a new one comes tomorrow.",
                share: "I sorted today's Coin Sort Daily in " + clock(r.tenths | 0) + ' with ' + moves + '. Can you beat it?'
            };
        }
    };
})();
