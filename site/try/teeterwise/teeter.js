/* Teeterwise try page: look at a pile, say "falls" or "stays", then watch the recorded physics replay.
 * Piles and their motion come from piles.js (scripts/try/teeterwise-piles.mjs, planck.js physics, offline).
 * Shared pieces (share link, GA4, end screen, shell) are in ../_engine/engine.js. */
(function () {
  'use strict';
  var TE = window.TryEngine, h = TE.h, PILES = window.TEETER_PILES || [];
  var N = PILES.length, SET = 1;   // SET: bump when the piles change, so old links do not compare different piles
  var INK = '#2b2a3a';
  var VIEW = { x0: -195, x1: 195, top: 290, floor: 46 };   // world px; y up from the floor

  var ctx0 = TE.init({ idea: 'teeterwise', title: 'Teeterwise', check: function (p) {
    if (!p || p.v !== SET || typeof p.m !== 'string' || p.m.length !== N || !/^[01]+$/.test(p.m)) return false;
    return p.s === p.m.split('1').length - 1;
  } });
  var friend = ctx0.challenge ? { score: ctx0.challenge.s, marks: ctx0.challenge.m.split('').map(function (c) { return c === '1'; }) } : null;
  var main = TE.shell(document.getElementById('app'));
  var game = null, started = false, raf = 0;

  /* ------------------------------------------------------------------ drawing */
  function rr(c, x, y, w, hh, r) { c.beginPath(); c.moveTo(x + r, y); c.arcTo(x + w, y, x + w, y + hh, r); c.arcTo(x + w, y + hh, x, y + hh, r); c.arcTo(x, y + hh, x, y, r); c.arcTo(x, y, x + w, y, r); c.closePath(); }
  function paint(c, fill, lw) { c.fillStyle = fill; c.fill(); c.lineWidth = lw || 3; c.strokeStyle = INK; c.stroke(); }
  function line(c, pts, col, lw) { c.beginPath(); c.moveTo(pts[0], pts[1]); for (var i = 2; i < pts.length; i += 2) c.lineTo(pts[i], pts[i + 1]); c.strokeStyle = col || INK; c.lineWidth = lw || 2.5; c.stroke(); }

  var DRAW = {
    crate: function (c, w, hh) {
      rr(c, -w / 2, -hh / 2, w, hh, 5); paint(c, '#dca56b');
      rr(c, -w / 2 + 8, -hh / 2 + 8, w - 16, hh - 16, 2); c.lineWidth = 2.5; c.strokeStyle = '#a8703f'; c.stroke();
      line(c, [-w / 2 + 9, hh / 2 - 9, w / 2 - 9, -hh / 2 + 9], '#a8703f', 4);
    },
    plank: function (c, w, hh) { rr(c, -w / 2, -hh / 2, w, hh, 4); paint(c, '#b07a46'); line(c, [-w / 2 + 14, 0, w / 2 - 40, 0], '#d39a62', 2); },
    books: function (c, w, hh) {
      var cols = ['#3f72d6', '#f2b632', '#3aa45f'], bh = hh / 3;
      for (var i = 0; i < 3; i++) {
        var y = -hh / 2 + i * bh, ww = w - (i === 1 ? 6 : 0), x = -w / 2 + (i === 1 ? 3 : 0);
        rr(c, x, y, ww, bh, 3); paint(c, cols[i], 2.5);
        c.fillStyle = '#fff8e8'; c.fillRect(x + ww - 10, y + 2.5, 7, bh - 5);
      }
    },
    cat: function (c, w, hh) {
      var x0 = -w / 2, y0 = -hh / 2;
      c.beginPath(); c.moveTo(w / 2 - 6, hh / 2 - 6); c.quadraticCurveTo(w / 2 + 8, hh / 2 - 12, w / 2 - 2, y0 + 8); paint(c, 'rgba(0,0,0,0)', 5);
      rr(c, x0 + 10, y0 + 8, w - 16, hh - 8, 12); paint(c, '#9294ac');
      c.beginPath(); c.moveTo(x0 + 4, y0 + 12); c.lineTo(x0 + 8, y0 - 1); c.lineTo(x0 + 16, y0 + 6); c.moveTo(x0 + 18, y0 + 6); c.lineTo(x0 + 26, y0 - 1); c.lineTo(x0 + 28, y0 + 12); paint(c, '#9294ac', 2.5);
      c.beginPath(); c.arc(x0 + 17, y0 + 18, 15, 0, Math.PI * 2); paint(c, '#9294ac');
      c.beginPath(); c.arc(x0 + 11, y0 + 17, 3.5, 0.2, Math.PI - 0.2); c.moveTo(x0 + 26.5, y0 + 17.5); c.arc(x0 + 23, y0 + 17, 3.5, 0.2, Math.PI - 0.2); c.lineWidth = 2; c.strokeStyle = INK; c.stroke();
      line(c, [w / 2 - 30, y0 + 10, w / 2 - 26, y0 + 18], '#6c6e88', 3); line(c, [w / 2 - 20, y0 + 10, w / 2 - 16, y0 + 18], '#6c6e88', 3);
    },
    teapot: function (c, w, hh) {
      c.beginPath(); c.moveTo(-14, 4); c.lineTo(-w / 2, -9); c.lineTo(-w / 2 + 4, -11); c.lineTo(-10, -2); paint(c, '#d6453d', 2.5);
      c.beginPath(); c.arc(16, 3, 9, -1.4, 1.4); c.lineWidth = 4.5; c.strokeStyle = INK; c.stroke();
      c.beginPath(); c.ellipse(1, 5, 19, 14.5, 0, 0, Math.PI * 2); paint(c, '#d6453d');
      c.beginPath(); c.ellipse(1, -10, 10, 3.5, 0, 0, Math.PI * 2); paint(c, '#f0f0f0', 2.5);
      c.beginPath(); c.arc(1, -16, 3.2, 0, Math.PI * 2); paint(c, '#d6453d', 2.5);
      c.beginPath(); c.ellipse(-5, 3, 4, 6, 0.5, 0, Math.PI * 2); c.fillStyle = 'rgba(255,255,255,.45)'; c.fill();
    },
    weight: function (c, w, hh) {
      c.beginPath(); c.moveTo(-w / 2 + 6, -hh / 2); c.lineTo(w / 2 - 6, -hh / 2); c.lineTo(w / 2, hh / 2); c.lineTo(-w / 2, hh / 2); c.closePath(); paint(c, '#3d4052');
      c.fillStyle = '#fff'; c.font = '800 13px system-ui,sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('10 kg', 0, 2);
    },
    pillow: function (c, w, hh) {
      rr(c, -w / 2, -hh / 2, w, hh, 12); paint(c, '#f7c4d6');
      c.setLineDash([4, 4]); rr(c, -w / 2 + 6, -hh / 2 + 5, w - 12, hh - 10, 8); c.lineWidth = 1.5; c.strokeStyle = '#c98aa3'; c.stroke(); c.setLineDash([]);
    },
    ball: function (c, r) {
      c.beginPath(); c.arc(0, 0, r, 0, Math.PI * 2); paint(c, '#ffae2b');
      c.beginPath(); c.arc(0, -r * 1.6, r * 1.45, 0.75, Math.PI - 0.75); c.lineWidth = 3; c.strokeStyle = '#fff'; c.stroke();
      c.beginPath(); c.arc(0, r * 1.6, r * 1.45, Math.PI + 0.75, -0.75); c.stroke();
    },
    jar: function (c, w, hh) {
      rr(c, -w / 2, -hh / 2 + 8, w, hh - 8, 6); paint(c, '#f4c542');
      rr(c, -w / 2 + 2, -hh / 2, w - 4, 10, 3); paint(c, '#b8403a', 2.5);
      rr(c, -w / 2 + 6, -2, w - 12, 14, 2); paint(c, '#fff8e8', 2);
    },
    brick: function (c, w, hh) {
      rr(c, -w / 2, -hh / 2, w, hh, 3); paint(c, '#c8553d');
      for (var y = -hh / 2 + 15; y < hh / 2; y += 15) line(c, [-w / 2 + 2, y, w / 2 - 2, y], '#e9b7a4', 2);
      line(c, [0, -hh / 2 + 2, 0, -hh / 2 + 15, 0, -hh / 2 + 30, 0, -hh / 2 + 30], '#e9b7a4', 2);
      line(c, [-8, -hh / 2 + 15, -8, -hh / 2 + 30], '#e9b7a4', 2); line(c, [8, -hh / 2 + 30, 8, -hh / 2 + 45], '#e9b7a4', 2);
    },
    wedge: function (c, w, hh) { c.beginPath(); c.moveTo(-w / 2, hh / 2); c.lineTo(w / 2, hh / 2); c.lineTo(0, -hh / 2); c.closePath(); paint(c, '#6fa8dc'); }
  };

  function scene(c, W, H, k, floorY, cx) {
    c.fillStyle = '#fff0c9'; c.fillRect(0, 0, W, H);
    c.fillStyle = '#ffe6a8';
    for (var x = cx + 15 * k - 2000; x < W; x += 90 * k) if (x > -40 * k) c.fillRect(x, 0, 30 * k, floorY);
    c.fillStyle = '#c98b50'; c.fillRect(0, floorY, W, H - floorY);
    c.strokeStyle = 'rgba(43,42,58,.22)'; c.lineWidth = 1.5 * k;
    for (var i = -6; i < 8; i++) { var fx = cx + i * 70 * k; c.beginPath(); c.moveTo(fx, floorY); c.lineTo(fx - 30 * k, H); c.stroke(); }
    c.strokeStyle = INK; c.lineWidth = 4 * k; c.beginPath(); c.moveTo(0, floorY); c.lineTo(W, floorY); c.stroke();
  }

  function Stage(holder, pile) {
    var cv = h('canvas', { role: 'img', 'aria-label': 'A pile: ' + pile.name });
    holder.appendChild(cv);
    var c = cv.getContext('2d'), W = 0, H = 0, k = 1;
    function size() {
      var aw = holder.clientWidth, ah = holder.clientHeight;
      var vw = VIEW.x1 - VIEW.x0, vh = VIEW.top + VIEW.floor;
      k = Math.max(0.4, Math.min(aw / vw, ah / vh));
      W = Math.floor(vw * k); H = Math.floor(vh * k);
      var dpr = Math.min(window.devicePixelRatio || 1, 3);
      cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr);
      cv.style.width = W + 'px'; cv.style.height = H + 'px';
      c.setTransform(dpr, 0, 0, dpr, 0, 0);
    }
    function draw(f) {   // f: fractional frame
      var fr = pile.frames, i = Math.max(0, Math.min(fr.length - 1, Math.floor(f))), j = Math.min(fr.length - 1, i + 1), t = Math.min(1, Math.max(0, f - i));
      var floorY = VIEW.top * k, cx = -VIEW.x0 * k;
      scene(c, W, H, k, floorY, cx);
      pile.items.forEach(function (it, b) {
        var A = fr[i][b], B = fr[j][b];
        var x = (A[0] + (B[0] - A[0]) * t) / 10, y = (A[1] + (B[1] - A[1]) * t) / 10, a = (A[2] + (B[2] - A[2]) * t) / 1000;
        c.save(); c.translate(cx + x * k, floorY - y * k); c.rotate(-a); c.scale(k, k);
        c.lineJoin = 'round'; c.lineCap = 'round';
        if (it.r) DRAW[it.k](c, it.r); else DRAW[it.k](c, it.w, it.h);
        c.restore();
      });
    }
    size(); draw(0);
    return { size: size, draw: draw, canvas: cv, frames: pile.frames.length };
  }

  /* ------------------------------------------------------------------ screens */
  function intro() {
    cancelAnimationFrame(raf);
    main.textContent = '';
    var prev = h('div', { class: 'tw-preview' });
    var box = h('section', { class: 'tw-intro' },
      h('div', { class: 'tw-logo' }, h('div', { class: 'tw-mark', 'aria-hidden': 'true', text: '?' }),
        h('div', null, h('h1', { text: 'Teeterwise' }), h('p', { text: 'Will the pile fall? Look, decide, then watch.' }))),
      friend ? h('div', { class: 'tw-friend' }, 'Your friend scored ' + friend.score + ' of ' + N + '.', h('small', { text: 'Same piles. Can you beat them?' })) : null,
      prev,
      h('ul', { class: 'tw-how' },
        h('li', { text: 'Look at the pile. Nothing moves until you answer.' }),
        h('li', { text: 'Tap "It falls" or "It stays".' }),
        h('li', { text: 'Falls = anything touches the floor.' })),
      h('button', { class: 'te-btn te-btn-main', type: 'button', text: friend ? 'Take the challenge' : 'Start', onclick: start }));
    main.appendChild(box);
    var st = Stage(prev, PILES[2] || PILES[0]);
    onResize = function () { st.size(); st.draw(0); };
  }

  function start() {
    if (friend) TE.opened(ctx0.challenge, { friend_score: friend.score });
    TE.ga('try_start', { via_link: friend ? 1 : 0, again: started ? 1 : 0 });
    started = true;
    game = { i: 0, marks: [] };
    round();
  }

  function round() {
    cancelAnimationFrame(raf);
    var pile = PILES[game.i];
    main.textContent = '';
    var dots = h('div', { class: 'tw-dots', 'aria-hidden': 'true' });
    for (var d = 0; d < N; d++) dots.appendChild(h('i', { class: d < game.marks.length ? (game.marks[d] ? 'ok' : 'no') : d === game.i ? 'now' : '' }));
    var title = h('h2', { text: 'Will it fall?' }), sub = h('p', { text: 'Falls = anything touches the floor.' });
    var stage = h('div', { class: 'tw-stage' });
    var act = h('div', { class: 'tw-act' });
    main.appendChild(h('div', { class: 'tw-bar' }, h('b', { text: 'Pile ' + (game.i + 1) }), dots));
    main.appendChild(h('div', { class: 'tw-q' }, title, sub));
    main.appendChild(stage); main.appendChild(act);
    var st = Stage(stage, pile), lastF = 0;
    onResize = function () { st.size(); st.draw(lastF); };

    var bFalls = h('button', { class: 'te-btn tw-falls', type: 'button', text: 'It falls', onclick: function () { answer(true); } });
    var bStays = h('button', { class: 'te-btn tw-stays', type: 'button', text: 'It stays', onclick: function () { answer(false); } });
    act.appendChild(bFalls); act.appendChild(bStays);

    function play(done) {
      var t0 = performance.now();
      cancelAnimationFrame(raf);
      (function tick(now) {
        lastF = (now - t0) / 1000 * 30;
        st.draw(lastF);
        if (lastF < st.frames - 1) raf = requestAnimationFrame(tick); else if (done) done();
      })(t0);
    }

    function answer(saysFalls) {
      if (game.marks.length > game.i) return;
      bFalls.disabled = bStays.disabled = true;
      var ok = saysFalls === pile.falls;
      game.marks.push(ok);
      TE.ga('try_round', { round: game.i + 1, correct: ok ? 1 : 0, answer: saysFalls ? 'falls' : 'stays' });
      title.textContent = '...'; sub.textContent = 'You said: it ' + (saysFalls ? 'falls' : 'stays');
      play(function () {
        title.textContent = pile.falls ? 'It fell!' : 'It stayed!';
        title.className = pile.falls ? 'fell' : 'stayed';
        act.textContent = '';
        var last = game.i === N - 1;
        act.appendChild(h('span', { class: 'tw-verdict ' + (ok ? 'ok' : 'no'), text: ok ? '\u2713 Right!' : '\u2715 Fooled you' }));
        act.appendChild(h('button', { class: 'te-btn te-btn-soft tw-again', type: 'button', text: 'Again', 'aria-label': 'Watch again', onclick: function () { play(); } }));
        var next = h('button', { class: 'te-btn te-btn-main', type: 'button', text: last ? 'Score' : 'Next', onclick: function () { game.i++; if (last) finish(); else round(); } });
        act.appendChild(next);
        next.focus({ preventScroll: true });
      });
    }
  }

  function finish() {
    cancelAnimationFrame(raf); onResize = null;
    var score = game.marks.filter(Boolean).length;
    TE.ga('try_finish', { score: score, via_link: friend ? 1 : 0 });
    var firstWrong = game.marks.indexOf(false);
    TE.end(main, {
      score: score, max: N, marks: game.marks, friend: friend,
      headline: score === N ? 'A perfect eye!' : score >= 8 ? 'A sharp eye.' : score >= 5 ? 'Not bad. The piles are sneaky.' : 'The piles fooled you!',
      note: firstWrong >= 0 ? 'Pile ' + (firstWrong + 1) + ' fooled you.' : null,
      payload: { v: SET, s: score, m: game.marks.map(function (x) { return x ? '1' : '0'; }).join('') },
      shareText: function (s, m) { return 'I got ' + s + ' of ' + m + ' on Teeterwise. Will the pile fall? Your turn:'; },
      onAgain: start
    });
  }

  var onResize = null, rt = 0;
  window.addEventListener('resize', function () { clearTimeout(rt); rt = setTimeout(function () { if (onResize) onResize(); }, 80); });
  if (!N) { main.appendChild(h('p', { class: 'nojs', text: 'Could not load the piles. Please reload the page.' })); return; }
  intro();
})();
