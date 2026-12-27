/* x-237: Water Sort's words for the shared taster kit's end card (../../_kit/kit.js). The game reports {tenths, pours}; the page shows the pours (the game sells itself as calm, no clock). */
(function () {
    'use strict';
    window.ChallengeGame = {
        utcDay: true,   // this Daily changes at midnight UTC: kit.js prints the UTC date on the loading card
        endCard: function (r) {
            var n = Math.max(0, r.pours | 0);
            var pours = n === 1 ? '1 pour' : n + ' pours';
            return {
                title: 'All sorted!',
                result: pours,
                line: "You sorted today's Daily, the same one the app has now. A new one comes at midnight UTC.",
                share: "I sorted today's Water Sort Daily in " + pours + '. Can you do it in fewer?'
            };
        }
    };
})();
