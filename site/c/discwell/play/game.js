/* x-237: Discwell's words for the shared taster kit's end card (../../_kit/kit.js). The game reports {seconds, tries} (tries = failed tries before the four). */
(function () {
    'use strict';
    function clock(sec) {
        var m = Math.floor(sec / 60), s = sec % 60;
        return m + ':' + (s < 10 ? '0' : '') + s;
    }
    window.ChallengeGame = {
        endCard: function (r) {
            var sec = Math.max(0, r.seconds | 0), t = Math.max(0, r.tries | 0);
            var n = t === 0 ? 'First try' : (t + 1) + ' tries';
            return {
                title: 'Four in a row!',
                result: t === 0 ? n + ' \u00b7 ' + clock(sec) : n,   // the game's clock starts again with every Retry
                line: "It is the same Daily Puzzle the app has today, and a new one comes tomorrow.",
                share: "I found the four in today's Discwell Daily Puzzle " + (t === 0 ? 'on my first try (' + clock(sec) + ')' : 'in ' + n) + '. Can you see it?'
            };
        }
    };
})();
