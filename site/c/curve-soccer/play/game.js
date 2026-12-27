/* x-237: Curve Soccer's words for the shared taster kit's end card (../../_kit/kit.js). The game reports {goals, shots}. */
(function () {
    'use strict';
    window.ChallengeGame = {
        endCard: function (r) {
            var shots = r.shots | 0 || 5;
            var goals = Math.max(0, Math.min(shots, r.goals | 0));
            var title = goals === shots ? 'Perfect Shootout!' : goals >= 3 ? 'Great shooting!' : goals >= 1 ? 'Shootout over!' : 'So close!';
            return {
                title: title,
                result: goals + ' of ' + shots + ' goals',
                line: "That was today's Daily Shootout, the same one the app has today. A new one comes tomorrow, and the app has a whole career of free kicks to curl.",
                share: 'I scored ' + goals + ' of ' + shots + " in today's Curve Soccer Daily Shootout. Can you beat it?"
            };
        }
    };
})();
