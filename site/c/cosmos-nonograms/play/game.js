/* x-237: Cosmos Nonograms's words for the shared taster kit's end card (../../_kit/kit.js). The game reports {seconds, wrong, help} (the time on the board, the cells filled by mistake, the Hints and Fixes used). */
(function () {
    'use strict';
    function clock(sec) {
        var m = Math.floor(sec / 60), s = sec % 60;
        return m + ':' + (s < 10 ? '0' : '') + s;
    }
    window.ChallengeGame = {
        endCard: function (r) {
            var t = clock(Math.max(1, r.seconds | 0)), w = Math.max(0, r.wrong | 0), h = Math.max(0, r.help | 0);
            var clean = w === 0 && h === 0;
            return {
                title: 'Daily solved!',
                result: t + (w === 0 ? ' \u00b7 no mistakes' : ''),
                line: 'It is the same Daily Puzzle the app has today, and a new one comes tomorrow. The levels in the app draw pictures.',
                share: "I solved today's Cosmos Nonograms Daily Puzzle in " + t + (clean ? ' with no mistakes and no hints' : '') + '. Can you read the clues faster?'
            };
        }
    };
})();
