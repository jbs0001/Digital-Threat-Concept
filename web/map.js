/* System map: every item as a dot, grouped by engineering domain, with links between domains. */
const MAP = { order: ['ops', 'se', 'rf', 'mech', 'pwr', 'rel', 'saf', 'te', 'ms', 'sw', 'cm'], W: 1240, H: 850, CW: 214, pos: {}, dot: {}, pairs: [] };

function layoutMap() {
  if (MAP.pairs.length) return;
  const by = {}; for (const n of T.list) (by[n.domain] ||= []).push(n);
  const rank = ['need', 'usecase', 'requirement', 'part', 'parameter', 'measure', 'code', 'cad', 'case', 'test', 'hazard', 'risk', 'baseline', 'change', 'problem', 'document'];
  MAP.order.forEach((d, i) => {
    const a = (i / MAP.order.length) * 2 * Math.PI - Math.PI / 2, items = by[d].sort((x, y) => rank.indexOf(x.type) - rank.indexOf(y.type)), per = 17, h = 46 + Math.ceil(items.length / per) * 11.4 + 6;
    const cx = MAP.W / 2 + (MAP.W / 2 - MAP.CW / 2 - 8) * Math.cos(a), cy = MAP.H / 2 + (MAP.H / 2 - 62) * Math.sin(a), y = Math.max(6, Math.min(MAP.H - h - 6, cy - h / 2));
    MAP.pos[d] = { x: cx - MAP.CW / 2, y, h, cx, cy: y + h / 2, items };
    items.forEach((n, k) => MAP.dot[n.id] = [cx - MAP.CW / 2 + 15 + (k % per) * 11.5, y + 50 + Math.floor(k / per) * 11.4]);
  });
  const g = {}; for (const l of T.links) { const a = T.nodes[l.from].domain, b = T.nodes[l.to].domain; if (a !== b) (g[[a, b].sort().join('|')] ||= []).push(l); }
  MAP.pairs = Object.entries(g).map(([k, ls]) => ({ k, a: k.split('|')[0], b: k.split('|')[1], ls })).sort((x, y) => y.ls.length - x.ls.length);
}

/* How a change travels. Each wave holds what the wave before it touches. */
function waves(roots) {
  const seen = new Map(roots.map((r) => [r, 0])), from = {}, out = [[...roots]], text = new Set(roots.filter((r) => ['need', 'requirement', 'change', 'problem', 'usecase', 'part', 'code'].includes(T.nodes[r].type)));
  while (out.at(-1).length && out.length < 9) {
    const next = [];
    for (const id of out.at(-1)) {
      const n = T.nodes[id], hop = (to, wording) => { if (seen.has(to)) return; seen.set(to, out.length); from[to] = id; if (wording) text.add(to); next.push(to); };
      if (out.length > 1 && ['document', 'cad', 'hazard', 'risk', 'test', 'baseline', 'problem'].includes(n.type)) continue;
      const w = text.has(id), go = (types, word) => outs(id, ...types).forEach((t) => hop(t, word));
      if (n.type === 'requirement' || n.type === 'need') { if (w) go(['derives', 'satisfied by', 'implemented by'], true); go(['verified by']); if (w) go(['used in']); ins(id, 'controlled by', 'concerns').forEach((t) => hop(t)); }
      else if (n.type === 'part') { go(['built as']); if (out.length === 1) { ins(id, 'satisfied by').forEach((t) => hop(t)); go(['used in']); } }
      else if (n.type === 'code') { if (out.length === 1) { ins(id, 'implemented by').forEach((t) => hop(t)); } go(['used in']); }
      else if (n.type === 'change') go(['changes', 'included in'], true);
      else if (n.type === 'problem') go(['affects', 'leads to'], true);
      else if (n.type === 'usecase') go(['needs', 'used in']);
      else if (n.type === 'document') go(['cited in']);
      else go(['feeds', 'constrains', 'sizes', 'input to', 'used in', 'run by', 'controlled by', 'concerns', 'raised']);
    }
    if (!next.length) break; out.push(next);
  }
  return { list: out, seen, from };
}
const curve = ([x1, y1], [x2, y2], k = 0.42) => { const mx = (x1 + x2) / 2, my = (y1 + y2) / 2; return `M${x1} ${y1}Q${mx + (MAP.W / 2 - mx) * k} ${my + (MAP.H / 2 - my) * k} ${x2} ${y2}`; };
const edgeOf = (d, tx, ty) => { const p = MAP.pos[d], dx = tx - p.cx, dy = ty - p.cy, s = Math.min((MAP.CW / 2) / Math.abs(dx || 1e-6), (p.h / 2) / Math.abs(dy || 1e-6)); return [p.cx + dx * s, p.cy + dy * s]; };
const between = (a, b) => MAP.pairs.find((p) => p.k === [a, b].sort().join('|'));
/* The picture that stands for an item: the CAD part it sizes, satisfies or first reaches, else the whole unit. */
function pictureOf(id) {
  const ok = (c) => c && +c.slice(4) >= 1010 && +c.slice(4) <= 1120, near = (i) => T.nodes[i].type === 'cad' ? [i] : [...outs(i, 'sizes'), ...(T.nodes[i].type === 'part' ? [i] : outs(i, 'satisfied by')).flatMap((p) => outs(p, 'built as'))];
  const e = T.changes.ecrs.find((x) => x.id === id), start = e ? Object.keys(e.params).map((n) => T.byName[n].id) : [id];
  for (const wave of waves(start).list.slice(0, 4)) for (const i of wave) { const c = near(i).filter(ok); if (c.length) return c[0]; }
  return 'unit';
}
