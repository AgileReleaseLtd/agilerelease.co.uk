/* x-237: Sluicepin's words for the shared taster kit's end card (../../_kit/kit.js). The game reports {stars, of} (the stars of the levels played here, the most they can give). */
(function () {
    'use strict';
    window.ChallengeGame = {
        endCard: function (r) {
            var n = Math.max(0, r.stars | 0), of = Math.max(n, r.of | 0);
            return {
                title: 'Well poured!',
                result: n + ' of ' + of + ' stars',
                line: 'Those were the first levels. In the app new parts come in, such as flaps to tip and gates that open by themselves.',
                share: 'I won ' + n + ' of ' + of + ' stars in the first Sluicepin levels. Can you pull the right pin first?'
            };
        }
    };
})();
