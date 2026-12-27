/* x-237: Color by Number's words for the shared taster kit's end card (../../_kit/kit.js). The game reports {seconds, cells, colors, name}. */
(function () {
    'use strict';
    function clock(sec) {
        var m = Math.floor(sec / 60), s = sec % 60;
        return m + ':' + (s < 10 ? '0' : '') + s;
    }
    window.ChallengeGame = {
        endCard: function (r) {
            var sec = Math.max(0, r.seconds | 0);
            var name = typeof r.name === 'string' && r.name ? r.name : '';
            return {
                title: 'Picture done!',
                result: name ? name + ' in ' + clock(sec) : clock(sec),
                line: "You coloured today's Picture of the Day. It is the same picture the app has today, and a new one comes tomorrow.",
                share: "I coloured today's Color by Number picture in " + clock(sec) + '. Can you beat it?'   // no name: a Sunday picture is a mystery
            };
        }
    };
})();
