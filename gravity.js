// A small physics world for round tokens: gravity, walls, bumping and throwing.
(function (root) {
  const G = 0.5, BOUNCE = 0.35, MAX = 38;

  // Moves everything one frame. b = { x, y, vx, vy, r, a, held }
  function step(bodies, W, H) {
    for (let s = 0; s < 3; s++) {
      for (const b of bodies) {
        if (b.held) continue;
        b.vy += G / 3;
        b.x += b.vx / 3; b.y += b.vy / 3; b.a += b.vx / 3 / b.r;
      }
      for (let pass = 0; pass < 4; pass++) {
        for (let i = 0; i < bodies.length; i++) for (let j = i + 1; j < bodies.length; j++) bump(bodies[i], bodies[j]);
        for (const b of bodies) walls(b, W, H);
      }
    }
    for (const b of bodies) if (!b.held) { b.vx *= 0.99; if (b.y + b.r > H - 1) b.vx *= 0.96; }
  }
  function walls(b, W, H) {
    if (b.x < b.r) { b.x = b.r; if (b.vx < 0) b.vx *= -BOUNCE; }
    if (b.x > W - b.r) { b.x = W - b.r; if (b.vx > 0) b.vx *= -BOUNCE; }
    if (b.y > H - b.r) { b.y = H - b.r; if (b.vy > 0) b.vy = b.vy > 1.5 ? -b.vy * BOUNCE : 0; }
  }
  function bump(a, b) {
    let dx = b.x - a.x, dy = b.y - a.y, d = Math.hypot(dx, dy);
    const min = a.r + b.r;
    if (d >= min) return;
    if (d < 0.01) { dx = 0.01; dy = 0; d = 0.01; }
    const nx = dx / d, ny = dy / d, over = min - d;
    const wa = a.held ? 0 : 1 / (a.r * a.r), wb = b.held ? 0 : 1 / (b.r * b.r), sum = wa + wb;
    if (!sum) return;
    a.x -= nx * over * wa / sum; a.y -= ny * over * wa / sum;
    b.x += nx * over * wb / sum; b.y += ny * over * wb / sum;
    const speed = (b.vx - a.vx) * nx + (b.vy - a.vy) * ny;
    if (speed >= 0) return;
    const push = -(1 + (speed < -1.5 ? BOUNCE : 0)) * speed / sum;
    a.vx -= push * wa * nx; a.vy -= push * wa * ny;
    b.vx += push * wb * nx; b.vy += push * wb * ny;
  }

  function create(box) {
    let bodies = [], frame = 0, quiet = 0, last = 0;
    const calm = () => matchMedia('(prefers-reduced-motion: reduce)').matches;

    function draw() {
      for (const b of bodies) {
        b.node.style.transform = `translate(${b.x - b.r}px, ${b.y - b.r}px)`;
        b.node.style.setProperty('--turn', b.a + 'rad');
      }
    }
    function tick(now) {
      frame = requestAnimationFrame(tick);
      // Same speed on 60 Hz and 120 Hz screens.
      if (now - last < 14) return;
      last = now;
      const before = bodies.map(b => [b.x, b.y]);
      for (const b of bodies) if (b.held) {
        b.vx = Math.max(-MAX, Math.min(MAX, b.tx - b.x)); b.vy = Math.max(-MAX, Math.min(MAX, b.ty - b.y));
        b.x += b.vx; b.y += b.vy; b.a += b.vx / b.r;
      }
      step(bodies, box.clientWidth, box.clientHeight);
      draw();
      const still = bodies.every((b, i) => !b.held && Math.hypot(b.x - before[i][0], b.y - before[i][1]) < 0.15);
      quiet = still ? quiet + 1 : 0;
      if (quiet > 40) stop();
    }
    function wake() { quiet = 0; if (!frame && bodies.length && !calm()) frame = requestAnimationFrame(tick); }
    function stop() { cancelAnimationFrame(frame); frame = 0; }

    function hold(b) {
      let sx, sy, ox, oy, moved = false;
      const at = e => { const r = box.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top]; };
      b.node.addEventListener('pointerdown', e => {
        if (e.button || calm()) return;
        [sx, sy] = at(e); ox = b.x - sx; oy = b.y - sy; moved = false;
        b.tx = b.x; b.ty = b.y; b.down = true;
      });
      b.node.addEventListener('pointermove', e => {
        if (!b.down) return;
        const [x, y] = at(e);
        if (!moved && Math.hypot(x - sx, y - sy) > 6) { moved = true; b.held = true; b.node.setPointerCapture(e.pointerId); b.node.classList.add('held'); wake(); }
        if (moved) { b.tx = Math.max(b.r, Math.min(box.clientWidth - b.r, x + ox)); b.ty = Math.min(box.clientHeight - b.r, y + oy); }
      });
      const drop = () => { b.down = b.held = false; b.node.classList.remove('held'); wake(); };
      for (const type of ['pointerup', 'pointercancel', 'lostpointercapture']) b.node.addEventListener(type, () => { if (b.down) drop(); });
      b.node.addEventListener('pointerleave', () => { if (!moved) b.down = false; });
      // Throwing a token should not also open it.
      b.node.addEventListener('click', e => { if (moved) { e.preventDefault(); e.stopImmediatePropagation(); moved = false; } }, true);
    }

    return {
      // items: [{ node, r }]
      fill(items) {
        stop();
        const W = box.clientWidth;
        bodies = items.map(({ node, r }, i) => ({
          node, r, a: 0, vx: (Math.random() - 0.5) * 5, vy: 0, held: false, down: false,
          x: r + Math.random() * Math.max(1, W - 2 * r), y: -r - i * r * 1.1
        }));
        for (const b of bodies) { b.node.style.width = b.node.style.height = b.r * 2 + 'px'; hold(b); }
        box.replaceChildren(...bodies.map(b => b.node));
        box.classList.toggle('calm', calm());
        if (!calm()) { draw(); wake(); }
      },
      clear() { stop(); bodies = []; box.replaceChildren(); }
    };
  }
  const api = { step, create };
  if (typeof module !== 'undefined') module.exports = api; else root.Gravity = api;
})(this);
