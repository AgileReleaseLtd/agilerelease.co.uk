/* x-237: Capsule Twist's words for the shared taster kit's end card (../../_kit/kit.js). The game reports {seconds, moves}. */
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
                title: 'Capsule open!',
                result: clock(sec),
                line: "The path lined up and the capsule cracked open. It is the same Daily Capsule the app has today, and a new one comes tomorrow.",
                share: "I opened today's Capsule Twist Daily Capsule in " + clock(sec) + '. Can you beat it?'
            };
        }
    };
})();
