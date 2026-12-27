/* x-237: 2048 Drop's words for the shared taster kit's end card (../../_kit/kit.js). The game reports {tile, score}. */
(function () {
    'use strict';
    window.ChallengeGame = {
        endCard: function (r) {
            var score = Math.max(0, r.score | 0);
            return {
                title: '1024 made!',
                result: score + ' points',
                line: 'You dropped your way to 1024. It is the same Daily Drop the app has today, and a new one comes tomorrow.',
                share: "I made 1024 on today's 2048 Drop Daily with " + score + ' points. Can you beat it?'
            };
        }
    };
})();
