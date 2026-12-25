/* x-209b: Hopverge's words for the shared challenge kit's end card (../../_kit/kit.js). */
(function () {
    'use strict';
    function clock(tenths) {
        var s = Math.floor(tenths / 10), m = Math.floor(s / 60);
        return m + ':' + (s % 60 < 10 ? '0' : '') + (s % 60) + '.' + (tenths % 10);
    }
    window.ChallengeGame = {
        endCard: function (r) {
            var acorns = Math.max(0, Math.min(3, r.acorns | 0));
            var nuts = acorns === 3 ? 'all 3 acorns' : acorns + ' of 3 acorns';
            return {
                title: acorns === 3 ? 'Perfect crossing!' : 'You made it across!',
                result: clock(r.tenths | 0),
                line: "Today's crossing with " + nuts + ". It is the same Daily the app has today, and a new one comes tomorrow.",
                share: 'I crossed today\'s Hopverge road in ' + clock(r.tenths | 0) + ' with ' + nuts + '. Can you beat it?'
            };
        }
    };
})();
