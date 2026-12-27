/* x-237: Sneakwit's words for the shared taster kit's end card (../../_kit/kit.js). The game reports {seconds, tricks}. */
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
                title: 'You found the tricks!',
                result: clock(sec),
                line: "That was only the gentle start. In the app the tricks get sneakier, and some want you to tilt, flip or shake the phone.",
                share: 'I found the first Sneakwit tricks in ' + clock(sec) + '. Can you?'
            };
        }
    };
})();
