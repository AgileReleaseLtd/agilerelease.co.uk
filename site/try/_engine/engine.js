/* Link-play engine for the unlisted /try/<idea>/ pages. Shared by every idea page; see README.md.
 *
 * window.TryEngine:
 *   init({ idea, title, check })   -> { challenge }  reads ?c= (friend's result), validated by check(payload)
 *   ga(name, params)                sends a GA4 event with { idea } added, ONLY if the visitor accepted analytics
 *   link.encode(obj) / link.decode(str) / link.url(obj)   share payload <-> base64url text <-> page URL with ?c=
 *   share({ text, url })            Web Share API, else copy the link; fires try_send; resolves 'share'|'copy'|'shown'|'cancel'
 *   shell(appEl)                    page shell: <main> + footer (idea note, privacy, cookies); returns the <main>
 *   end(main, opts)                 the finish screen (score, ticks, friend's score, Send to a friend, Play again, vote)
 *   h(tag, attrs, ...kids)          tiny DOM helper (no innerHTML, no style attributes: the site CSP forbids them)
 *
 * No cookies, no storage, no personal data. Google Analytics is the site's own (js/consent.js, opt-in banner): events
 * are sent only after the visitor presses Accept; nothing is queued or sent before that.
 */
(function () {
  'use strict';
  var state = { idea: '', title: '', sentOpen: false };

  function h(tag, attrs) {
    var e = document.createElement(tag);
    if (attrs) for (var k in attrs) {
      var v = attrs[k];
      if (v == null || v === false) continue;
      if (k === 'class') e.className = v;
      else if (k === 'text') e.textContent = v;
      else if (k.slice(0, 2) === 'on' && typeof v === 'function') e.addEventListener(k.slice(2), v);
      else e.setAttribute(k, v === true ? '' : v);
    }
    for (var i = 2; i < arguments.length; i++) {
      var c = arguments[i];
      if (c == null || c === false) continue;
      if (Array.isArray(c)) c.forEach(function (x) { if (x != null) e.appendChild(typeof x === 'string' ? document.createTextNode(x) : x); });
      else e.appendChild(typeof c === 'string' ? document.createTextNode(c) : c);
    }
    return e;
  }

  function ga(name, params) {
    if (typeof window.gtag !== 'function') return false;   // no consent (or analytics off): send nothing
    var p = { idea: state.idea };
    if (params) for (var k in params) p[k] = params[k];
    try { window.gtag('event', name, p); return true; } catch (e) { return false; }
  }

  // ---- share link payload: JSON -> UTF-8 -> base64url (no padding) ----
  function encode(obj) {
    var s = unescape(encodeURIComponent(JSON.stringify(obj)));
    return btoa(s).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
  }
  function decode(str) {
    try {
      if (!str || str.length > 600 || !/^[A-Za-z0-9_-]+$/.test(str)) return null;
      var b = str.replace(/-/g, '+').replace(/_/g, '/');
      while (b.length % 4) b += '=';
      return JSON.parse(decodeURIComponent(escape(atob(b))));
    } catch (e) { return null; }
  }
  function url(obj) { return location.origin + location.pathname + (obj ? '?c=' + encode(obj) : ''); }

  function init(o) {
    state.idea = o.idea; state.title = o.title || o.idea;
    var raw = new URLSearchParams(location.search).get('c');
    var payload = raw ? decode(raw) : null;
    var challenge = payload && (!o.check || o.check(payload)) ? payload : null;
    return { challenge: challenge };
  }

  // Call once the visitor has had the chance to answer the cookie banner (on the Start tap), so a friend who opened
  // a link and accepted is counted.
  function opened(challenge, extra) {
    if (!challenge || state.sentOpen) return;
    state.sentOpen = true;
    ga('try_open_shared', extra || {});
  }

  function toast(text) {
    var t = h('div', { class: 'te-toast', role: 'status', text: text });
    document.body.appendChild(t);
    setTimeout(function () { t.classList.add('te-go'); }, 2200);
    setTimeout(function () { if (t.parentNode) t.parentNode.removeChild(t); }, 2800);
  }

  function showLink(text, link) {
    var box = h('div', { class: 'te-sheet', role: 'dialog', 'aria-label': 'Copy this link' });
    var input = h('input', { class: 'te-linkbox', readonly: true, value: link, 'aria-label': 'Link' });
    box.appendChild(h('div', { class: 'te-card' },
      h('b', { text: 'Copy this link and send it' }),
      h('p', { class: 'te-small', text: text }),
      input,
      h('button', { class: 'te-btn te-btn-main', type: 'button', text: 'Done', onclick: function () { box.parentNode.removeChild(box); } })));
    document.body.appendChild(box);
    input.focus(); input.select();
  }

  function share(o) {
    var data = { title: state.title, text: o.text, url: o.url };
    if (navigator.share && (!navigator.canShare || navigator.canShare(data))) {
      return navigator.share(data).then(function () { ga('try_send', { method: 'share' }); return 'share'; },
        function (err) { return err && err.name === 'AbortError' ? 'cancel' : copy(); });
    }
    return copy();
    function copy() {
      var all = o.text + ' ' + o.url;
      var p = navigator.clipboard && navigator.clipboard.writeText ? navigator.clipboard.writeText(all) : Promise.reject();
      return p.then(function () { toast('Link copied. Paste it to a friend.'); ga('try_send', { method: 'copy' }); return 'copy'; },
        function () { showLink(o.text, o.url); ga('try_send', { method: 'shown' }); return 'shown'; });
    }
  }

  function shell(app) {
    var main = h('main', { class: 'te-main' });
    var foot = h('footer', { class: 'te-foot' },
      h('p', { text: 'Just an idea, not a game yet. Nothing to download. Made by Agile Release.' }),
      h('ul', null,
        h('li', null, h('a', { href: '/privacy-policy.html', text: 'Privacy' })),
        h('li', null, h('a', { href: '/cookie-policy.html', text: 'Cookie Policy' }))));
    app.appendChild(main); app.appendChild(foot);
    return main;
  }

  function marksRow(marks, label) {
    return h('div', { class: 'te-marks', 'aria-label': label },
      marks.map(function (ok, i) { return h('span', { class: ok ? 'te-ok' : 'te-no', title: (i + 1) + ': ' + (ok ? 'right' : 'wrong'), text: ok ? '\u2713' : '\u2715' }); }));
  }

  /* opts: { score, max, marks:[bool], friend:{score, marks}|null, headline, note, payload, shareText(score,max),
   *         onAgain, vote:true } */
  function end(main, o) {
    main.textContent = '';
    var vs = '';
    if (o.friend) vs = o.score > o.friend.score ? 'You beat your friend!' : o.score === o.friend.score ? 'A draw with your friend.' : 'Your friend wins this time.';
    var sendBtn = h('button', { class: 'te-btn te-btn-main', type: 'button', text: 'Send to a friend', onclick: function () {
      share({ text: o.shareText(o.score, o.max), url: url(o.payload) });
    } });
    var card = h('section', { class: 'te-end' },
      h('h1', { class: 'te-score', text: o.score + ' of ' + o.max }),
      o.headline ? h('p', { class: 'te-head', text: o.headline }) : null,
      h('p', { class: 'te-rowlabel', text: 'You' }), marksRow(o.marks, 'Your answers'),
      o.friend ? h('p', { class: 'te-rowlabel', text: 'Your friend: ' + o.friend.score + ' of ' + o.max }) : null,
      o.friend && o.friend.marks ? marksRow(o.friend.marks, 'Your friend\u2019s answers') : null,
      vs ? h('p', { class: 'te-vs', text: vs }) : null,
      o.note ? h('p', { class: 'te-small', text: o.note }) : null,
      sendBtn,
      h('p', { class: 'te-small', text: 'Your friend gets the same piles and sees your score. No sign-in.' }),
      h('button', { class: 'te-btn te-btn-soft', type: 'button', text: 'Play again', onclick: o.onAgain }));
    if (o.vote !== false) {
      var vote = h('div', { class: 'te-vote' }, h('p', { text: 'Would you play this as a game?' }));
      var row = h('div', { class: 'te-voterow' });
      [['yes', 'Yes'], ['maybe', 'Maybe'], ['no', 'No']].forEach(function (v) {
        row.appendChild(h('button', { class: 'te-btn te-btn-small', type: 'button', text: v[1], onclick: function () {
          ga('try_vote', { answer: v[0] });
          vote.textContent = ''; vote.appendChild(h('p', { text: 'Thanks!' }));
        } }));
      });
      vote.appendChild(row);
      card.appendChild(vote);
    }
    main.appendChild(card);
    sendBtn.focus({ preventScroll: true });
  }

  window.TryEngine = { init: init, opened: opened, ga: ga, share: share, shell: shell, end: end, h: h, toast: toast,
    link: { encode: encode, decode: decode, url: url } };
})();
