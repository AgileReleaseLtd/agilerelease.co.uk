/* x-272: Peelwhole's words for the shared taster kit's end card (../../_kit/kit.js). The game reports {stars, of} (the stars of the levels played here, the most they can give). */
(function () {
    'use strict';
    window.ChallengeGame = {
        endCard: function (r) {
            var n = Math.max(0, r.stars | 0), of = Math.max(n, r.of | 0);
            return {
                title: 'All in one piece!',
                result: n + ' of ' + of + ' stars',
                line: 'Those were the first levels. In the app there is thin film that tears sooner, old glue that needs a rest, and big things to peel.',
                share: 'I won ' + n + ' of ' + of + ' stars in the first Peelwhole levels. Can you peel it all in one piece?'
            };
        }
    };
})();
