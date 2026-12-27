/* x-237: Fizzlift's words for the shared taster kit's end card (../../_kit/kit.js). The game reports {seconds, gems, tries}: the finished run. */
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
            var g = count(Math.max(0, r.gems | 0), 'gem', 'gems');
            return {
                title: 'Out of the cave!',
                result: g + ' \u00b7 ' + clock(sec),
                line: "It is the same Daily Flight the app has today, and a new one comes tomorrow.",
                share: "I flew Moss out of today's Fizzlift cave " + tries(t) + ' with ' + g + ' (' + clock(sec) + '). Can you beat it?'
            };
        }
    };
})();
