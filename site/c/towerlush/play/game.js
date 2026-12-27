/* x-237: Towerlush's words for the shared taster kit's end card (../../_kit/kit.js). The game reports {seconds, perfects, tries}: perfects = perfect drops, seconds = the finished run. */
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
            var p = count(Math.max(0, r.perfects | 0), 'perfect', 'perfects');
            return {
                title: 'Tower built!',
                result: p + ' \u00b7 ' + clock(sec),
                line: "This one has plain floors only. The app adds special floors to the Daily Tower as you learn them. A new tower comes tomorrow.",
                share: "I built today's Towerlush Daily Tower " + tries(t) + ' with ' + p + ' (' + clock(sec) + '). Can you beat it?'
            };
        }
    };
})();
