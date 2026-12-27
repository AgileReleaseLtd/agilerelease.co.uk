/* x-232 (owner 27 Dec): per-place links. ?ref=<place> on a challenge page is carried to the next challenge
   page and into every Google Play link as utm_source, so Play Console shows installs per place.
   No cookies, no storage, no analytics: the value lives only in the URL. */
(function () {
  var m = /[?&]ref=([a-z0-9-]{1,24})(?:&|$)/.exec(location.search);
  if (!m) return;
  var ref = m[1];
  function fix() {
    var links = document.querySelectorAll('a[href]');
    for (var i = 0; i < links.length; i++) {
      var a = links[i], h = a.getAttribute('href');
      if (h.indexOf('play.google.com/store/apps/details') !== -1) {
        a.setAttribute('href', h.replace('utm_source%3Dwebsite', 'utm_source%3D' + ref));
      } else if (/^\/c\/[a-z0-9-]+\/(play\/)?$/.test(h)) {
        a.setAttribute('href', h + '?ref=' + ref);
      }
    }
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', fix); else fix();
})();
