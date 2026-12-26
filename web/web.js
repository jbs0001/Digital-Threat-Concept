/* The web: named items on an oval, grouped by team, with the threads between them. */
const WEB = { group: {}, el: null, state: null };
const threadType = (l) => l.type !== 'listed in';

/* Threads among a set of shown items. A thread may pass through calculated results that are not shown. */
function threadsAmong(ids) {
  const S = new Set(ids), out = [];
  for (const a of ids) {
    const seen = new Set([a]), q = [[a, []]];
    while (q.length) {
      const [c, via] = q.shift();
      for (const l of T.out[c]) if (threadType(l) && !seen.has(l.to)) {
        if (S.has(l.to)) { seen.add(l.to); out.push({ a, b: l.to, l, via }); }
        else if (l.type === 'feeds' && T.nodes[l.to].type === 'measure' && via.length < 3) { seen.add(l.to); q.push([l.to, [...via, l.to]]); }
      }
    }
  }
  return out;
}

/* groups: [{d, ids, more}], links: [{a, b, ...}], opt: {hub, sub(id), lit:Set, hot:Set, hide:Set, tone(id), dense} */
function drawWeb(svg, groups, links, opt) {
  const W = svg.clientWidth || 900, phone = W < 640, dense = opt.dense, two = !!opt.sub && !phone, many = groups.reduce((s, g) => s + g.ids.length, 0) > 34, row = dense ? 2.35 : two ? 36 : many && !phone ? 20.4 : 24, head = dense ? 16 : many && !phone ? 21 : 25, gap = dense ? 8 : many && !phone ? 7 : 11;
  const size = (g) => head + g.ids.length * row + gap, total = groups.reduce((s, g) => s + size(g), 0);
  let right = [], left = [], h = 0;
  if (phone) right = groups; else if (opt.split) { right = [groups[1]]; left = [groups[0]]; } else { for (const g of groups) if (h + size(g) / 2 <= total / 2) { right.push(g); h += size(g); } else left.push(g); left.reverse(); }
  const sum = (xs) => xs.reduce((s, g) => s + size(g), 0), H = Math.max(phone ? 0 : opt.min || 560, sum(right), sum(left)) + 24, cx = W / 2, cy = H / 2, R = phone ? 0 : opt.hub ? Math.min(104, W * .113) : 0;
  const label = phone ? W - 130 : Math.min(266, W * .295), inner = W / 2 - label - 14, pos = {}, heads = [];
  const place = (gs, side) => { let y = (H - sum(gs)) / 2; for (const g of gs) { heads.push({ g, y: y + 16, side }); y += head; for (const id of g.ids) { const yy = y + row / 2, e = Math.sqrt(Math.max(0, 1 - ((yy - cy) / (H * .72)) ** 2)); pos[id] = [phone ? 112 : cx + side * inner * (.62 + .38 * (e - .69) / .31), yy, side]; y += row; } y += gap; } };
  place(right, 1); if (!phone) place(left, -1);
  const path = (a, b) => {
    if (phone && (a === '*' || b === '*')) return 'M0 0'; if (a === '*' || b === '*') { const [x, y, s] = pos[a === '*' ? b : a], x0 = cx + s * R * .8; return `M${cx} ${cy}C${x0 + s * 40} ${cy + (y - cy) * .35} ${x - s * 90} ${y} ${x} ${y}`; }
    const [x1, y1, s1] = pos[a], [x2, y2, s2] = pos[b];
    if (phone) { const d = Math.min(100, 16 + Math.abs(y2 - y1) * .16); return `M${x1} ${y1}C${x1 - d * 1.3} ${y1} ${x2 - d * 1.3} ${y2} ${x2} ${y2}`; }
    if (s1 === s2) { const d = 26 + Math.min(R ? Math.max(20, (inner * .8 - R) * 1.1 - 26) : 150, Math.abs(y2 - y1) * .3); return `M${x1} ${y1}C${x1 - s1 * d} ${y1} ${x2 - s2 * d} ${y2} ${x2} ${y2}`; }
    const mid = (y1 + y2) / 2, u = (mid - cy) / (H / 2); if (!R) return `M${x1} ${y1}C${cx} ${y1} ${cx} ${y2} ${x2} ${y2}`;
    const ym = cy + (u < 0 ? -1 : 1) * (R + 12 + Math.abs(u) * (H / 2 - R - 40)), k = R + 34;                   // pass above or below the picture
    return `M${x1} ${y1}C${x1 - s1 * 34} ${y1} ${cx + s1 * k} ${ym} ${cx} ${ym}S${x2 - s2 * 34} ${y2} ${x2} ${y2}`;
  };
  svg.setAttribute('viewBox', `0 0 ${W} ${H}`); svg.style.height = H + 'px';
  const E = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c])), cut = (s, w) => { const n = Math.floor(w / 7.1); return s.length > n ? s.slice(0, n - 1).trimEnd() + '…' : s; };
  const col = (id) => id === '*' ? '' : WEB.group[T.nodes[id].domain], lit = opt.lit, hide = opt.hide || new Set(), hot = opt.hot || new Set();
  svg.innerHTML = `<g class="ths">${links.map((t, i) => { const off = hide.has(t.a) || hide.has(t.b), on = !lit || lit.has(i); return off ? '' : `<path data-th="${i}" pathLength="1" class="th ${col(t.a === '*' ? t.b : t.a)}${on ? '' : ' off'}${lit && on ? ' on' : ''}${hot.has(i) ? ' hot' : ''}${t.bad ? ' bad' : ''}" d="${path(t.a, t.b)}"/>`; }).join('')}</g>`
    + (opt.hub && (dense || opt.sub) ? `<circle class="hubc" cx="${phone ? 0 : cx}" cy="${cy}" r="${R}"/>` : '')
    + heads.map(({ g, y, side }) => { const id = g.ids[0], x = pos[id] ? pos[id][0] + side * 13 : cx + side * inner, tx = phone ? 112 + 13 : x; return `<g class="wh ${WEB.group[g.d]}${opt.dimTeam?.(g.d) ? ' off' : ''}" data-team="${g.d}" tabindex="0" role="button" aria-label="${E(T.domains[g.d])}. Show this team."><rect x="${side > 0 ? tx - 6 : tx - label - 6}" y="${y - 16}" width="${label + 12}" height="${dense ? 17 : 22}" fill="transparent"/><text x="${tx}" y="${y}" text-anchor="${side > 0 ? 'start' : 'end'}">${E(T.domains[g.d])}${g.more ? `<tspan class="mr"> +${g.more} more</tspan>` : ''}</text></g>`; }).join('')
    + groups.flatMap((g) => g.ids).map((id) => { const [x, y, side] = pos[id], n = T.nodes[id], h0 = hide.has(id), tone = opt.tone?.(id) || (n.status === 'Fail' ? 'bad' : ''), off = opt.off?.(id), sub = two && opt.sub(id); return `<g class="wn ${col(id)} ${tone}${off ? ' off' : ''}${h0 ? ' later' : ''}${dense ? ' tiny' : ''}" data-web="${E(id)}" ${dense || h0 ? '' : `tabindex="0" role="button" aria-label="${E(n.plain)}"`}>${dense ? '' : `<rect x="${side > 0 ? x - 9 : x - label - 14}" y="${y - row / 2}" width="${label + 24}" height="${row}" fill="transparent"/>`}${n.type === 'document' && !dense ? `<path class="pg" d="M${x - 5} ${y - 7}h6.5l3.5 3.5v10.5h-10z"/>` : `<circle cx="${x}" cy="${y}" r="${dense ? 2.1 : 5}"/>`}${h0 || dense ? '' : `<text x="${x + side * 13}" y="${y + (sub ? -2 : 4.8)}" text-anchor="${side > 0 ? 'start' : 'end'}">${E(cut(n.plain, label - 10))}</text>${sub ? `<text class="sb" x="${x + side * 13}" y="${y + 14}" text-anchor="${side > 0 ? 'start' : 'end'}">${E(sub)}</text>` : ''}`}${dense ? '' : `<title>${E(n.plain)}</title>`}</g>`; }).join('');
  WEB.state = { pos, links, H, W, dense, phone, label };
  return { cy, H, R };
}

/* Light the threads of one item or one thread. Pass null to go back to rest. */
function lightWeb(svg, key) {
  const { links } = WEB.state, ths = [...svg.querySelectorAll('.th')], on = key == null ? null : new Set(links.map((t, i) => (typeof key === 'number' ? i === key : t.a === key || t.b === key) ? i : -1).filter((i) => i >= 0));
  svg.classList.toggle('probe', !!on); const ends = new Set(on ? [...on].flatMap((i) => [links[i].a, links[i].b]) : []); if (typeof key === 'string') ends.add(key);
  for (const t of ths) t.classList.toggle('p', !!on?.has(+t.dataset.th));
  let last = { 1: -99, '-1': -99 };
  svg.querySelector('.tips')?.remove();
  if (on && WEB.state.dense) {                      // name the ends that have room
    const g = document.createElementNS('http://www.w3.org/2000/svg', 'g'); g.setAttribute('class', 'tips'); const rows = [...ends].filter((e) => e !== '*').map((e) => [e, WEB.state.pos[e]]).sort((a, b) => (b[0] === key) - (a[0] === key) || a[1][1] - b[1][1]), used = [];
    for (const [e, [x, y, s]] of rows) { if (used.some(([yy, ss]) => ss === s && Math.abs(yy - y) < 16)) continue; used.push([y, s]); const t = document.createElementNS('http://www.w3.org/2000/svg', 'text'); t.setAttribute('x', x + s * 8); t.setAttribute('y', y + 4.5); t.setAttribute('text-anchor', s > 0 ? 'start' : 'end'); t.textContent = T.nodes[e].plain; g.append(t); } svg.append(g);
  }
  for (const n of svg.querySelectorAll('.wn')) n.classList.toggle('p', ends.has(n.dataset.web));
  return on;
}
