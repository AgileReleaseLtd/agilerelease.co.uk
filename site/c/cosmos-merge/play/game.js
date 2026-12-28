/* x-237: Cosmos Merge's words for the shared taster kit's end card (../../_kit/kit.js). The game reports {points, levels} (the points of the levels played here, how many they were). */
(function () {
    'use strict';
    window.ChallengeGame = {
        endCard: function (r) {
            var n = Math.max(0, r.points | 0);
            return {
                title: 'You cleared them all!',
                result: n + ' points',
                line: 'Those were the first levels. In the app the goals grow, all the way up to stars, pulsars and quasars.',
                share: 'I scored ' + n + ' points in the first Cosmos Merge levels. Can you beat it?'
            };
        }
    };
})();
