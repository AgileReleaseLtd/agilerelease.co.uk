/* x-237: Star Blast's words for the shared taster kit's end card (../../_kit/kit.js). The game reports {score, biggest, blasts, cleared} (the points, the biggest group, how many blasts, whether the board was emptied). */
(function () {
    'use strict';
    window.ChallengeGame = {
        endCard: function (r) {
            var n = Math.max(0, r.score | 0), b = Math.max(0, r.biggest | 0);
            return {
                title: r.cleared ? 'Board cleared!' : 'No groups left!',
                result: n + ' points',
                line: (b > 1 ? 'Your biggest blast was ' + b + ' blocks. ' : '') + 'It is the same Daily board the app has today, and a new one comes tomorrow.',
                share: "I scored " + n + " points on today's Star Blast Daily board" + (b > 1 ? ', with a blast of ' + b + ' blocks' : '') + '. Can you beat it?'
            };
        }
    };
})();
