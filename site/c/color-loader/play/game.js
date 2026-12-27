/* x-237: Color Loader's words for the shared taster kit's end card (../../_kit/kit.js). The game reports {seconds, tries} (the time on the board, the retries before the clear). */
(function () {
    'use strict';
    function clock(sec) {
        var m = Math.floor(sec / 60), s = sec % 60;
        return m + ':' + (s < 10 ? '0' : '') + s;
    }
    window.ChallengeGame = {
        endCard: function (r) {
            var t = clock(Math.max(1, r.seconds | 0)), n = Math.max(0, r.tries | 0);
            return {
                title: 'Grid cleared!',
                result: t + (n === 0 ? ' \u00b7 first try' : ''),
                line: "It is the same Daily the app has today, and a new one comes tomorrow.",
                share: "I cleared today's Color Loader Daily in " + t + (n === 0 ? ', first try' : '') + '. Can you plan it better?'
            };
        }
    };
})();
