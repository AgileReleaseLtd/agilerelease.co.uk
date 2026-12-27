/* x-237: Word Search's words for the shared taster kit's end card (../../_kit/kit.js). The game reports {seconds, words}. */
(function () {
    'use strict';
    function clock(sec) {
        var m = Math.floor(sec / 60), s = sec % 60;
        return m + ':' + (s < 10 ? '0' : '') + s;
    }
    window.ChallengeGame = {
        endCard: function (r) {
            var sec = Math.max(0, r.seconds | 0);
            return {
                title: 'All words found!',
                result: clock(sec),
                line: 'Every hidden word found. It is the same Daily puzzle the app has today, and a new one comes tomorrow.',
                share: "I found every word in today's Word Search Daily puzzle in " + clock(sec) + '. Can you beat it?'
            };
        }
    };
})();
