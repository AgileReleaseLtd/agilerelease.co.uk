/* x-237: 2048 Cosmos's words for the shared taster kit's end card (../../_kit/kit.js). The game reports {tile, score, moves}. */
(function () {
    'use strict';
    window.ChallengeGame = {
        endCard: function (r) {
            var score = Math.max(0, r.score | 0), moves = Math.max(0, r.moves | 0);
            return {
                title: '1024 made!',
                result: score + ' points',
                line: 'You made 1024 in ' + moves + ' swipes. It is the same Daily board the app has today, and a new one comes tomorrow.',
                share: "I made 1024 on today's 2048 Cosmos Daily board with " + score + ' points. Can you beat it?'
            };
        }
    };
})();
