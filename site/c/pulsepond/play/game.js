/* x-237: Pulsepond's words for the shared taster kit's end card (../../_kit/kit.js). The game reports {percent, pearls, of} (the share of clean beats, the pearls taken, the pearls on the pond). */
(function () {
    'use strict';
    window.ChallengeGame = {
        endCard: function (r) {
            var p = Math.max(0, Math.min(100, r.percent | 0)), of = Math.max(0, r.of | 0), n = Math.max(0, Math.min(of, r.pearls | 0));
            var pearls = n === of ? 'all ' + of + ' pearls' : n + ' of ' + of + ' pearls';
            return {
                title: 'You crossed the pond!',
                result: p + '% on the beat',
                line: 'You took ' + pearls + ". It is the same Daily Track the app has today, and a new tune comes tomorrow.",
                share: "I hopped across today's Pulsepond Daily Track, " + p + '% on the beat with ' + pearls + '. Can you beat it?'
            };
        }
    };
})();
