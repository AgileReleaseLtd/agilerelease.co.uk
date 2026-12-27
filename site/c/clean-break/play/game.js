/* x-237: Clean Break's words for the shared taster kit's end card (../../_kit/kit.js). The game reports {tenths, throws, par}. */
(function () {
    'use strict';
    function clock(tenths) {
        var s = Math.floor(tenths / 10), m = Math.floor(s / 60);
        return m + ':' + (s % 60 < 10 ? '0' : '') + (s % 60) + '.' + (tenths % 10);
    }
    window.ChallengeGame = {
        endCard: function (r) {
            var t = Math.max(0, r.throws | 0), par = Math.max(0, r.par | 0);
            var throws = t === 1 ? '1 throw' : t + ' throws';
            return {
                title: par > 0 && t <= par ? 'Clean break!' : 'Table cleared!',
                result: clock(r.tenths | 0),
                line: "You cleared today's Daily Break with " + throws + ". It is the same Daily the app has today, and a new one comes tomorrow.",
                share: "I cleared today's Clean Break Daily in " + clock(r.tenths | 0) + ' with ' + throws + '. Can you beat it?'
            };
        }
    };
})();
