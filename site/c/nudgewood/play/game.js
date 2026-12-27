/* x-237: Nudgewood's words for the shared taster kit's end card (../../_kit/kit.js). The game reports {seconds, moves}. */
(function () {
    'use strict';
    function clock(sec) {
        var m = Math.floor(sec / 60), s = sec % 60;
        return m + ':' + (s < 10 ? '0' : '') + s;
    }
    window.ChallengeGame = {
        endCard: function (r) {
            var sec = Math.max(0, r.seconds | 0), moves = Math.max(0, r.moves | 0);
            return {
                title: 'Gold crate out!',
                result: moves + (moves === 1 ? ' move' : ' moves') + ' \u00b7 ' + clock(sec),
                line: "That was only the warm-up. In the app the trays get trickier, with logs, pegs and slippery ice.",
                share: 'I freed the gold crates in the first Nudgewood trays in ' + moves + (moves === 1 ? ' move' : ' moves') + '. Can you beat it?'
            };
        }
    };
})();
