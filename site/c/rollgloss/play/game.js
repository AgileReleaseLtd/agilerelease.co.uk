/* x-237: Rollgloss's words for the shared taster kit's end card (../../_kit/kit.js). The game reports {seconds, swipes}. */
(function () {
    'use strict';
    function clock(sec) {
        var m = Math.floor(sec / 60), s = sec % 60;
        return m + ':' + (s < 10 ? '0' : '') + s;
    }
    window.ChallengeGame = {
        endCard: function (r) {
            var sec = Math.max(0, r.seconds | 0), moves = Math.max(0, r.swipes | 0);
            return {
                title: 'All tiles glazed!',
                result: moves + (moves === 1 ? ' swipe' : ' swipes') + ' \u00b7 ' + clock(sec),
                line: "It is the same Daily Puzzle the app has today, and a new one comes tomorrow.",
                share: "I glazed today's Rollgloss Daily Puzzle in " + moves + (moves === 1 ? ' swipe' : ' swipes') + ' (' + clock(sec) + '). Can you beat it?'
            };
        }
    };
})();
