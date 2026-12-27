/* x-237: Bus Depot's words for the shared taster kit's end card (../../_kit/kit.js). The game reports {seconds, buses}. */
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
                title: 'Lot cleared!',
                result: clock(sec),
                line: "Every rider got a seat. It is the same Daily lot the app has today, and a new one comes tomorrow.",
                share: "I cleared today's Bus Depot Daily lot in " + clock(sec) + '. Can you beat it?'
            };
        }
    };
})();
