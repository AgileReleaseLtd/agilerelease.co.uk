/* x-237: Killer Sudoku's words for the shared taster kit's end card (../../_kit/kit.js). The game reports {seconds, mistakes}. */
(function () {
    'use strict';
    function clock(sec) {
        var m = Math.floor(sec / 60), s = sec % 60;
        return m + ':' + (s < 10 ? '0' : '') + s;
    }
    window.ChallengeGame = {
        endCard: function (r) {
            var sec = Math.max(0, r.seconds | 0), miss = Math.max(0, r.mistakes | 0);
            var how = miss === 0 ? 'with no mistakes' : (miss === 1 ? 'with one mistake' : 'with ' + miss + ' mistakes');
            return {
                title: 'Solved!',
                result: clock(sec),
                line: 'Every cage adds up, ' + how + '. It is the Daily the app gives a new player today, and a new one comes tomorrow.',
                share: "I solved today's Killer Sudoku Daily in " + clock(sec) + ' ' + how + '. Can you beat it?'
            };
        }
    };
})();
