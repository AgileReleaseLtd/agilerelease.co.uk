/* x-237: Windup Toyshop's words for the shared taster kit's end card (../../_kit/kit.js). The game reports {seconds, winds}. */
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
                title: 'Toy awake!',
                result: clock(sec),
                line: "The gears turned and the toy woke up. It is the same Daily Wind-Up the app has today, and a new one comes tomorrow.",
                share: "I woke the toy in today's Windup Toyshop Daily Wind-Up in " + clock(sec) + '. Can you beat it?'
            };
        }
    };
})();
