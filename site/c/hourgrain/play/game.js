/* x-237: Hourgrain's words for the shared taster kit's end card (../../_kit/kit.js). The game reports {tenths, drops, par}. */
(function () {
    'use strict';
    function clock(tenths) {
        var s = Math.floor(tenths / 10), m = Math.floor(s / 60);
        return m + ':' + (s % 60 < 10 ? '0' : '') + (s % 60) + '.' + (tenths % 10);
    }
    window.ChallengeGame = {
        endCard: function (r) {
            var drops = Math.max(0, r.drops | 0), par = Math.max(0, r.par | 0);
            var drop = drops === 1 ? '1 drop' : drops + ' drops';
            return {
                title: par > 0 && drops <= par ? 'Beautifully poured!' : 'Jar cleared!',
                result: clock(r.tenths | 0),
                line: "You cleared today's Daily Jar with " + drop + ". It is the same Daily the app has today, and a new one comes tomorrow.",
                share: "I cleared today's Hourgrain Daily Jar in " + clock(r.tenths | 0) + ' with ' + drop + '. Can you beat it?'
            };
        }
    };
})();
