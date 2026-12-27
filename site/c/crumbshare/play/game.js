/* x-237: Crumbshare's words for the shared taster kit's end card (../../_kit/kit.js). The game reports {seconds, guests}. */
(function () {
    'use strict';
    function clock(sec) {
        var m = Math.floor(sec / 60), s = sec % 60;
        return m + ':' + (s < 10 ? '0' : '') + s;
    }
    window.ChallengeGame = {
        endCard: function (r) {
            var sec = Math.max(0, r.seconds | 0);
            return {
                title: 'Fair shares!',
                result: clock(sec),
                line: "Every guest got a fair piece of the cake. It is the same Daily Bake the app has today, and a new one comes tomorrow.",
                share: "I shared today's Crumbshare Daily Bake fairly in " + clock(sec) + '. Can you beat it?'
            };
        }
    };
})();
