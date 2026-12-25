// Letter portal: fly through the "o" in Role Call to whatever is behind it.
(function (root) {
  const NS = 'http://www.w3.org/2000/svg';
  const make = (tag, attrs, text) => { const n = document.createElementNS(NS, tag); for (const k in attrs) n.setAttribute(k, attrs[k]); if (text) n.textContent = text; return n; };
  // A tall rounded "o", centred on 0,0 so the zoom always goes through the middle.
  const o = (w, h) => `M${-w} ${-(h - w)}A${w} ${w} 0 0 1 ${w} ${-(h - w)}V${h - w}A${w} ${w} 0 0 1 ${-w} ${h - w}Z`;
  let busy = false;

  root.portal = async function (change) {
    if (busy || matchMedia('(prefers-reduced-motion: reduce)').matches || !document.body.animate) return change();
    busy = true;
    const veil = document.createElement('div');
    veil.className = 'portal'; veil.setAttribute('aria-hidden', 'true');
    const svg = make('svg', { viewBox: '-330 -200 660 400' }), g = make('g', {});
    g.append(
      make('path', { class: 'wall', 'fill-rule': 'evenodd', d: 'M-9000 -9000H9000V9000H-9000Z' + o(27, 44) }),
      make('path', { class: 'ring', 'fill-rule': 'evenodd', d: o(50, 67) + o(27, 44) }),
      make('text', { x: -60, y: 66, 'text-anchor': 'end' }, 'R'),
      make('text', { x: 60, y: 66 }, 'le Call'));
    svg.append(g); veil.append(svg); document.body.append(veil);
    let changed = false;
    const swap = () => { if (!changed) { changed = true; change(); } };
    const limit = ms => new Promise(r => setTimeout(r, ms));
    try {
      await Promise.race([veil.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 160, fill: 'forwards' }).finished, limit(400)]);
      swap();
      const zoom = g.animate([{ transform: 'scale(1)' }, { transform: 'scale(1.15)', offset: 0.25, easing: 'cubic-bezier(.7,0,.6,1)' }, { transform: 'scale(60)' }], { duration: 1150, fill: 'forwards' });
      await Promise.race([zoom.finished, limit(1800)]);
    } finally { swap(); veil.remove(); busy = false; }
  };
})(window);
