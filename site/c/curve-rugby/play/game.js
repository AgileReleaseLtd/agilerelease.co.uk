/* x-272: Curve Rugby's words for the shared taster kit's end card (../../_kit/kit.js). The game reports {stars, of} (the stars of the levels played here, the most they can give). */
(function () {
    'use strict';
    window.ChallengeGame = {
        endCard: function (r) {
            var n = Math.max(0, r.stars | 0), of = Math.max(n, r.of | 0);
            return {
                title: 'Over the bar!',
                result: n + ' of ' + of + ' stars',
                line: 'Those were the first levels. In the app the wind swings round, the posts move further off and the Cup Ties begin.',
                share: 'I won ' + n + ' of ' + of + ' stars in the first Curve Rugby levels. Can you put every kick over the bar?'
            };
        }
    };
})();
