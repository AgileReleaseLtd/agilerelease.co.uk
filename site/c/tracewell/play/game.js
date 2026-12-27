/* x-237: Tracewell's words for the shared taster kit's end card (../../_kit/kit.js). The game reports {seconds, lines}. */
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
                title: 'Picture traced!',
                result: clock(sec),
                line: "Every line, once each. The app has the same picture as its Daily Puzzle today, and a new one comes tomorrow.",
                share: "I traced today's Tracewell Daily Puzzle in " + clock(sec) + '. Can you beat it?'
            };
        }
    };
})();
