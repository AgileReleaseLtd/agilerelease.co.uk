/* x-237: Starbit's words for the shared taster kit's end card (../../_kit/kit.js). The game reports {seconds, rate} (the time played up to the first Moon, the Stardust a second it makes then). */
(function () {
    'use strict';
    function clock(sec) {
        var m = Math.floor(sec / 60), s = sec % 60;
        return m + ':' + (s < 10 ? '0' : '') + s;
    }
    window.ChallengeGame = {
        endCard: function (r) {
            var t = clock(Math.max(1, r.seconds | 0)), n = Math.max(0, r.rate | 0);
            return {
                title: 'Your first Moon!',
                result: 'Created in ' + t,
                line: 'Your galaxy makes ' + n + ' Stardust a second now. This page does not save it. In the app it keeps growing, even while you are away.',
                share: 'I created my first Moon in Starbit in ' + t + '. How fast can you grow a galaxy?'
            };
        }
    };
})();
