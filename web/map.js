/* Opening map: teams, how they connect, and changes told as short stories. */
const MAP = { order: ['ops', 'se', 'rf', 'mech', 'pwr', 'sw', 'te', 'ms', 'saf', 'rel', 'cm'], pos: {}, pairs: [], items: {} };

function layoutMap() {
  if (MAP.pairs.length) return;
  const at = { cm: [11, 9], ops: [37, 9], se: [63, 9], rf: [89, 9], mech: [89, 50], pwr: [89, 90], sw: [63, 90], te: [37, 90], ms: [11, 90], saf: [11, 63], rel: [11, 36] };
  MAP.order.forEach((d) => { MAP.pos[d] = at[d]; MAP.items[d] = T.list.filter((n) => n.domain === d); });
  const g = {}; for (const l of T.links) { const a = T.nodes[l.from].domain, b = T.nodes[l.to].domain; if (a !== b && l.type !== 'listed in') (g[[a, b].sort().join('|')] ||= []).push(l); }
  MAP.pairs = Object.entries(g).map(([k, ls]) => ({ k, a: k.split('|')[0], b: k.split('|')[1], ls })).sort((x, y) => y.ls.length - x.ls.length);
}
const between = (a, b) => MAP.pairs.find((p) => p.k === [a, b].sort().join('|'));

/* What differs between two sets of values. */
function compare(before, after, limits) {
  const A = evaluate(before), B = evaluate(after), diff = (n) => Math.abs(A[n.name] - B[n.name]) > 1e-9 * Math.max(1, Math.abs(A[n.name]));
  const row = (n) => ({ id: n.id, from: A[n.name], to: B[n.name], unit: n.unit, pct: A[n.name] ? (B[n.name] / A[n.name] - 1) * 100 : null });
  const params = T.params.filter(diff), measures = T.measures.filter(diff), ids = [...params, ...measures].map((n) => n.id);
  const reqs = uniq(ids.flatMap((i) => outs(i, 'constrains'))).map((i) => ({ id: i, was: holds(T.nodes[i], A, limits?.before), is: holds(T.nodes[i], B, limits?.after) }));
  return { params: params.map(row), measures: measures.map(row).sort((a, b) => Math.abs(b.pct ?? 999) - Math.abs(a.pct ?? 999)), reqs,
    cases: uniq([...reqs.flatMap((r) => outs(r.id, 'verified by')), ...params.flatMap((p) => outs(p.id, 'input to'))]),
    work: uniq([...params.flatMap((p) => outs(p.id, 'sizes')), ...ids.flatMap((i) => outs(i, 'used in'))]), hazards: uniq(reqs.flatMap((r) => ins(r.id, 'controlled by'))) };
}
const pickOf = (m, k) => Object.fromEntries(Object.entries(m || {}).map(([n, x]) => [n, x[k]]));

/* The CAD part an item is about, for the picture in the middle. */
function pictureOf(id) {
  const ok = (c) => +c?.slice(4) >= 1010 && +c.slice(4) <= 1120, near = (i) => T.nodes[i].type === 'cad' ? [i] : [...outs(i, 'sizes'), ...(T.nodes[i].type === 'part' ? [i] : outs(i, 'satisfied by')).flatMap((p) => outs(p, 'built as'))];
  const e = T.changes.ecrs.find((x) => x.id === id) || T.changes.ecrs.find((x) => x.id === T.changes.prs.find((p) => p.id === id)?.ecr);
  let q = e ? [...Object.keys(e.params).map((n) => T.byName[n].id), ...Object.keys(e.reqs)] : [id, ...outs(id, 'affects')];
  for (let k = 0; k < 4; k++) { for (const i of q) { const c = near(i).find(ok); if (c) return c; } q = uniq(q.flatMap((i) => outs(i, 'feeds', 'constrains'))); }
  return 'unit';
}
