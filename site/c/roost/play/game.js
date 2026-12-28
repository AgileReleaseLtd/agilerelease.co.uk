/* x-237: Roost's words for the shared taster kit's end card (../../_kit/kit.js). The game reports {seconds, wrong, help} (the time on the board, the owls put in a wrong place, the Hints and Reveals used). */
(function () {
    'use strict';
    function clock(sec) {
        var m = Math.floor(sec / 60), s = sec % 60;
        return m + ':' + (s < 10 ? '0' : '') + s;
    }
    window.ChallengeGame = {
        utcDay: true,   // the app's Daily changes at 00:00 UTC
        endCard: function (r) {
            var t = clock(Math.max(1, r.seconds | 0)), w = Math.max(0, r.wrong | 0), h = Math.max(0, r.help | 0);
            return {
                title: 'Every owl is home!',
                result: t + (w === 0 ? ' \u00b7 no mistakes' : ''),
                line: 'It is the same Daily puzzle the app has today, and a new one comes tomorrow.',
                share: "I solved today's Roost Daily puzzle in " + t + (w === 0 && h === 0 ? ' with no mistakes and no hints' : '') + '. Can you find every owl faster?'
            };
        }
    };
})();
