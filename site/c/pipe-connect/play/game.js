/* x-237: Pipe Connect's words for the shared taster kit's end card (../../_kit/kit.js). The game reports {seconds, moves, coverage}. */
(function () {
    'use strict';
    function clock(sec) {
        var m = Math.floor(sec / 60), s = sec % 60;
        return m + ':' + (s < 10 ? '0' : '') + s;
    }
    window.ChallengeGame = {
        endCard: function (r) {
            var sec = Math.max(0, r.seconds | 0), fill = Math.max(0, Math.min(100, r.coverage | 0));
            var how = fill >= 100 ? 'and the whole grid filled' : 'with ' + fill + '% of the grid filled';
            return {
                title: 'Connected!',
                result: clock(sec),
                line: 'Every pair joined ' + how + '. It is the same Daily puzzle the app has today, and a new one comes tomorrow.',
                share: "I solved today's Pipe Connect Daily in " + clock(sec) + '. Can you beat it?'
            };
        }
    };
})();
