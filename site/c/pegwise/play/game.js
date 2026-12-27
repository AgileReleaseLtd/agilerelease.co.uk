/* x-237: Pegwise's words for the shared taster kit's end card (../../_kit/kit.js). The game reports {seconds, guesses, cracked}. */
(function () {
    'use strict';
    function clock(sec) {
        var m = Math.floor(sec / 60), s = sec % 60;
        return m + ':' + (s < 10 ? '0' : '') + s;
    }
    window.ChallengeGame = {
        endCard: function (r) {
            var sec = Math.max(0, r.seconds | 0), n = Math.max(0, r.guesses | 0), g = n + (n === 1 ? ' guess' : ' guesses');
            if (!(r.cracked | 0)) return {
                title: 'Locked out!',
                result: n + ' of ' + n + ' guesses used',
                line: "The code stays hidden, so you can play it again. It is the same Daily Code the app has today, and a new one comes tomorrow.",
                share: "Today's Pegwise Daily Code locked me out. Can you crack it?"
            };
            return {
                title: 'Code cracked!',
                result: g + ' \u00b7 ' + clock(sec),
                line: "It is the same Daily Code the app has today, and a new one comes tomorrow.",
                share: "I cracked today's Pegwise Daily Code in " + g + ' (' + clock(sec) + '). Can you beat it?'
            };
        }
    };
})();
