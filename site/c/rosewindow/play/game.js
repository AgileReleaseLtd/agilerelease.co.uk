/* x-237: Rosewindow's words for the shared taster kit's end card (../../_kit/kit.js). The game reports {seconds, taps}. */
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
                title: 'Window lit!',
                result: clock(sec),
                line: "Every pane glows in its own colour. It is the same Daily Window the app has today, and a new one comes tomorrow.",
                share: "I lit today's Rosewindow Daily Window in " + clock(sec) + '. Can you beat it?'
            };
        }
    };
})();
