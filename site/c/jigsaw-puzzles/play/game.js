/* x-237: Jigsaw Puzzles's words for the shared taster kit's end card (../../_kit/kit.js). The game reports {seconds, hints, picture} (the time on the board, the Hints used, the name of the picture). */
(function () {
    'use strict';
    function clock(sec) {
        var m = Math.floor(sec / 60), s = sec % 60;
        return m + ':' + (s < 10 ? '0' : '') + s;
    }
    window.ChallengeGame = {
        endCard: function (r) {
            var t = clock(Math.max(1, r.seconds | 0)), h = Math.max(0, r.hints | 0);
            return {
                title: 'Picture finished!',
                result: (r.picture ? r.picture + ' \u00b7 ' : '') + t,
                line: 'It is the same Daily picture the app has today, and a new one comes tomorrow. In the app you also pick the picture and how many pieces to cut it into.',
                share: "I finished today's Daily jigsaw in " + t + (h === 0 ? ' without a hint' : '') + '. Can you beat my time?'
            };
        }
    };
})();
