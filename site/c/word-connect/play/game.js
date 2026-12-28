/* x-237: Word Connect's words for the shared taster kit's end card (../../_kit/kit.js). The game reports {stars, seconds, levels} (the stars and the time of the levels played here, how many they were). */
(function () {
    'use strict';
    function clock(sec) {
        var m = Math.floor(sec / 60), s = sec % 60;
        return m + ':' + (s < 10 ? '0' : '') + s;
    }
    window.ChallengeGame = {
        endCard: function (r) {
            var t = clock(Math.max(1, r.seconds | 0)), n = Math.max(0, r.stars | 0);
            return {
                title: 'You solved them all!',
                result: n + ' stars \u00b7 ' + t,
                line: 'Those were the first levels. In the app the wheels get bigger and the crosswords fuller.',
                share: 'I solved the first Word Connect levels in ' + t + ' with ' + n + ' stars. Can you find the words faster?'
            };
        }
    };
})();
