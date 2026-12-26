/* The thread: data, links, model formulas and impact rules. No drawing here. */
const T = { nodes: {}, out: {}, in: {}, docs: {}, text: {}, files: {}, byName: {} };

const TYPES = { need: 'Need', requirement: 'Requirement', usecase: 'Use case', part: 'Architecture element', parameter: 'Parameter', measure: 'Computed measure', case: 'Verification case', test: 'Automated test', code: 'Source code', document: 'Document', cad: 'CAD and parts', hazard: 'Hazard', risk: 'Risk', change: 'Change request', problem: 'Problem report', baseline: 'Baseline' };

async function loadThread(progress) {
  const get = async (f) => { const r = await fetch('data/' + f); if (!r.ok) throw new Error(f + ' did not load'); const j = await r.json(); progress(f); return j; };
  const [t, d, x, f, places] = await Promise.all(['thread.json', 'documents.json', 'text.json', 'files.json', 'places.json'].map(get));
  Object.assign(T, t, { places, docs: d, text: x, files: f, list: t.nodes, nodes: {} });
  for (const n of t.nodes) { T.nodes[n.id] = n; T.out[n.id] = []; T.in[n.id] = []; if (n.name) T.byName[n.name] = n; }
  for (const l of t.links) { T.out[l.from].push(l); T.in[l.to].push(l); }
  const ps = t.nodes.filter((n) => n.type === 'parameter'), ms = t.nodes.filter((n) => n.type === 'measure');
  T.params = ps; T.measures = ms;
  T.formulas = ms.map((m) => [m.name, compile(m.expr)]);
  T.base = evaluate({});
}

/* Small parser for the SysML v2 expressions in the model: + - * / ** ( ) and calls. */
function compile(src) {
  const t = src.match(/\d+\.?\d*(?:E-?\d+)?|[A-Za-z]\w*|\*\*|[-+*/(),]/g); let i = 0;
  const FN = { log10: Math.log10, sqrt: Math.sqrt, sin: Math.sin, max: Math.max };
  const chain = (next, ops) => () => { let a = next(); while (ops[t[i]]) { const f = ops[t[i++]], x = a, y = next(); a = (v) => f(x(v), y(v)); } return a; };
  const atom = () => { const k = t[i++]; if (k === '(') { const e = sum(); i++; return e; } if (k === '-') { const e = power(); return (v) => -e(v); } if (/^\d/.test(k)) return () => +k; if (t[i] === '(' && FN[k]) { i++; const a = [sum()]; while (t[i] === ',') { i++; a.push(sum()); } i++; return (v) => FN[k](...a.map((e) => e(v))); } return (v) => v[k]; };
  const power = () => { const a = atom(); if (t[i] === '**') { i++; const b = power(); return (v) => a(v) ** b(v); } return a; };
  const term = chain(power, { '*': (a, b) => a * b, '/': (a, b) => a / b }), sum = chain(term, { '+': (a, b) => a + b, '-': (a, b) => a - b });
  return sum();
}

function evaluate(over) {
  const v = {};
  for (const p of T.params) v[p.name] = over[p.name] ?? p.value;
  for (const [n, f] of T.formulas) v[n] = f(v);
  return v;
}

const limitOf = (r, limits) => (limits && limits[r.id] !== undefined ? limits[r.id] : r.constraint[2]);
function holds(r, v, limits) { const [n, op] = r.constraint, L = limitOf(r, limits); return op === '>=' ? v[n] >= L : v[n] <= L; }

function fmt(x) {
  if (typeof x !== 'number' || !isFinite(x)) return String(x);
  if (x === 0) return '0';
  const a = Math.abs(x);
  if (a < 1e-3) return x.toExponential(1);
  if (a > 0.99 && a < 1) return x.toFixed(6).replace(/0+$/, '');
  if (a >= 1000) return Math.round(x).toLocaleString('en-US');
  return String(+x.toPrecision(a >= 100 ? 4 : 3));
}
const UNIT = { 1: '', degC: '°C', deg: '°', m2: 'm²', us: 'µs', 'N.m': 'N·m', 'kN.m': 'kN·m', 'kg/m3': 'kg/m³', 'degC/W': '°C/W', 'W/m2': 'W/m²' };
const unit = (u) => UNIT[u] ?? u ?? '';
const withUnit = (x, u) => (fmt(x) + ' ' + unit(u)).trim();

const uniq = (a) => [...new Set(a)];
const outs = (id, ...types) => T.out[id].filter((l) => types.includes(l.type)).map((l) => l.to);
const ins = (id, ...types) => T.in[id].filter((l) => types.includes(l.type)).map((l) => l.from);

/* What a set of new parameter values does to the whole record. */
function whatIf(changes, limits) {
  const now = T.base, next = evaluate(changes);
  const params = Object.keys(changes).filter((n) => T.byName[n]?.type === 'parameter' && changes[n] !== now[n]);
  const measures = T.measures.filter((m) => Math.abs(next[m.name] - now[m.name]) > 1e-9 * Math.max(1, Math.abs(now[m.name])));
  const touched = uniq([...params.map((n) => T.byName[n].id), ...measures.map((m) => m.id)]);
  const reqs = uniq(touched.flatMap((i) => outs(i, 'constrains'))).map((i) => T.nodes[i]);
  const flips = reqs.filter((r) => holds(r, now) !== holds(r, next, limits)).map((r) => ({ id: r.id, title: r.title, from: holds(r, now) ? 'Pass' : 'Fail', to: holds(r, next, limits) ? 'Pass' : 'Fail', value: next[r.constraint[0]], limit: limitOf(r, limits), op: r.constraint[1], unit: T.byName[r.constraint[0]].unit }));
  const cases = uniq([...reqs.flatMap((r) => outs(r.id, 'verified by')), ...params.flatMap((n) => outs(T.byName[n].id, 'input to'))]);
  const documents = uniq(touched.flatMap((i) => outs(i, 'used in', 'listed in'))).filter((i) => T.nodes[i].type === 'document');
  const cad = uniq(params.flatMap((n) => outs(T.byName[n].id, 'sizes')));
  const hazards = uniq(reqs.flatMap((r) => ins(r.id, 'controlled by', 'concerns')));
  return { params: params.map((n) => ({ name: n, id: T.byName[n].id, from: now[n], to: next[n], unit: T.byName[n].unit })), measures: measures.map((m) => ({ name: m.name, id: m.id, title: m.title, from: now[m.name], to: next[m.name], unit: m.unit })), reqs: reqs.map((r) => r.id), flips, cases, documents, cad, hazards };
}

/* Everything that depends on one item if the item itself changes. */
function reach(id) {
  const n = T.nodes[id], g = {}, add = (k, xs) => { if (xs.length) g[k] = uniq([...(g[k] || []), ...xs]); };
  const down = (roots) => { const seen = new Set(roots), q = [...roots]; while (q.length) for (const c of outs(q.shift(), 'derives')) if (!seen.has(c)) { seen.add(c); q.push(c); } return [...seen]; };
  const fromReqs = (rs) => { add('Requirements', rs.filter((r) => r !== id)); for (const r of rs) { add('Verification cases to repeat', outs(r, 'verified by')); add('Architecture elements', outs(r, 'satisfied by')); add('Source code', outs(r, 'implemented by')); add('Hazards and risks', ins(r, 'controlled by', 'concerns')); add('Use cases', ins(r, 'needs')); add('Documents', outs(r, 'used in', 'listed in')); } };
  if (n.type === 'parameter' || n.type === 'measure') {
    const seen = new Set([id]), q = [id];
    while (q.length) for (const c of outs(q.shift(), 'feeds')) if (!seen.has(c)) { seen.add(c); q.push(c); }
    const all = [...seen]; add('Computed measures', all.filter((i) => i !== id)); const rs = uniq(all.flatMap((i) => outs(i, 'constrains')));
    add('Requirements', rs); add('Verification cases to repeat', [...rs.flatMap((r) => outs(r, 'verified by')), ...outs(id, 'input to')]);
    add('CAD and parts', outs(id, 'sizes')); add('Documents', all.flatMap((i) => outs(i, 'used in', 'listed in'))); add('Hazards and risks', rs.flatMap((r) => ins(r, 'controlled by', 'concerns')));
  } else if (n.type === 'need' || n.type === 'requirement') { const rs = down([id]); fromReqs(n.type === 'need' ? rs.filter((r) => r !== id) : rs); add('Documents', outs(id, 'used in')); }
  else if (n.type === 'part') { const rs = ins(id, 'satisfied by'); fromReqs(rs); add('CAD and parts', outs(id, 'built as')); add('Documents', outs(id, 'used in')); }
  else if (n.type === 'code') { const rs = ins(id, 'implemented by'); add('Requirements', rs); add('Verification cases to repeat', rs.flatMap((r) => outs(r, 'verified by'))); add('Documents', outs(id, 'used in')); if (/netsim|geo/.test(id)) add('Accreditation suspended until checks repeat', ['CAIRN-MSV-003', 'CAIRN-MSV-004']); }
  else for (const l of T.out[id]) add(TYPES[T.nodes[l.to].type] + 's', [l.to]);
  return g;
}

/* One line from a need, through the item, to evidence. */
function mainLine(id) {
  const UP = ['derives', 'satisfied by', 'verified by', 'run by', 'implemented by', 'constrains', 'feeds', 'built as', 'sizes', 'used in', 'controlled by', 'affects', 'raised', 'changes', 'needs', 'input to'];
  const walk = (goal, next) => { const from = { [id]: null }, q = [id]; while (q.length) { const c = q.shift(); if (goal(T.nodes[c])) { const p = []; for (let x = c; x !== null; x = from[x]) p.unshift(x); return p; } for (const k of next(c)) if (!(k in from)) { from[k] = c; q.push(k); } } return [id]; };
  const up = walk((n) => n.type === 'need', (c) => T.in[c].filter((l) => UP.includes(l.type)).map((l) => l.from));
  const down = walk((n) => n.type === 'case' || n.type === 'test', (c) => T.out[c].filter((l) => ['derives', 'verified by', 'constrains', 'feeds', 'affects', 'controlled by', 'changes', 'needs', 'run by'].includes(l.type)).map((l) => l.to));
  return [...up.reverse(), ...down.slice(1)];
}

/* State of the values at an earlier baseline, by undoing later requests. */
function atBaseline(id) {
  const b = T.changes.baselines.find((x) => x.id === id), values = {}, limits = {}, texts = {}, revs = {};
  for (const e of [...T.changes.ecrs].reverse()) if (e.status === 'Approved' && !b.after.includes(e.id)) {
    for (const [n, [o]] of Object.entries(e.params)) values[n] = o;
    for (const [r, [o]] of Object.entries(e.limits)) limits[r] = o;
    for (const [r, x] of Object.entries(e.reqs)) { texts[r] = x[2]; revs[r] = x[0]; }
  }
  return { ...b, values, limits, texts, revs, v: evaluate(values) };
}

function search(q, type, max = 12) {
  const w = q.toLowerCase().split(/\s+/).filter(Boolean);
  return T.list.map((n) => {
    if (type && n.type !== type) return null;
    const id = n.id.toLowerCase(), t = (n.title + ' ' + n.plain).toLowerCase(), b = (n.text + ' ' + (n.name || '') + ' ' + TYPES[n.type]).toLowerCase();
    let s = id === q.toLowerCase() ? 100 : 0;
    for (const x of w) s += id.includes(x) ? 8 : t.includes(x) ? 5 : b.includes(x) ? 2 : -4;
    return s > 0 ? [s, n] : null;
  }).filter(Boolean).sort((a, b) => b[0] - a[0]).slice(0, max).map((x) => x[1]);
}
