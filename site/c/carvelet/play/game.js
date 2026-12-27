/* x-237: Carvelet's words for the shared taster kit's end card (../../_kit/kit.js). The game reports {tenths, cones, of} (the run in tenths of a second, the cones picked up, the cones on the course). */
(function () {
    'use strict';
    function clock(tenths) {
        var s = Math.floor(tenths / 10), m = Math.floor(s / 60);
        return m + ':' + (s % 60 < 10 ? '0' : '') + (s % 60) + '.' + (tenths % 10);
    }
    window.ChallengeGame = {
        endCard: function (r) {
            var t = clock(Math.max(1, r.tenths | 0)), of = Math.max(0, r.of | 0), n = Math.max(0, Math.min(of, r.cones | 0));
            var cones = n === of ? 'all ' + of + ' cones' : n + ' of ' + of + ' cones';
            return {
                title: 'You made it down!',
                result: t + ' \u00b7 ' + cones,
                line: "It is the same Daily Run the app has today, and a new one comes tomorrow.",
                share: "I skied today's Carvelet Daily Run in " + t + ' with ' + cones + '. Can you make every gate?'
            };
        }
    };
})();
