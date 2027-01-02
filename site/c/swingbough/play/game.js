/* x-272: Swingbough's words for the shared taster kit's end card (../../_kit/kit.js). The game reports {stars, of} (the stars of the levels played here, the most they can give). */
(function () {
    'use strict';
    window.ChallengeGame = {
        endCard: function (r) {
            var n = Math.max(0, r.stars | 0), of = Math.max(n, r.of | 0);
            return {
                title: 'Home in the nest!',
                result: n + ' of ' + of + ' stars',
                line: 'Those were the first levels. In the app there are thorns, wasps, rings that snap and rings that move.',
                share: 'I won ' + n + ' of ' + of + ' stars in the first Swingbough levels. Can you get Bix to the nest?'
            };
        }
    };
})();
