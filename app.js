const DATA = window.ROLE_CALL;
const $ = id => document.getElementById(id);

// Short code, floor name, and the real-world titles people type.
const INFO = {
  'Digital marketing specialist': ['DIGI', 'Digital marketing', 'seo specialist, sem, performance marketer, growth marketer, ppc, google ads, digital marketer, digital marketing manager, email marketing'],
  'Brand / marketing executive': ['BRND', 'Brand and marketing', 'brand manager, marketing manager, assistant brand manager, marketing associate, trade marketing, market research, category marketing, marketer, marketing'],
  'Social media executive': ['SOCL', 'Social media', 'social media manager, social media strategist, community manager, influencer marketing, content creator, instagram manager'],
  'Advertising executive': ['ADVT', 'Advertising', 'account executive agency, media planner, media buyer, client servicing, ad agency, account planner'],
  'PR / communications executive': ['PRCO', 'PR and comms', 'public relations, corporate communications, publicist, media relations, artist publicist, communications manager'],
  'UI/UX designer': ['UIUX', 'UI/UX design', 'ux designer, ui designer, product designer, interaction designer, ux researcher, web designer'],
  'Graphic designer': ['GRPH', 'Graphic design', 'visual designer, illustrator, art director, packaging artist, brand designer, creative designer, creative director'],
  'Fashion designer': ['FASH', 'Fashion design', 'apparel designer, textile designer, garment designer, stylist, costume designer, fashion stylist'],
  'Industrial / product designer': ['INDL', 'Industrial design', 'industrial designer, furniture designer, packaging designer, physical product designer'],
  'E-commerce executive': ['ECOM', 'E-commerce', 'ecommerce manager, marketplace manager, online seller, amazon executive, d2c manager, online merchant'],
  'Retail store associate': ['RETL', 'Retail store', 'store associate, sales associate, shop assistant, fashion consultant, cashier, store staff, store manager'],
  'Retail buyer / merchandiser': ['BUYR', 'Buying and merchandising', 'fashion buyer, buyer, visual merchandiser, category manager, fashion merchandiser, retail planner, merchandiser'],
  'Sales / key account manager': ['SALE', 'Sales and accounts', 'sales manager, key account manager, relationship manager, business development, account manager, area sales manager'],
  'Supply chain specialist': ['SPLY', 'Supply chain', 'logistics manager, procurement, inventory manager, warehouse manager, sourcing, demand planner'],
  'Project manager': ['PROJ', 'Project management', 'design project manager, creative project manager, program manager, project coordinator, producer, scrum master, delivery manager, design manager, studio manager'],
  'Product manager': ['PROD', 'Product management', 'associate product manager, product owner, apm, technical product manager'],
  'Event manager': ['EVNT', 'Events', 'event planner, concert promoter, tour manager, live events, festival manager, event coordinator, wedding planner'],
  'Musician / performer': ['MUSI', 'Music performance', 'singer, artist, dj, music producer, band, vocalist, performer, composer'],
  'Video editor': ['VIDE', 'Video editing', 'motion designer, motion graphics, film editor, videographer, reels editor, animator'],
  'Content writer / copywriter': ['WRTR', 'Content writing', 'copywriter, writer, editor, content strategist, journalist, music journalist, scriptwriter, author, blogger']
};

const PITS = {
  'Star': 'Hiring is ahead of the market, and there are plenty of openings.',
  'Rising Bet': 'Hiring is ahead of the market, but there are fewer openings to go round.',
  'Steady Earner': 'There are plenty of openings, though hiring is behind the market.',
  'Specialise': 'Openings are fewer and hiring is behind the market. A clear niche helps you stand out.',
  'No growth data': 'No Indian tracker reports growth for this role, so we haven’t placed it.'
};
const MOVES = {
  'Go deeper': 'Same field, skills you mostly have',
  'Switch field': 'New field, skills you mostly have',
  'Upskill': 'Same field, new skills to learn',
  'Reinvent': 'New field, new skills to learn'
};

const roles = DATA.roles.map((r, i) => {
  const [code, short, aliases] = INFO[r.name];
  return { ...r, i, code, short, aliases: aliases.split(', '), position: Score.position(r, DATA.rules) };
});
const slug = r => r.code.toLowerCase();
const num = n => n.toLocaleString('en-IN');
const FIELDS = [...new Set(roles.map(r => r.field))].map(name => ({ name, roles: roles.filter(r => r.field === name) }));
let typedTitle = '', showAll = false, currentRole = null;

// Build elements with text only, so nothing typed by a visitor is ever run as code.
function el(tag, attrs = {}, ...kids) {
  const n = document.createElement(tag);
  for (const [k, v] of Object.entries(attrs)) {
    if (k === 'class') n.className = v;
    else if (k === 'on') for (const [e, f] of Object.entries(v)) n.addEventListener(e, f);
    else if (v !== false && v != null) n.setAttribute(k, v === true ? '' : v);
  }
  n.append(...kids.flat().filter(k => k != null && k !== ''));
  return n;
}

/* ---------- Search ---------- */
const clean = s => s.toLowerCase().replace(/[^a-z0-9 ]+/g, ' ').replace(/\s+/g, ' ').trim();
const FILLER = new Set(['manager', 'executive', 'specialist', 'senior', 'junior', 'sr', 'jr', 'intern', 'assistant', 'associate', 'lead', 'head', 'of', 'and', 'the', 'a', 'in', 'at', 'for']);

// Allows a small typo in longer words, such as "desinger".
function typo(a, b) {
  if (a.length < 5 || Math.abs(a.length - b.length) > 1) return false;
  let prev = [...Array(b.length + 1).keys()];
  for (let i = 1; i <= a.length; i++) {
    const row = [i];
    for (let j = 1; j <= b.length; j++) row[j] = Math.min(prev[j] + 1, row[j - 1] + 1, prev[j - 1] + (a[i - 1] !== b[j - 1]));
    prev = row;
  }
  return prev[b.length] <= (a.length < 8 ? 1 : 2);
}
function score(query, title) {
  const q = clean(query), t = clean(title);
  const words = q.split(' ');
  // "Manager" or "senior executive" alone says nothing about the job.
  if (!q || words.every(w => FILLER.has(w))) return 0;
  if (q === t) return 100;
  if (t.startsWith(q + ' ')) return 90;
  if (t.startsWith(q)) return 75;
  if ((' ' + t + ' ').includes(' ' + q + ' ')) return 70;
  const tw = t.split(' ');
  let hit = 0, total = 0;
  for (const w of words) {
    const weight = FILLER.has(w) ? 0.25 : 1;
    total += weight;
    if (tw.some(x => x === w || (w.length > 3 && x.startsWith(w)) || typo(w, x))) hit += weight;
  }
  return 65 * hit / total;
}
function find(query) {
  return roles.map(role => {
    let best = { role, s: score(query, role.name), via: null };
    const short = score(query, role.short);
    if (short > best.s) best = { role, s: short, via: null };
    for (const a of role.aliases) {
      const s = score(query, a);
      if (s > best.s) best = { role, s, via: a };
    }
    return best;
  }).filter(m => m.s >= 54).sort((a, b) => b.s - a.s || !!a.via - !!b.via || b.role.openings - a.role.openings).slice(0, 6);
}

// The list under the search box holds fields, roles, or a way back.
let items = [], active = -1, browsing = null;
const count = n => `${n} role${n === 1 ? '' : 's'}`;
const fieldItems = () => FIELDS.map(field => ({ field }));

function listFor(query) {
  if (!query) return browsing ? [{ back: true }, ...browsing.roles.map(role => ({ role }))] : fieldItems();
  const q = clean(query);
  const fields = q.length > 2 ? FIELDS.filter(f => clean(f.name).split(' ').some(w => w.startsWith(q))) : [];
  const found = find(query);
  return found.length || fields.length ? [...fields.map(field => ({ field })), ...found] : fieldItems();
}
function showOptions() {
  const typed = $('q').value.trim();
  if (typed) browsing = null;
  items = listFor(typed);
  active = -1;
  const nothing = clean(typed).length > 2 && !items.some(m => m.role) && !FIELDS.some(f => clean(f.name).includes(clean(typed)));
  const vague = clean(typed) && clean(typed).split(' ').every(w => FILLER.has(w));
  $('message').textContent = !nothing ? '' : vague
    ? `“${typed}” fits lots of jobs. Add what kind, or pick a field.`
    : `We don’t cover “${typed}” yet. Pick a field to see the roles we have.`;
  $('options').replaceChildren(...items.map((m, i) => el('li', {
    role: 'option', id: 'opt-' + i, 'aria-selected': 'false', class: m.role ? null : 'folder',
    on: { mousedown: e => e.preventDefault(), click: () => pick(m) }
  }, el('span', {}, m.back ? 'Back to all fields' : m.role ? m.role.name : m.field.name),
     m.via ? el('span', { class: 'via' }, 'includes ' + m.via) : m.field ? el('span', { class: 'via' }, count(m.field.roles.length)) : null)));
  $('options').hidden = false;
  $('options').scrollTop = 0;
  $('q').setAttribute('aria-expanded', 'true');
  $('q').removeAttribute('aria-activedescendant');
}
function closeOptions() {
  $('options').hidden = true; active = -1;
  $('q').setAttribute('aria-expanded', 'false');
  $('q').removeAttribute('aria-activedescendant');
}
function highlight(i) {
  active = (i + items.length) % items.length;
  [...$('options').children].forEach((li, n) => li.setAttribute('aria-selected', String(n === active)));
  $('q').setAttribute('aria-activedescendant', 'opt-' + active);
  $('options').children[active].scrollIntoView({ block: 'nearest' });
}
function pick(item) {
  if (item.role) {
    const typed = $('q').value.trim();
    // Say so when the title someone typed is only the closest match.
    typedTitle = !typed || [item.role.name, item.role.short].some(n => clean(n) === clean(typed)) ? '' : typed;
    browsing = null;
    closeOptions();
    $('message').textContent = '';
    $('q').blur();
    return portal(() => open(item.role));
  }
  browsing = item.back ? null : item.field;
  $('q').value = '';
  showOptions();
}
$('cover').textContent = `Covers ${roles.length} roles in ${FIELDS.length} fields: ${FIELDS.map(f => f.name.toLowerCase()).join('; ')}.`;
$('q').addEventListener('input', showOptions);
$('q').addEventListener('focus', showOptions);
$('q').addEventListener('click', () => { if ($('options').hidden) showOptions(); });
$('q').addEventListener('blur', () => { closeOptions(); browsing = null; });
$('q').addEventListener('keydown', e => {
  if (e.key === 'Escape') return closeOptions();
  if (e.key !== 'ArrowDown' && e.key !== 'ArrowUp') return;
  e.preventDefault();
  if ($('options').hidden) showOptions();
  highlight(e.key === 'ArrowDown' ? active + 1 : active < 0 ? items.length - 1 : active - 1);
});
$('search').addEventListener('submit', e => {
  e.preventDefault();
  if (active >= 0) return pick(items[active]);
  const typed = $('q').value.trim();
  $('q').focus();
  showOptions();
  if (typed && !$('message').textContent) return pick(items[0]);
  if (!typed) $('message').textContent = 'Type a job title, or pick a field from the list.';
});

/* ---------- Gravity: fields fall in first, roles only when a field is opened ---------- */
const world = Gravity.create($('arena'));
let openField = null, arenaWidth = 0;

function token(label, sub, i, onPick) {
  const petals = 9 + i * 2;
  let d = '';
  for (let a = 0; a <= 360; a += 3) {
    const t = a * Math.PI / 180, rad = 94 + 4 * Math.sin(petals * 2 * t);
    d += (a ? 'L' : 'M') + (rad * Math.cos(t)).toFixed(1) + ' ' + (rad * Math.sin(t)).toFixed(1);
  }
  const NS = 'http://www.w3.org/2000/svg', svg = document.createElementNS(NS, 'svg');
  svg.setAttribute('viewBox', '-100 -100 200 200'); svg.setAttribute('aria-hidden', 'true');
  for (const [cls, scale] of [['disc', 1], ['edge', 0.93], ['edge', 0.86]]) {
    const p = document.createElementNS(NS, 'path');
    p.setAttribute('d', d + 'Z'); p.setAttribute('class', cls); p.setAttribute('transform', `scale(${scale}) rotate(${scale === 0.86 ? 180 / petals / 2 : 0})`);
    svg.append(p);
  }
  return el('button', { type: 'button', class: 'token', 'data-tone': i % 5, on: { click: onPick } }, svg,
    el('span', { class: 'token-text' }, el('strong', {}, label), sub ? el('span', {}, sub) : null));
}
function fillArena(field = null) {
  openField = field;
  arenaWidth = $('arena').clientWidth;
  if (!arenaWidth) return;
  const list = field ? field.roles : FIELDS;
  const r = Math.round(Math.max(56, Math.min(field ? 88 : 98, arenaWidth / 9)));
  $('drop-title').textContent = field ? field.name : 'Or pick a field';
  $('all-fields').hidden = !field;
  world.fill(list.map((x, i) => ({
    r,
    node: field
      ? token(x.short, '', FIELDS.indexOf(field) + i, () => { typedTitle = ''; $('q').value = ''; $('message').textContent = ''; portal(() => open(x)); })
      : token(x.name, count(x.roles.length), i, e => { fillArena(x); if (e.detail === 0) $('arena').querySelector('button').focus({ preventScroll: true }); })
  })));
}
$('all-fields').addEventListener('click', () => { fillArena(); $('arena').querySelector('button').focus({ preventScroll: true }); });
new ResizeObserver(() => {
  const w = $('arena').clientWidth;
  if (w && Math.abs(w - arenaWidth) > 40) fillArena(openField);
}).observe($('arena'));

/* ---------- Market floor: only your role, until you ask for the rest ---------- */
function drawFloor() {
  const most = Math.max(...roles.map(r => r.openings));
  $('pits').replaceChildren(...Object.keys(PITS).map(name => {
    const list = roles.filter(r => r.position === name && (showAll || r === currentRole)).sort((a, b) => b.openings - a.openings);
    if (name === 'No growth data' && !list.length) return null;
    const title = name === 'No growth data' ? 'Unlisted' : name;
    const sub = { 'Star': 'Ahead of the market', 'Rising Bet': 'Ahead of the market', 'Steady Earner': 'Behind the market', 'Specialise': 'Behind the market', 'No growth data': 'No growth figure found' }[name];
    return el('section', { class: 'pit', 'data-pit': name },
      el('h3', {}, title), el('p', {}, sub),
      el('ul', {}, list.map(r => el('li', {}, el('button', {
        type: 'button', style: `--fill:${Math.max(2, r.openings / most * 100)}%`,
        'aria-current': r === currentRole ? 'true' : null,
        'aria-label': `${r.name}, about ${num(r.openings)} openings`,
        on: { click: () => { typedTitle = ''; $('q').value = ''; open(r); } }
      }, el('span', {}, r.short), el('span', { class: 'count' }, num(r.openings)))))));
  }).filter(Boolean));
  $('reveal').textContent = showAll ? 'Hide the other roles' : 'Show the other roles';
  $('reveal').setAttribute('aria-expanded', String(showAll));
}
$('reveal').addEventListener('click', () => { showAll = !showAll; drawFloor(); });

/* ---------- Seal: more rings means more confidence ---------- */
function seal(role) {
  const NS = 'http://www.w3.org/2000/svg';
  const svg = document.createElementNS(NS, 'svg');
  svg.setAttribute('viewBox', '-100 -100 200 200');
  svg.setAttribute('aria-hidden', 'true');
  const rings = { High: 14, Medium: 7, Low: 2 }[role.confidence];
  const petals = 7 + role.i % 8;
  for (let k = 0; k < rings; k++) {
    const base = 74 - k * (44 / Math.max(rings, 7)), wave = 9 + (k % 3) * 4, shift = k * Math.PI / rings;
    let d = '';
    for (let a = 0; a <= 360; a += 2) {
      const t = a * Math.PI / 180;
      const rad = base + wave * Math.sin(petals * t + shift) + 4 * Math.sin(petals * 2 * t - shift);
      d += (a ? 'L' : 'M') + (rad * Math.cos(t)).toFixed(1) + ' ' + (rad * Math.sin(t)).toFixed(1);
    }
    const p = document.createElementNS(NS, 'path');
    p.setAttribute('d', d + 'Z');
    p.setAttribute('class', k % 2 ? 'b' : 'a');
    if (role.confidence === 'Low') p.setAttribute('stroke-dasharray', '3 4');
    svg.append(p);
  }
  return svg;
}

/* ---------- Certificate ---------- */
const points = g => Math.round(Math.abs(g) * 100);
const plural = (n, w) => `${n} ${w}${n === 1 ? '' : 's'}`;

function growthText(r) {
  if (r.growth === null) return ['Unknown', 'We found no reliable Indian figure for this role.'];
  const p = points(r.growth);
  const src = r.basis.startsWith('foundit') ? 'foundit, June 2026' : 'Naukri, October to November 2026';
  const what = r.basis.replace(/^(foundit|Naukri): /, '').replace(' (industry)', '');
  const scope = r.basis.includes('(industry)') ? 'industry' : 'job family';
  const yoy = `${r.yoy < 0 ? 'down' : 'up'} ${points(r.yoy)}%`, mk = `${r.market < 0 ? 'down' : 'up'} ${points(r.market)}%`;
  return [p === 0 ? 'Level with the market' : `${plural(p, 'point')} ${r.growth > 0 ? 'ahead' : 'behind'}`,
    `Hiring in the ${what} ${scope} is ${yoy} in a year. The whole market is ${mk}. (${src})`];
}
function doubts(r) {
  const out = [];
  if (r.growth === null) out.push('There’s no growth figure, so this role isn’t placed.');
  if (r.adsRead < DATA.rules['Few listings checked: below']) out.push(`We found only ${plural(r.adsRead, 'matching ad')} to read.`);
  if (r.agree === 'No') out.push(`A second tracker disagrees: ${r.secondBasis.replace(/^(Naukri|foundit):? /, (m, a) => a + ' has ')} ${plural(points(r.second), 'point')} ${r.second < 0 ? 'behind' : 'ahead of'} its market.`);
  if (r.agree === 'Not checked' && r.growth !== null) out.push('We had no second tracker to check the growth figure against.');
  if (r.fit === 'Proxy') out.push('The growth figure is a stand-in, not a direct match for this role.');
  if (r.close.includes('growth')) out.push('Growth is almost level with the market, so the position could easily change.');
  if (r.close.includes('openings')) out.push('Openings are close to the 1,000 line, so the position could easily change.');
  return out.length ? out : ['Two trackers agree, and the role matches the data directly.'];
}
function fact(label, value, detail) {
  return el('div', { class: 'fact' }, el('dt', {}, label), el('dd', {}, el('strong', {}, value), el('span', {}, detail)));
}
function drawCertificate(r) {
  const [gv, gd] = growthText(r);
  const enough = r.fresher !== null;
  const exposure = r.exposure >= 0.5 ? 'High' : r.exposure >= 0.4 ? 'Moderate' : 'Low';
  $('certificate').replaceChildren(el('div', { class: 'sheet', 'data-pit': r.position },
    el('div', { class: 'cert-head' },
      el('div', {},
        typedTitle ? el('p', { class: 'closest' }, `Closest match for “${typedTitle}”`) : null,
        el('h2', {}, r.name),
        el('p', { class: 'standing' }, r.position),
        el('p', { class: 'meaning' }, PITS[r.position])),
      el('div', { class: 'seal' }, seal(r), el('p', {}, `${r.confidence} confidence`))),
    el('dl', { class: 'facts' },
      fact('Hiring growth', gv, gd),
      fact('Openings', `About ${num(r.openings)}`, 'Estimated from Shine.com ads across India on 26 December 2026.'),
      fact('Starting out', enough ? `${Math.round(r.fresher * 100)}% of ads` : 'Too few ads', enough ? `accept 0 years’ experience, from ${num(r.adsRead)} ads we read.` : 'We couldn’t find enough ads to say how open this is to freshers.'),
      fact('AI exposure', exposure, 'How much of the work AI could do in theory. It isn’t a prediction of job losses, and it doesn’t affect the position.')),
    r.adSkills.length ? el('p', { class: 'skills' }, el('strong', {}, 'Employers ask for: '), r.adSkills.join(', ') + '.') : null,
    el('details', { class: 'doubts' },
      el('summary', {}, `Why ${r.confidence.toLowerCase()} confidence?`),
      el('ul', {}, doubts(r).map(d => el('li', {}, d)), r.note && r.name !== 'Social media executive' ? el('li', {}, r.note) : null))));
}

/* ---------- Moves ---------- */
const RANK = { 'Star': 0, 'Rising Bet': 1, 'Steady Earner': 2, 'No growth data': 3, 'Specialise': 4 };
function gapText(m) {
  const n = m.gaps.length;
  return n ? `${plural(n, 'skill gap')}` : 'No skill gaps';
}
function moveRow(m) {
  const top = m.gaps.slice(0, 4).map(g => g.name.toLowerCase()), carry = m.carry.slice(0, 4).map(g => g.name.toLowerCase());
  return el('details', { class: 'move', name: 'move' },
    el('summary', {}, el('span', { class: 'move-name' }, m.to.short), el('span', { class: 'move-meta' }, `${m.to.position}, ${gapText(m).toLowerCase()}`)),
    el('div', { class: 'move-body' },
      top.length ? el('p', {}, el('strong', {}, 'Learn first: '), top.join(', ') + '.')
        : el('p', {}, 'Our skill data rates these two roles the same or very close. Compare what employers ask for instead.'),
      carry.length ? el('p', {}, el('strong', {}, 'You’d carry over: '), carry.join(', ') + '.') : null,
      m.to.adSkills.length ? el('p', {}, el('strong', {}, 'Employers ask for: '), m.to.adSkills.slice(0, 4).join(', ') + '.') : null,
      m.close ? el('p', { class: 'near' }, 'This is a close call. A small change in the data could move it to another group.') : null,
      el('button', { type: 'button', on: { click: () => { typedTitle = ''; $('q').value = ''; open(m.to); } } }, 'See its certificate')));
}
function drawMoves(from) {
  $('moves-title').textContent = `Where could you go from ${/^(UI|PR)/.test(from.short) ? from.short : from.short.toLowerCase()}?`;
  const all = roles.filter(r => r !== from).map(r => Score.move(from, r, DATA));
  $('board').replaceChildren(...Object.entries(MOVES).map(([type, text]) => {
    const list = all.filter(m => m.type === type).sort((a, b) => RANK[a.to.position] - RANK[b.to.position] || a.share - b.share);
    return el('section', { class: 'lane' }, el('h3', {}, type), el('p', {}, text),
      list.length ? list.map(moveRow) : el('p', { class: 'none' }, 'None of the 20 roles fit here.'));
  }));
}

/* ---------- Page state: each role has its own link ---------- */
function open(role) {
  if (location.hash === '#' + slug(role)) render(role);
  else location.hash = slug(role);
}
function render(role) {
  const wasHome = !currentRole;
  currentRole = role;
  $('stage').classList.toggle('has-role', !!role);
  $('certificate').hidden = $('moves').hidden = $('floor').hidden = !role;
  $('drop').hidden = !!role;
  document.title = role ? `${role.name}: ${role.position} | Role Call` : 'Role Call: where your job stands in India';
  if (!role) { showAll = false; if (!wasHome || !arenaWidth) fillArena(); return; }
  world.clear();
  drawFloor();
  drawCertificate(role);
  drawMoves(role);
  $('certificate').focus({ preventScroll: true });
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  window.scrollTo({ top: matchMedia('(max-width: 900px)').matches ? $('certificate').offsetTop - 12 : 0, behavior: calm ? 'auto' : 'smooth' });
}
function route() {
  const h = location.hash.slice(1);
  if (h === 'method') return;
  render(roles.find(r => slug(r) === h) || null);
}
window.addEventListener('hashchange', route);
$('home').addEventListener('click', () => { typedTitle = ''; $('q').value = ''; $('message').textContent = ''; });
route();
