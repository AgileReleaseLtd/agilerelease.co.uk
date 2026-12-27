/* x-237: Tintspill's words for the shared taster kit's end card (../../_kit/kit.js). The game reports {seconds, moves}. */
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
                title: 'Board filled!',
                result: m + ' \u00b7 ' + clock(sec),
                line: "It is the same Daily Puzzle the app has today, and a new one comes tomorrow.",
                share: "I filled today's Tintspill Daily Puzzle in " + m + ' (' + clock(sec) + '). Can you beat it?'
            };
        }
    };
})();
