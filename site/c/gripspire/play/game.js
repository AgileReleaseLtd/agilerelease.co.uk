/* x-237: Gripspire's words for the shared taster kit's end card (../../_kit/kit.js). The game reports {seconds, beetles, tries}: the finished run. */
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
            var b = count(Math.max(0, r.beetles | 0), 'beetle', 'beetles');
            return {
                title: 'You climbed out!',
                result: b + ' \u00b7 ' + clock(sec),
                line: "It is the same Daily Climb the app has today, and a new one comes tomorrow.",
                share: "I climbed out of today's Gripspire shaft " + tries(t) + ' with ' + b + ' (' + clock(sec) + '). Can you beat it?'
            };
        }
    };
})();
