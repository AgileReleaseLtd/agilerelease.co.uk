/* x-237: Munchcoil's words for the shared taster kit's end card (../../_kit/kit.js). The game reports {seconds, fruit, steps, tries}: the finished run. */
(function () {
    'use strict';
    function clock(sec) {
        var m = Math.floor(sec / 60), s = sec % 60;
        return m + ':' + (s < 10 ? '0' : '') + s;
    }

    function count(n, one, many) {
        return n + ' ' + (n === 1 ? one : many);
    }

    // the clock starts again with every try, so the tries are said beside it
    function tries(n) {
        return n <= 1 ? 'on my first try' : 'after ' + n + ' tries';
    }

    window.ChallengeGame = {
        endCard: function (r) {
            var sec = Math.max(0, r.seconds | 0), t = Math.max(1, r.tries | 0);
            var s = count(Math.max(0, r.steps | 0), 'step', 'steps');
            return {
                title: 'Room cleared!',
                result: s + ' \u00b7 ' + clock(sec),
                line: "It is the same Daily Room the app has today, and a new one comes tomorrow.",
                share: "I cleared today's Munchcoil Daily Room " + tries(t) + ' in ' + s + ' (' + clock(sec) + '). Can you beat it?'
            };
        }
    };
})();
