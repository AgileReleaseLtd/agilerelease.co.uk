/* x-237: Block Puzzle's words for the shared taster kit's end card (../../_kit/kit.js). The game reports {score, lines}. */
(function () {
    'use strict';
    window.ChallengeGame = {
        endCard: function (r) {
            var score = Math.max(0, r.score | 0), lines = Math.max(0, r.lines | 0);
            return {
                title: 'No moves left!',
                result: score + ' points',
                line: (lines > 0 ? 'You cleared ' + lines + (lines === 1 ? ' line' : ' lines') + '. ' : 'No piece fits any more. ') + 'It is the same Daily board the app has today, and a new one comes tomorrow.',
                share: "I scored " + score + " on today's Block Puzzle Daily board. Can you beat it?"
            };
        }
    };
})();
