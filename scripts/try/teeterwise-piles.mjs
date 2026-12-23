// Teeterwise try page: builds site/try/teeterwise/piles.js (the recorded piles) with a real 2D physics engine.
//
//   cd <a folder with node_modules/planck>   (npm i planck@1 there once; never committed)
//   NODE_DEPS=$PWD node ~/workspace/agilerelease.co.uk/scripts/try/teeterwise-piles.mjs
//
// Each pile is simulated here, offline (Box2D via planck.js), and its motion is recorded as frames. The page only
// replays the film, so every player sees the same thing and the answer ("falls" / "stays") is proven by the engine,
// not by hand. Rule shown to players: a pile FALLS when anything that did not start on the floor touches the floor
// (or a bottom object tips over).
import { createRequire } from 'node:module';
import { writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const here = dirname(fileURLToPath(import.meta.url));
const req = createRequire(join(process.env.NODE_DEPS || here, 'x.js'));
const pl = req('planck');

const S = 50;              // px per metre
const HZ = 60, REC = 2;    // physics steps per second; record every 2nd step (30 frames a second)
const GAP = 0.3;           // px between resting objects at the start, so nothing starts overlapped

// kind: size in px (w x h, or r), density, friction
const KIND = {
  crate:  { w: 80, h: 80, d: 1.0 },
  books:  { w: 72, h: 30, d: 1.4 },
  plank:  { w: 240, h: 12, d: 0.8 },
  cat:    { w: 84, h: 34, d: 1.0 },
  teapot: { w: 54, h: 40, d: 1.0 },
  weight: { w: 52, h: 36, d: 9.0 },
  pillow: { w: 76, h: 28, d: 0.08 },
  ball:   { r: 18, d: 0.5 },
  jar:    { w: 32, h: 46, d: 1.2 },
  brick:  { w: 64, h: 24, d: 2.0 },
  wedge:  { w: 64, h: 44, d: 1.2, tri: true },
};

function pile(name, build) {
  const items = [];
  // put an object with its bottom at `bottom` (px above the floor), centre x; returns its top
  const put = (k, x, bottom, o = {}) => {
    const K = KIND[k];
    const w = o.w || K.w, h = o.h || K.h, r = K.r;
    const half = r ? r : h / 2;
    const it = { k, x, y: bottom + half + (bottom > 0 ? GAP : 0), w, h, r, a: o.a || 0 };
    if (o.y != null) it.y = o.y;
    items.push(it);
    return it.y + half;
  };
  build(put);
  return { name, items };
}

const PILES = [
  pile('Teapot tower', put => {
    let t = put('crate', 0, 0);
    t = put('books', 6, t);
    put('teapot', -2, t);
  }),
  pile('Leaning crates', put => {
    let t = put('crate', -40, 0);
    t = put('crate', -8, t);
    put('crate', 26, t);
  }),
  pile('Cat on a plank on a ball', put => {
    let t = put('crate', 0, 0);
    t = put('ball', 0, t);
    const top = put('plank', 6, t);
    put('books', -80, top);
    put('cat', 78, top);
  }),
  pile('Book overhang', put => {
    let t = put('crate', -60, 0);           // crate right edge at x = -20
    t = put('books', -48, t);
    t = put('books', -39, t);
    t = put('books', -25, t);
    put('books', 1, t);
  }),
  pile('Heavy weight, brave cat', put => {
    let t = put('crate', -70, 0);           // crate spans -110..-30
    const top = put('plank', 20, t, { w: 260 });   // plank spans -110..150
    put('weight', -84, top);
    put('cat', 104, top);
  }),
  pile('Soft pillow, brave cat', put => {
    let t = put('crate', -70, 0);
    const top = put('plank', 20, t, { w: 260 });
    put('pillow', -78, top);
    put('cat', 104, top);
  }),
  pile('Plank on a crate', put => {
    const t = put('crate', -40, 0);         // crate spans -80..0, top at 80
    put('books', 108, 0);
    const b2 = put('books', 108, 30.3);     // a two-book step on the right, top ~61
    const top = put('plank', 40, t, { w: 230 });   // plank spans -75..155: tips right onto the books
    put('teapot', 120, top);
    void b2;
  }),
  pile('Book overhang, one more push', put => {
    let t = put('crate', -60, 0);
    t = put('books', -48, t);
    t = put('books', -39, t);
    t = put('books', -25, t);
    put('books', 16, t);
  }),
  pile('Seesaw', put => {
    let t = put('crate', 0, 0);
    t = put('wedge', 0, t);
    const top = put('plank', 0, t - 1.5);
    put('weight', -60, top);
    put('cat', 70, top);
  }),
  pile('Ball and a wall', put => {
    put('jar', -150, 0);
    const t = put('crate', -95, 0);          // crate spans -135..-55, top 80
    put('brick', 140, 0, { w: 40, h: 60 });   // a wall at the far end
    // a ramp from the crate top down to the floor near the wall
    const L = 250, x0 = -100, y0 = 80, x1 = 120, y1 = 6;
    const ang = Math.atan2(y1 - y0, x1 - x0);
    put('plank', (x0 + x1) / 2, 0, { w: L, a: ang, y: (y0 + y1) / 2 + 7 });
    put('ball', -70, 0, { y: 112 });
  }),
];

function simulate(p) {
  const world = new pl.World({ gravity: new pl.Vec2(0, -10) });
  const ground = world.createBody();
  ground.createFixture(new pl.Edge(new pl.Vec2(-20, 0), new pl.Vec2(20, 0)), { friction: 0.7 });
  const bodies = p.items.map(it => {
    const K = KIND[it.k];
    const b = world.createDynamicBody({ position: new pl.Vec2(it.x / S, it.y / S), angle: it.a });
    let shape;
    if (it.r) shape = new pl.Circle(it.r / S);
    else if (K.tri) shape = new pl.Polygon([new pl.Vec2(-it.w / 2 / S, -it.h / 2 / S), new pl.Vec2(it.w / 2 / S, -it.h / 2 / S), new pl.Vec2(0, it.h / 2 / S)]);
    else shape = new pl.Box(it.w / 2 / S, it.h / 2 / S);
    b.createFixture(shape, { density: K.d, friction: it.k === 'ball' ? 0.9 : 0.6, restitution: 0.05 });
    if (it.k === 'ball') { b.setAngularDamping(0.6); }
    return b;
  });
  const base = new Set();
  p.items.forEach((it, i) => { const bottom = it.r ? it.y - it.r : it.y - it.h / 2; if (bottom < 1 && !it.a) base.add(i); if (it.a && Math.abs(it.y - (it.h / 2)) < 60 && it.k === 'plank') base.add(i); });
  const frames = [];
  let fellAt = -1, step = 0;
  const rec = () => frames.push(bodies.map(b => { const q = b.getPosition(); return [Math.round(q.x * S * 10), Math.round(q.y * S * 10), Math.round(b.getAngle() * 1000)]; }));
  rec();
  const MAX = HZ * 7;
  for (step = 1; step <= MAX; step++) {
    world.step(1 / HZ, 10, 8);
    if (step % REC === 0) rec();
    if (fellAt < 0) {
      for (let c = ground.getContactList(); c; c = c.next) {
        if (!c.contact.isTouching()) continue;
        const i = bodies.indexOf(c.other);
        if (i >= 0 && !base.has(i)) { fellAt = step; break; }
      }
      bodies.forEach((b, i) => { if (base.has(i) && p.items[i].k !== 'plank' && Math.abs(b.getAngle() - p.items[i].a) > 0.5 && fellAt < 0) fellAt = step; });
    }
    const asleep = bodies.every(b => !b.isAwake());
    const slow = bodies.every(b => b.getLinearVelocity().length() < 0.02 && Math.abs(b.getAngularVelocity()) < 0.02);
    if (fellAt >= 0 && step - fellAt > HZ * 1.6) break;
    if ((asleep || slow) && step > HZ * 1.0) break;
  }
  // hold the last pose a moment
  for (let i = 0; i < 6; i++) frames.push(frames[frames.length - 1]);
  return { falls: fellAt >= 0, fellFrame: fellAt < 0 ? -1 : Math.floor(fellAt / REC), frames };
}

const out = PILES.map(p => {
  const r = simulate(p);
  console.log(`${p.name.padEnd(32)} ${r.falls ? 'FALLS' : 'stays'}  ${(r.frames.length / 30).toFixed(1)} s`);
  return {
    name: p.name,
    falls: r.falls,
    items: p.items.map(it => it.r ? { k: it.k, r: it.r } : { k: it.k, w: it.w, h: it.h }),
    // frames[f][body] = [x*10, y*10 (px, y up from the floor), angle*1000 (radians)], 30 a second
    frames: r.frames,
  };
});

const target = process.argv[2] || join(here, '..', '..', 'site', 'try', 'teeterwise', 'piles.js');
writeFileSync(target, '// Made by scripts/try/teeterwise-piles.mjs (planck.js physics, recorded). Do not edit by hand.\n'
  + 'window.TEETER_PILES = ' + JSON.stringify(out) + ';\n');
console.log('wrote', target);
