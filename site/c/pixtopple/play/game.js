/* x-237: Pixtopple's words for the shared taster kit's end card (../../_kit/kit.js). The game reports {seconds, pushes}. */
(function () {
    'use strict';
    function clock(sec) {
        var m = Math.floor(sec / 60), s = sec % 60;
        return m + ':' + (s < 10 ? '0' : '') + s;
    }
    window.ChallengeGame = {
        endCard: function (r) {
            var sec = Math.max(0, r.seconds | 0);
            var n = Math.max(0, r.pushes | 0);
            return {
                title: 'Masterpiece!',
                result: clock(sec),
                line: (n === 1 ? 'One push, and every domino fell. ' : 'Every domino fell. ') + "It is the same Daily Challenge the app has today, and a new one comes tomorrow.",
                share: "I painted today's Pixtopple Daily Challenge in " + clock(sec) + (n === 1 ? ' with one push' : '') + '. Can you beat it?'
            };
        }
    };
})();
