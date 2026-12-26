{
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const main = $('#main'), slug = (id) => id.replace(/[^A-Za-z0-9-]/g, '_'), S = { map: null, trace: 'SYS-050', doc: 'CAIRN-SPC-001', what: {}, limits: {}, ecr: '', stage: 'needs', agent: 'thread', log: [], filter: { level: '', state: '', q: '' }, base: ['FBL', 'PBL-2'], line: 0 };
let bySlug = {}, downloads = null, ctl = null;
const st = (s) => s ? `<span class="st ${esc(s.split(' ')[0])}">${esc(s)}</span>` : '';
const label = (n) => n.id.replace(/^(test|code):/, '').replace(/^network\./, '');
const ref = (id) => T.nodes[id] ? `<button class="id" data-go="${esc(id)}" title="${esc(T.nodes[id].title)}">${esc(label(T.nodes[id]))}</button>` : esc(id);
const IDS = /\b(?:NEED-\d\d|SYS-\d{3}|HW-\d{3}|SW-[A-Z]{3}-\d{3}|UC-\d\d|TC-[A-Z]{3}-\d\d|ECR-\d{3}|PR-\d{3}|CAIRN-[A-Z]{3}-\d{3}|HAZ-\d\d|RSK-\d\d|CRN-\d{4}|[PM]-\d{3})\b/g;
const plural = (k, n) => n < 2 ? TYPES[k] : (k === 'code' ? 'Source files' : k === 'cad' ? 'CAD and parts' : TYPES[k] + 's') + ', ' + n, lower = (x) => /^CAD/.test(x) ? x : x[0].toLowerCase() + x.slice(1);
const linkIds = (h) => h.replace(IDS, (m) => T.nodes[m] ? ref(m) : m);
const table = (head, rows, cls = 'stack') => `<div class="scroll"><table class="${cls}"><thead><tr>${head.map((h) => `<th${h[0] === '#' ? ' class="n"' : ''}>${esc(h.replace('#', ''))}</th>`).join('')}</tr></thead><tbody>${rows.map((r) => `<tr>${r.map((c, i) => `<td${head[i][0] === '#' ? ' class="n"' : ''} data-l="${esc(head[i].replace('#', ''))}">${c}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`;
const chips = (ids) => `<div class="chips">${ids.map((i) => `<button data-go="${esc(i)}" title="${esc(label(T.nodes[i]))}">${esc(T.nodes[i].plain)}</button>`).join('')}</div>`;
const go = (h) => { if (location.hash === '#' + h) route(); else location.hash = h; };
const open = (id) => { S.trace = id; go('trace-' + slug(id)); };

/* ---------- system map ---------- */
const M = S.map = { mode: 'home', id: null, step: 0, value: null, at: null, over: null, answer: null, q: '', past: [] };
const here = () => ({ mode: M.mode, id: M.id, step: M.step, value: M.value, at: M.at, over: M.over, top: $('#mp')?.scrollTop || 0 });
const dname = (d) => T.domains[d], pl = (id) => T.nodes[id].plain;
const it = (id, text) => `<button class="it" data-item="${esc(id)}">${esc(text || pl(id))}</button>`;
const says = (l) => esc(T.plain.links[l.type]).replace('{a}', () => it(l.from)).replace('{b}', () => it(l.to));
const inWords = (s) => esc(s).replace(IDS, (m) => T.nodes[m] ? it(m) : m);
const some = (rows, n = 5) => rows.length <= n + 1 ? rows.join('') : rows.slice(0, n).join('') + `<details class="more"><summary>Show ${rows.length - n} more</summary>${rows.slice(n).join('')}</details>`;
const li = (h, extra = '') => `<div class="ln">${h}${extra}</div>`;
const count = (n, w, many) => `${n} ${n === 1 ? w : many || w + 's'}`;
const tally = (ids, w, many) => { const c = {}; for (const i of ids) c[T.nodes[i].domain] = (c[T.nodes[i].domain] || 0) + 1; return Object.fromEntries(Object.entries(c).map(([d, n]) => [d, { t: count(n, w, many) }])); };
function show(mode, id = null, keep) { if (!keep) M.past.push(here()); Object.assign(M, { mode, id, step: 0, value: null, at: null, over: null, answer: null }); if ($('#stage0')) { drawMap(); $('#mp').scrollTop = 0; if (innerWidth < 1100) scrollTo({ top: 0 }); } }
/* A document opens beside the web. at: the item to land on. A change being followed stays visible in the documents it opens. */
const follow = (id, at) => {
  if (!isDoc(id)) return show(['change', 'problem'].includes(T.nodes[id].type) ? 'story' : 'item', id);
  const over = M.mode === 'story' ? overlayOf(M.id, M.value ?? storyOf(M.id).to) : M.mode === 'doc' ? M.over : null; M.past.push(here()); Object.assign(M, { mode: 'doc', id, step: 0, value: null, at: at || null, over, answer: null });
  if ($('#stage0')) { drawMap(); if (innerWidth < 1100 && !at && !M.over) scrollTo({ top: 0 }); }
};

/* A change, told in the order a person would ask about it. */
function storyOf(id) {
  const n = T.nodes[id], tale = T.plain.tales[id], out = [], e = T.changes.ecrs.find((x) => x.id === id), pr = T.changes.prs.find((x) => x.id === id);
  const moved = (m) => li(`${it(m.id)} ${m.to > m.from ? 'rises' : 'falls'} from <b>${esc(withUnit(m.from, m.unit))}</b> to <b>${esc(withUnit(m.to, m.unit))}</b>.`);
  const effects = (c, past) => {
    if (c.measures.length) out.push({ t: past ? 'What moved because of it' : 'What moves because of it', x: `The design is tied together by formulas, so ${count(c.measures.length, 'result')} ${past ? 'moved' : 'would move'} too. The biggest shifts come first.`, ids: c.measures.slice(0, 5).map((m) => m.id), rows: c.measures.map(moved), d: tally(c.measures.map((m) => m.id), 'number moves', 'numbers move') });
    const broke = c.reqs.filter((r) => r.was && !r.is), fixed = c.reqs.filter((r) => !r.was && r.is), kept = c.reqs.filter((r) => r.was === r.is), d = tally(c.reqs.map((r) => r.id), 'promise checked', 'promises checked');
    for (const [rs, w, bad] of [[fixed, 'fixed', 0], [broke, 'broken', 1]]) for (const [k, x] of Object.entries(tally(rs.map((r) => r.id), `promise ${w}`, `promises ${w}`))) d[k] = { t: x.t, bad, good: !bad };
    if (c.reqs.length) out.push({ t: 'Which promises are affected', x: broke.length ? `${count(broke.length, 'promise')} would be <b>broken</b>.` : fixed.length ? `${count(fixed.length, 'broken promise')} would be <b>kept again</b>, and nothing else breaks.` : `${count(c.reqs.length, 'promise')} had to be checked. The verdicts stay the same.`, rows: [...broke.map((r) => li(it(r.id), '<span class="st Fail">Broken</span>')), ...fixed.map((r) => li(it(r.id), '<span class="st Pass">Fixed</span>')), ...kept.map((r) => li(it(r.id), r.is ? '<span class="st Pass">Still kept</span>' : '<span class="st Fail">Still broken</span>'))], ids: [...broke, ...fixed, ...kept].slice(0, 5).map((r) => r.id), tone: Object.fromEntries([...broke.map((r) => [r.id, 'bad']), ...fixed.map((r) => [r.id, 'good'])]), d });
    if (c.cases.length) out.push({ t: 'What has to be checked again', x: 'Old proof no longer counts once the design moves. These checks must be repeated.', ids: c.cases.slice(0, 5), rows: c.cases.map((i) => li(it(i))), d: tally(c.cases, 'check to repeat', 'checks to repeat') });
    if (c.work.length) out.push({ t: 'Who has to update their work', x: 'These reports and parts were based on the old numbers.', ids: c.work.filter((i) => T.nodes[i].type === 'cad').slice(0, 2).concat(c.work.filter((i) => T.nodes[i].type !== 'cad').slice(0, 4)), rows: c.work.map((i) => li(it(i), `<span class="who2">${esc(dname(T.nodes[i].domain))}</span>`)), d: tally(c.work, 'item to update', 'items to update') });
    if (c.hazards.length) out.push({ t: 'Is it still safe?', x: 'These dangers are held in check by a promise that was affected, so the safety team looks again.', ids: c.hazards.slice(0, 3), rows: c.hazards.map((i) => li(it(i))), d: tally(c.hazards, 'danger to review', 'dangers to review') });
  };
  if (e) {
    const past = e.status === 'Approved', c = past ? compare(pickOf(e.params, 0), {}, { before: pickOf(e.limits, 0) }) : compare({}, pickOf(e.params, 1), { after: pickOf(e.limits, 1) }), P = Object.entries(e.params).map(([k, x]) => ({ id: T.byName[k].id, from: x[0], to: x[1], unit: T.byName[k].unit })), sw = (p) => p.unit === '1' && p.from === 0 && p.to === 1;
    const rq = Object.keys(e.reqs), d = tally([...P.map((p) => p.id), ...rq], 'change here', 'changes here');
    out.push({ t: 'The idea', x: esc(tale[0]), ids: [id, ...P.map((p) => p.id), ...rq], rows: [...P.map((p) => li(sw(p) ? `${it(p.id)}: switched on.` : `${it(p.id)}: from <b>${esc(withUnit(p.from, p.unit))}</b> to <b>${esc(withUnit(p.to, p.unit))}</b>.`)), ...rq.map((r) => li(`${it(r)}: the wording ${past ? 'changed' : 'would change'}.`))], d });
    effects(c, past);
    if (!c.cases.length && rq.length) { const cs = uniq(rq.flatMap((r) => outs(r, 'verified by'))); out.push({ t: 'What has to be checked again', x: 'The rule changed, so its proof must be done again.', ids: cs, rows: cs.map((i) => li(it(i))), d: tally(cs, 'check to repeat', 'checks to repeat') }); }
    out.push({ t: e.status === 'In review' ? 'Where it stands' : 'How it ended', x: esc(tale[1]), ids: ins(id, 'leads to'), rows: ins(id, 'leads to').map((p) => li(`It started with a problem: ${it(p)}`)), d: { cm: { t: past ? 'approved' : e.status === 'Rejected' ? 'rejected' : e.status === 'In review' ? 'waiting for a decision' : 'not approved', good: past, bad: e.status === 'Rejected' } } });
  } else if (pr) {
    out.push({ t: 'What went wrong', x: esc(tale[0]), ids: [id], tone: { [id]: 'bad' }, rows: [], d: { [T.nodes[pr.reqs[0]].domain]: { t: 'problem here', bad: 1 }, cm: { t: 'problem logged' } } });
    out.push({ t: 'Which promise was broken', x: 'A problem matters because of the promise behind it.', ids: pr.reqs, tone: Object.fromEntries(pr.reqs.map((r) => [r, 'bad'])), rows: pr.reqs.map((r) => li(`${it(r)}<br><span class="mute">In the engineers’ words: ${inWords(T.nodes[r].text)}</span>`)), d: Object.fromEntries(Object.entries(tally(pr.reqs, 'promise broken', 'promises broken')).map(([k, x]) => [k, { ...x, bad: 1 }])) });
    out.push({ t: 'How it was found', x: 'It was caught by a planned check, not by a user.', ids: pr.tcs, rows: pr.tcs.map((c) => li(it(c))), d: tally(pr.tcs, 'check failed', 'checks failed') });
    const up = uniq(pr.reqs.flatMap((r) => [...ins(r, 'derives'), ...ins(r, 'controlled by', 'needs')])); if (up.length) out.push({ t: 'Why it matters', x: 'Following the promise back shows who was depending on it.', ids: up.slice(0, 6), rows: up.map((i) => li(`${it(i)}<br><span class="mute">${esc(T.plain.types[T.nodes[i].type])}</span>`)), d: tally(up, 'depends on it', 'depend on it') });
    if (pr.ecr) { const f = T.changes.ecrs.find((x) => x.id === pr.ecr); out.push({ t: 'The proposed fix', x: esc(T.plain.tales[f.id][0]), ids: [f.id, ...Object.keys(f.params).map((k) => T.byName[k].id), ...Object.keys(f.reqs)], rows: [li(it(f.id, 'Follow this fix as its own story'))], d: tally([...Object.keys(f.params).map((k) => T.byName[k].id), ...Object.keys(f.reqs)], 'part of the fix', 'parts of the fix') }); }
    out.push({ t: pr.status === 'Closed' ? 'How it ended' : 'Where it stands', x: esc(tale[1]), ids: [], rows: [], d: { cm: { t: pr.status === 'Closed' ? 'solved' : 'still open', good: pr.status === 'Closed', bad: pr.status !== 'Closed' } } });
  } else {
    const to = M.value ?? +(n.value ? n.value * 1.2 : 1).toPrecision(3), c = compare({}, { [n.name]: to }); out.to = to;
    out.push({ t: 'Suppose it changed', ids: [id], x: `${esc(n.text)} Today it is <b>${esc(withUnit(n.value, n.unit))}</b>.`, rows: [`<div class="row" style="margin:10px 0"><label for="mval">Try</label><input id="mval" type="number" step="any" value="${to}" style="width:130px"><span>${esc(unit(n.unit))}</span></div>`], d: { [n.domain]: { t: 'the change' } } });
    effects(c); if (out.length < 2) out.push({ t: 'Nothing else moves', x: 'No other result depends on this number.', rows: [], d: {} });
  }
  return out;
}

function map() {
  layoutMap(); for (const [k, g] of Object.entries(T.plain.groups)) for (const d of g.teams) WEB.group[d] = 'g-' + k;
  main.innerHTML = `<div id="mapg"><section class="msec"><h1 id="mh">Pull one thread and see what moves</h1><div class="chips quick"><b>Watch a change ripple:</b>${T.plain.stories.map((x) => `<button data-q="${x.id}">${esc(x.title)}</button>`).join('')}</div><div class="webbar"><p id="say" role="status"></p><div class="row" id="wctl"></div></div><div id="stage0"><svg id="web" role="group" aria-label="Web of connected items"></svg><figure id="hubf"><img id="hub" alt=""><figcaption id="hubt"></figcaption></figure></div><p class="keyline">${Object.entries(T.plain.groups).map(([k, g]) => `<span class="g-${k}">${esc(g.name)}</span>`).join('')}<span class="pk">A document you can open</span></p></section><aside class="panel" id="mp" aria-live="polite"></aside></div>`;
  const s = $('#web'), hit = (e) => { const n = e.target.closest?.('[data-web]'), t = e.target.closest?.('[data-th]'); return n && !n.classList.contains('later') ? n.dataset.web : t ? +t.dataset.th : null; }; let cur = null;
  const near = (e) => { if (!WEB.state?.dense) return hit(e); const r = s.getBoundingClientRect(), x = e.clientX - r.left, y = e.clientY - r.top; let best = null, bd = 26; for (const [id, [px, py]] of Object.entries(WEB.state.pos)) { const q = Math.hypot((px - x) * .55, (py - y) * 2.2); if (q < bd) { bd = q; best = id; } } return best; };
  const probe = (k) => { if (k === cur) return; cur = k; lightWeb(s, k); speak(k); if (M.mode === 'doc') M.doc?.light(typeof k === 'string' ? k : M.hold); };
  s.onpointermove = (e) => { if (e.pointerType !== 'touch') probe(near(e)); }; s.onpointerleave = () => probe(null); s.onfocusin = (e) => probe(hit(e)); s.onfocusout = () => probe(null);
  const act = (e) => { const h = e.target.closest?.('[data-team]'); if (h) { show('team', h.dataset.team); return; } const k = near(e); if (M.mode === 'doc' && k !== null) { const id = typeof k === 'string' ? k : WEB.state.links[k].a === '*' ? WEB.state.links[k].b : WEB.state.links[k].a; if (T.places[M.id][id]) { M.nth = M.hold === id ? (M.nth || 0) + 1 : 0; M.hold = id; M.doc.jump(id, M.nth); speak(id); } else follow(id); return; } if (typeof k === 'string') follow(k); else if (typeof k === 'number') { const t = WEB.state.links[k], o = t.a === '*' ? t.b : t.a; follow(o); } };
  s.onclick = act; s.onkeydown = (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); act(e); } };
  $('#wctl').onclick = (e) => { const k = e.target.id; if (k === 'mnext' || k === 'mprev') { M.step += k === 'mnext' ? 1 : -1; M.answer = null; drawMap(); $('#' + k)?.focus({ preventScroll: true }); return; } if (k !== 'dense') return; M.dense = !M.dense; if (M.mode !== 'home' && M.mode !== 'team') { M.past.push(here()); Object.assign(M, { mode: 'home', id: null, step: 0, at: null, over: null }); } drawMap(); };
  $$('.quick [data-q]').forEach((b) => b.onclick = () => show('story', b.dataset.q));
  let w0 = 0; new ResizeObserver(() => { const w = s.clientWidth; if (s.isConnected && Math.abs(w - w0) > 2) { w0 = w; drawStage(); } }).observe($('#stage0'));
  if (M.auto) { const id = M.auto, o = M.autoOver, at = M.autoAt; M.auto = M.autoOver = M.autoAt = null; if (isDoc(id) && o) { M.mode = 'doc'; M.over = o; } follow(id, at); } else drawMap();
}
/* One sentence above the web about whatever the pointer is on. */
function speak(k) {
  const el = $('#say'); if (!el) return; const { links } = WEB.state;
  if (typeof k === 'number') { const t = links[k]; el.innerHTML = t.l ? (t.via?.length ? `<b>${esc(pl(t.a))}</b> affects <b>${esc(pl(t.b))}</b>, by way of ${t.via.map((v) => esc(pl(v).toLowerCase())).join(' and ')}.` : esc(T.plain.links[t.l.type]).replace('{a}', () => `<b>${esc(pl(t.l.from))}</b>`).replace('{b}', () => `<b>${esc(pl(t.l.to))}</b>`)) : ''; }
  else if (k && M.mode === 'doc') { const c = T.places[M.id][k]?.length || 0; el.innerHTML = `<b>${esc(pl(k))}</b> ${c ? `appears in ${count(c, 'place')} in this document. Click to ${M.hold === k && c > 1 ? 'see the next one' : 'jump there'}.` : 'refers to this document. Click to open it.'}`; }
  else if (k) { const c = links.filter((t) => t.a === k || t.b === k).length; el.innerHTML = `<b>${esc(pl(k))}</b> ${T.nodes[k].status === 'Fail' ? 'is not working yet. It ' : ''}has ${count(c, 'thread')} here. ${M.mode === 'item' && k === M.id ? '' : 'Click to put it in the center.'}`; }
  else if (M.mode === 'story') el.innerHTML = M.say; else el.textContent = M.say;
}
const byTeam = (ids) => MAP.order.map((d) => ({ d, ids: ids.filter((i) => T.nodes[i].domain === d) })).filter((g) => g.ids.length);
const PAGE = 'data:image/svg+xml,' + encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 90 116"><path d="M5 3h56l24 24v86H5z" fill="#fff" stroke="#5a74c9" stroke-width="3" stroke-linejoin="round"/><path d="M61 3v24h24" fill="#dfe6ff" stroke="#5a74c9" stroke-width="3" stroke-linejoin="round"/><path d="M18 42h50M18 56h54M18 70h46M18 84h52M18 98h30" stroke="#a9b7e6" stroke-width="4" stroke-linecap="round"/></svg>');
function drawStage() {
  const s = $('#web'); if (!s) return; let groups, links, opt = { hub: 1 }, pic = 'unit', cap2 = 'One radar unit';
  const dense = M.dense && (M.mode === 'home' || M.mode === 'team'), webIds = MAP.order.flatMap((d) => T.plain.web[d]);
  if (M.mode === 'home' || M.mode === 'team') {
    let ids = dense ? T.list.map((n) => n.id) : webIds;
    if (M.mode === 'team' && !dense) { const own = webIds.filter((i) => T.nodes[i].domain === M.id), cand = MAP.items[M.id].filter((n) => !own.includes(n.id) && n.type !== 'document').map((n) => [n.id, [...T.out[n.id], ...T.in[n.id]].filter((l) => threadType(l) && webIds.includes(l.to === n.id ? l.from : l.to)).length]).sort((a, b) => b[1] - a[1]).filter((x) => x[1]).slice(0, 5).map((x) => x[0]); ids = [...webIds, ...cand]; }
    groups = byTeam(ids); links = dense ? T.links.filter(threadType).map((l) => ({ a: l.from, b: l.to, l })) : threadsAmong(ids); opt.dense = dense; opt.min = dense ? 640 : 600;
    if (M.mode === 'team') { const mine = (i) => T.nodes[i].domain === M.id; opt.lit = new Set(links.map((t, i) => mine(t.a) !== mine(t.b) || (mine(t.a) && mine(t.b)) ? i : -1).filter((i) => i >= 0 && (mine(links[i].a) || mine(links[i].b)))); const ends = new Set([...opt.lit].flatMap((i) => [links[i].a, links[i].b])); opt.off = (i) => !ends.has(i) && !mine(i); opt.dimTeam = (d) => d !== M.id && !groups.find((g) => g.d === d).ids.some((i) => ends.has(i)); cap2 = `Threads that touch ${dname(M.id)}`; }
    M.say = dense ? `Every item and every thread, ${links.length} in all. Point near a dot to pick out its threads.` : M.mode === 'team' ? `Lit threads run to and from ${dname(M.id)}. Point at a thread to read it.` : (matchMedia('(hover:none)').matches ? 'Tap a name to put it in the center and see its threads.' : 'Point at a name to light up its threads. Click it to put it in the center.');
  } else if (M.mode === 'pair') {
    const p = MAP.pairs.find((x) => x.k === M.id), ls = pairLinks(p).slice(0, 14), ids = uniq(ls.flatMap((l) => [l.from, l.to])); groups = [p.a, p.b].map((d) => ({ d, ids: ids.filter((i) => T.nodes[i].domain === d) })); links = ls.map((l) => ({ a: l.from, b: l.to, l })); opt = { split: 1, min: 420 }; M.say = `${p.ls.length > ls.length ? `The ${ls.length} most telling of ${p.ls.length} threads` : count(ls.length, 'thread')} between these two teams. Point at one to read it.`;
  } else if (M.mode === 'item' || M.mode === 'doc') {
    const n = T.nodes[M.id], L = [...T.in[M.id], ...T.out[M.id]].filter(threadType), rel = {}, per = {}, more = {}, ids = []; const paper = M.mode === 'doc', held = (o) => T.places[M.id]?.[o]?.length || 0, rank = (l) => paper ? (l.from === M.pin ? -1e4 : 0) - Math.min(9, held(l.from)) - (T.nodes[l.from].type === 'document' ? 0 : 10) + (l.to === M.id ? 0 : 1e3) : ['used in', 'cited in'].includes(l.type) ? 1 : 0;
    for (const l of L.sort((a, b) => rank(a) - rank(b))) { const o = l.from === M.id ? l.to : l.from, d = T.nodes[o].domain; if (rel[o]) continue; rel[o] = l; if ((per[d] = (per[d] || 0) + 1) <= (L.length > 24 ? (paper ? 4 : 3) : paper ? 9 : 5)) ids.push(o); else more[d] = (more[d] || 0) + 1; }
    groups = byTeam(ids).map((g) => ({ ...g, more: more[g.d] })); const side = threadsAmong(ids).filter((t) => !t.via.length); links = [...side.map((t) => ({ ...t, faint: 1 })), ...ids.map((i) => ({ a: '*', b: i, l: rel[i] }))]; opt.lit = new Set(links.map((t, i) => t.a === '*' ? i : -1).filter((i) => i >= 0)); opt.sub = (i) => T.plain.short[rel[i].type][rel[i].to === i ? 0 : 1]; opt.min = 460; pic = pictureOf(M.id); cap2 = n.plain; if (paper) { opt.sub = (i) => held(i) ? `in ${count(held(i), 'place')}` : 'refers to it'; pic = 'page'; cap2 = n.plain; } M.say = paper ? 'These are the items this document depends on. Click a name to jump to where it is written.' : `${n.plain} is in the center. Each name says how it connects. Click one to move there.`;
  } else if (M.mode === 'story') {
    const ch = storyOf(M.id); M.step = Math.min(M.step, ch.length - 1); const step = {}, tone = {}; ch.forEach((c, k) => { for (const i of c.ids || []) step[i] ??= k; if (k <= M.step) Object.assign(tone, c.tone || {}); }); const ids = Object.keys(step);
    groups = byTeam(ids); links = threadsAmong(ids); opt.hide = new Set(ids.filter((i) => step[i] > M.step)); const at = links.map((t) => Math.max(step[t.a], step[t.b]));
    links = links.map((t, i) => ({ ...t, bad: at[i] === M.step && (tone[t.a] === 'bad' || tone[t.b] === 'bad') })); opt.hot = new Set(at.map((k, i) => k === M.step ? i : -1).filter((i) => i >= 0)); opt.lit = new Set(at.map((k, i) => k <= M.step ? i : -1).filter((i) => i >= 0)); opt.tone = (i) => (tone[i] || '') + (step[i] === M.step ? ' new' : ''); opt.min = 440; pic = pictureOf(M.id); cap2 = ''; M.say = `<b>${esc(ch[M.step].t)}.</b> ${ch[M.step].x}`;
  } else { groups = byTeam(M.id.slice(0, 30)); links = threadsAmong(M.id.slice(0, 30)); opt.min = 420; cap2 = 'What the AI answer is based on'; M.say = 'These are the items behind the answer.'; }
  const g = drawWeb(s, groups, links, opt), f = $('#hubf'), phone = WEB.state.phone; f.hidden = !opt.hub || phone; f.style.top = g.cy + 'px'; f.style.width = g.R * 1.72 + 'px'; $('#hub').src = pic === 'page' ? PAGE : `figures/parts/${pic}.png`; $('#hub').classList.toggle('page', pic === 'page'); $('#hubt').textContent = cap2;
  const all = M.mode === 'story' ? storyOf(M.id) : null; $('#wctl').innerHTML = all ? `<button id="mprev" ${M.step ? '' : 'disabled'}>Previous</button>${M.step < all.length - 1 ? '<button class="main" id="mnext">Next</button>' : ''}` : phone ? '' : `<button id="dense" aria-pressed="${!!M.dense}">${M.dense && (M.mode === 'home' || M.mode === 'team') ? 'Show key threads only' : 'Show every thread'}</button>`; speak(null);
}
function pairLinks(p) {
  const rank = ['feeds', 'constrains', 'sizes', 'derives', 'controlled by', 'verified by', 'changes', 'affects', 'raised', 'input to', 'needs', 'satisfied by'], r = (l) => { const i = rank.indexOf(l.type); return i < 0 ? 50 : i; }, seen = {}, up = (k) => seen[k] = (seen[k] || 0) + 1;
  return [...p.ls].sort((a, b) => r(a) - r(b)).map((l) => [l, r(l) + up(l.type) * 3 + up(l.to) * 9 + up(l.from) * 9]).sort((a, b) => a[1] - b[1]).map((x) => x[0]);
}
function drawMap() {
  if (!$('#stage0')) return; $('#mapg').classList.toggle('home', M.mode === 'home'); $('#mapg').classList.toggle('reading', M.mode === 'doc'); if (M.mode !== 'doc') M.doc = null; M.pin = M.hold = M.mode === 'doc' ? M.at : null; M.nth = 0; drawStage();
  const h = M.mode === 'home' ? homePanel() : M.mode === 'team' ? teamPanel() : M.mode === 'pair' ? pairPanel() : M.mode === 'doc' ? docPanel(T.nodes[M.id]) : M.mode === 'item' ? itemPanel(T.nodes[M.id]) : M.mode === 'story' ? (() => { const a = storyOf(M.id); return storyPanel(a, a[M.step]); })() : `<h2>What the AI answer is based on</h2>${some(M.id.map((i) => li(it(i), `<span class="who2">${esc(dname(T.nodes[i].domain))}</span>`)), 12)}`;
  const P = $('#mp'), top = P.scrollTop, ai = LLM.sample || LLM.local ? `<div class="aibox"><label for="maq"><b>Ask a question in your own words</b></label><form id="mapask"><input id="maq" placeholder="${M.mode === 'home' ? 'What does this system do?' : 'Why does this matter?'}" value="${esc(M.q)}" autocomplete="off"><button class="main" ${ctl ? 'disabled' : ''}>Ask AI</button></form>${M.answer ? `<div class="msg a" style="margin-top:12px"><div class="who">Thread guide, AI</div>${md(M.answer)}</div>` : ''}</div>` : '';
  P.innerHTML = (M.mode === 'home' ? '' : `<div class="row crumbs"><button id="mup">Back</button><button id="mhome">Start over</button>${M.mode === 'doc' ? `<b>${esc(docInfo(M.id).title)}</b>` : ''}</div>`) + (M.mode === 'doc' ? h.replace('<!--ai-->', () => ai ? `<details class="more" ${M.answer ? 'open' : ''}><summary>Ask AI about this document</summary>${ai}</details>` : '') : h + ai); if (M.mode === 'doc') readBeside(P); P.scrollTop = M.mode === 'doc' && !M.answer ? 0 : top; if (M.mode === 'doc' && !M.answer) { if (M.at) M.doc.jump(M.at); }
  const on = (q, f) => { const b = $(q, P); if (b) b.onclick = f; };
  on('#mup', () => { const x = M.past.pop() || { mode: 'home', id: null, step: 0, top: 0 }; M.answer = null; Object.assign(M, x); drawMap(); $('#mp').scrollTop = x.top; }); on('#mhome', () => { M.past = []; show('home', null, true); });
  $$('[data-step]', P).forEach((b) => b.onclick = () => { M.step = +b.dataset.step; M.answer = null; drawMap(); });
  $$('[data-item]', P).forEach((b) => b.onclick = () => follow(b.dataset.item)); $$('[data-pass]', P).forEach((b) => b.onclick = () => follow(b.dataset.pass, b.dataset.at)); const od = $('#mdoc', P); if (od) od.onchange = () => od.value && follow(od.value); $$('[data-story]', P).forEach((b) => b.onclick = () => show('story', b.dataset.story)); $$('[data-t]', P).forEach((b) => b.onclick = () => show('team', b.dataset.t)); $$('[data-pr]', P).forEach((b) => { b.onclick = () => show('pair', b.dataset.pr); });
  on('#mtrace', () => open(M.id)); const v = $('#mval', P); if (v) v.onchange = () => { const x = parseFloat(v.value); if (isFinite(x)) { M.value = x; drawMap(); } };
  const pick = $('#mpick', P); if (pick) pick.onchange = () => pick.value && show('story', pick.value);
  const f = $('#mapask', P); if (f) { $('#maq').oninput = (e) => M.q = e.target.value; f.onsubmit = (e) => { e.preventDefault(); askMap($('#maq').value.trim()); }; }
}
function homePanel() {
  return `<p>This is the engineering record of a network of road-going air traffic radars. Eleven teams share it. Whatever one team decides, others feel.</p>
  <h2>Watch a change ripple</h2><div class="tales">${T.plain.stories.map((s) => `<button class="tale" data-story="${s.id}"><b>${esc(s.title)}</b><span>${esc(s.hook)}</span></button>`).join('')}</div><h2 style="margin-top:20px">Or explore on your own</h2><p>Click any name in the web to put it in the center, or a team heading to light up everything that team touches.</p>
  <label for="mpick">Or pick any design number and change it</label><select id="mpick"><option value="">Choose a number</option>${T.params.filter((p) => !/^(software|tracker)/.test(p.name)).sort((a, b) => a.plain.localeCompare(b.plain)).map((p) => `<option value="${p.id}">${esc(p.plain)}, now ${esc(withUnit(p.value, p.unit))}</option>`).join('')}</select>
  <label for="mdoc" style="display:block;margin-top:12px">Or open one of the ${T.documents.length} documents</label><select id="mdoc"><option value="">Choose a document</option>${docsByPhase().map(([p, ds]) => `<optgroup label="${esc(p)}">${ds.map((d) => `<option value="${d.id}">${esc(pl(d.id))}</option>`).join('')}</optgroup>`).join('')}</select>`;
}
const docsByPhase = () => { const g = {}; for (const d of T.documents) (g[d.phase] ||= []).push(d); return Object.entries(g); };
const GROUP = { need: 'What users asked for', usecase: 'How people use it', requirement: 'Promises it owns', part: 'Pieces of the design', parameter: 'Numbers it chooses', measure: 'Results it calculates', code: 'Working software', cad: '3D parts', case: 'Planned checks', test: 'Automatic checks', hazard: 'Dangers it watches', risk: 'Project risks', baseline: 'Official snapshots', change: 'Change requests', problem: 'Problems logged', document: 'Reports and plans' };
function teamPanel() {
  const d = M.id, I = MAP.items[d], by = {}; for (const n of I) (by[n.type] ||= []).push(n);
  const bad = I.filter((n) => n.status === 'Fail' && n.type === 'requirement'), wait = I.filter((n) => n.type === 'requirement' && ['Planned', 'No verification'].includes(n.status));
  return `<h2 class="lead">${esc(dname(d))}</h2><p>${esc(T.plain.domains[d].more)}</p>${bad.length || wait.length ? `<div class="note">${bad.length ? `<b>Not working yet:</b> ${bad.map((n) => it(n.id)).join(', ')}. ` : ''}${wait.length ? `<b>Not proven yet:</b> ${wait.map((n) => it(n.id)).join(', ')}.` : ''}</div>` : ''}
  <h3>Who it works with</h3><p class="small mute">Strongest first. Choose one for real examples.</p>${some(MAP.pairs.filter((p) => p.a === d || p.b === d).map((p) => `<button class="tale slim" data-pr="${p.k}"><b>${esc(dname(p.a === d ? p.b : p.a))}</b><span>${esc(T.plain.pairs[p.k])}</span></button>`), 5)}
  <h3 style="margin-top:20px">What it is responsible for</h3>${Object.entries(by).map(([t, v]) => `<details class="grp2"><summary>${GROUP[t]} <span class="mute">${v.length}</span></summary><p class="small mute">${esc(T.plain.types[t])}</p>${v.map((n) => li(it(n.id), n.value !== undefined ? `<span class="who2">${esc(withUnit(n.value, n.unit))}</span>` : n.status === 'Fail' ? '<span class="st Fail">Not working</span>' : '')).join('')}</details>`).join('')}`;
}
function pairPanel() {
  const p = MAP.pairs.find((x) => x.k === M.id), ls = pairLinks(p);
  return `<h2 class="lead">${esc(dname(p.a))} ↔ ${esc(dname(p.b))}</h2><p class="big2">${esc(T.plain.pairs[p.k])}</p><h3>For example</h3>${some(ls.map((l) => li(says(l))), 5)}<p class="small mute" style="margin-top:12px">Choose any underlined name to find out what it is.</p><div class="row"><button data-t="${p.a}">About ${esc(dname(p.a))}</button><button data-t="${p.b}">About ${esc(dname(p.b))}</button></div>`;
}
function storyPanel(all, c) {
  const n = T.nodes[M.id], name = T.plain.stories.find((x) => x.id === M.id)?.title || n.plain;
  return `<p class="mute" style="margin:0">${n.type === 'problem' ? 'A problem and its fix' : n.type === 'change' ? 'A change to the design' : 'Trying a new number'}</p><h2 class="lead">${esc(name)}</h2><ol class="chap">${all.map((x, i) => `<li><button data-step="${i}" ${i === M.step ? 'aria-current="step"' : ''}>${esc(x.t)}</button></li>`).join('')}</ol><div class="now"><h3>${esc(c.t)}</h3><p>${c.x}</p>${some(c.rows, 5)}</div>`;
}
const PROOF = { Pass: 'This has been checked, and it holds.', Fail: 'This has been checked, and it does <b>not</b> hold yet.', Planned: 'The check for this has not been done yet.', Partial: 'This is only partly proven.', 'No verification': 'Nobody has planned a check for this yet.' };
function itemPanel(n) {
  const L = [...T.in[n.id], ...T.out[n.id]].filter((l) => l.type !== 'listed in' && !isDoc(l.to)), c = n.constraint && T.byName[n.constraint[0]];
  return `<p class="mute" style="margin:0">${TYPES[n.type]}, ${esc(dname(n.domain))}</p><h2 class="lead">${esc(n.plain)}</h2><p class="small mute">${esc(T.plain.types[n.type])}</p>${n.text ? `<p>${n.type === 'requirement' ? '<span class="mute">In the engineers’ words:</span> ' : ''}${inWords(n.text)}</p>` : ''}${n.value !== undefined ? `<p class="big2">${esc(withUnit(n.value, n.unit))}</p>` : ''}${c ? `<p>Right now: <b>${esc(withUnit(T.base[c.name], c.unit))}</b>. The limit is ${n.constraint[1] === '>=' ? 'at least' : 'at most'} ${esc(withUnit(n.constraint[2], c.unit))}.</p>` : ''}${n.type === 'requirement' ? `<div class="note ${n.status === 'Pass' ? 'ok' : ''}">${PROOF[n.status]}</div>` : ''}
  <h3>How it connects</h3>${some(L.map((l) => li(says(l))), 6) || '<p class="mute">Nothing else is linked to it.</p>'}<div class="row" style="margin-top:14px">${n.type === 'parameter' ? `<button class="main" data-story="${n.id}">Change it and watch the ripple</button>` : ''}<button id="mtrace">Technical details, ${esc(label(n))}</button></div>${passages(n.id)}`;
}
/* The documents that name an item, each with the words around it. */
function passages(id, n = 4) {
  const w = writtenIn(id); return w.length ? `<h3>Where it is written, ${count(w.length, 'document')}</h3><p class="small mute">Choose one to open the document at that passage.</p>${some(w.map((x) => `<button class="tale slim pass" data-pass="${x.d}" data-at="${esc(id)}"><b>${esc(pl(x.d))}</b><span>${x.html}</span></button>`), n)}` : '';
}
const fileButtons = (d) => `<button data-u="word/${d}.docx">Word</button><button data-u="pdf/${d}.pdf">PDF</button><span class="small mute dnote" role="status"></span>`;
const stale = (id) => { const s = T.in[id].filter((l) => l.suspect); return s.length ? `<div class="note"><b>Out of date.</b> It was written before ${s.map((l) => `${it(l.from)} was revised`).join(' and ')}.</div>` : ''; };
function docPanel(n) {
  const d = docInfo(n.id);
  return `<p class="mute" style="margin:0">Document, ${esc(dname(n.domain))}. Revision ${esc(d.rev)}, ${esc(d.date)}, ${esc(d.id)}</p><h2 class="lead">${esc(d.title)}</h2><div class="row">${fileButtons(n.id)}<button id="mtrace">All its links</button><button id="mweb">Show its web</button></div>${stale(n.id)}<!--ai--><div id="overb"></div><p class="small mute hint">Underlined numbers and names come from the design model. Choose one to see where it comes from.</p><div class="doc" id="mdocb"></div>`;
}
/* Buttons on the card that opens from a number or name in a document. */
const cardButtons = (id) => `<button class="main" data-c="center">See its threads</button>${T.nodes[id].type === 'parameter' ? '<button data-c="try">Change it</button>' : ''}`;
function overBanner(box, r, o, again) {
  if (!o) { box.replaceChildren(); return; } let k = -1;
  box.innerHTML = `<div class="note over"><b>${esc(o.text)}</b> ${r.moved ? `${o.past ? 'moved' : 'would move'} ${count(r.moved, 'number')} in this document. Old numbers are struck out.` : `${o.past ? 'moved' : 'would move'} no number printed here. The document still relies on results it touches, so its author has to check it.`}${!o.past && T.in[M.mode === 'doc' ? M.id : S.doc].some((l) => /^TC-NET/.test(l.from)) ? ' Simulation results are not recalculated here.' : ''}<div class="row">${r.moved ? '<button data-n>Go to the first one</button>' : ''}<button data-off>Show it as it is today</button></div></div>`;
  const nx = $('[data-n]', box); if (nx) nx.onclick = () => { r.jumpMoved(++k % r.moved); nx.textContent = 'Next one'; }; $('[data-off]', box).onclick = again;
}
function readBeside(P) {
  const draw = () => {
    M.doc = mountDoc($('#mdocb'), M.id, { over: M.over, scroller: P, open: (id) => follow(id), card: cardButtons, act: (b, id) => b.dataset.c === 'try' ? show('story', id) : show(['change', 'problem'].includes(T.nodes[id].type) ? 'story' : 'item', id),
      hover: (id) => { if (!id) { lightWeb($('#web'), M.pin); return; } if (WEB.state.pos[id]) lightWeb($('#web'), id); },
      pick: (id) => { if (id === M.pin) return; M.pin = M.hold = id; M.nth = 0; drawStage(); if (id) { lightWeb($('#web'), id); speak(id); } } });
    overBanner($('#overb'), M.doc, M.over, () => { M.over = null; draw(); });
  };
  draw(); bindFiles(P); P.style.setProperty('--bar', $('#top').offsetHeight + 'px'); $('#mweb').onclick = () => $('.msec').scrollIntoView({ behavior: 'smooth' });
}
function bindFiles(D) {
  $$('[data-u]', D).forEach((b) => b.onclick = async () => { const [dir, name] = b.dataset.u.split('/'), n = $('.dnote', D); n.textContent = 'Preparing the file.'; try { let blob; if (dir === 'cad' && !name.endsWith('.glb')) blob = await (await fetch(b.dataset.u)).blob(); else { blob = new Blob([await unpack(dir, name)], { type: dir === 'cad' ? 'model/gltf-binary' : dir === 'pdf' ? 'application/pdf' : 'application/vnd.openxmlformats-officedocument.wordprocessingml.document' }); } save(name, blob, n); } catch { n.textContent = 'The file could not be read.'; } });
}
const citedIn = (s) => uniq(s.match(IDS) || []).filter((i) => T.nodes[i]);
async function askMap(q) {
  if (!q || ctl) return; const see = { home: 'the opening map of all teams', team: `the team ${M.mode === 'team' ? dname(M.id) : ''}`, pair: `the connection between two teams, ${M.id}`, story: `the story of ${M.id}, chapter "${M.mode === 'story' ? storyOf(M.id)[M.step].t : ''}"`, item: `the item ${M.id}`, doc: `the document ${M.id}`, cited: 'items from the last answer' }[M.mode];
  ctl = new AbortController(); M.answer = 'Thinking.'; drawMap(); const at = M.mode + M.id;
  try { const a = await askAgent('thread', [{ role: 'user', content: `The reader may not be an engineer. Answer in plain English, name things in words and put the id in brackets after the name. They are looking at ${see}. Question: ${q}` }], { signal: ctl.signal, onStep: () => {}, onText: (t) => { if (at === M.mode + M.id) { M.answer = t; drawMap(); } } }); if (at === M.mode + M.id) { M.answer = a; M.q = ''; } }
  catch (e) { M.answer = e?.code === 'not_granted' ? 'Claude was not allowed for this page.' : 'The answer did not arrive. Try again.'; }
  ctl = null; drawMap();
}

/* ---------- overview ---------- */
const STAGES = [
  { k: 'needs', t: 'Needs and concept', x: 0, y: 0, f: (n) => ['need', 'usecase'].includes(n.type) || n.phase === 'Concept' },
  { k: 'reqs', t: 'Requirements', x: 1, y: 1, f: (n) => (n.type === 'requirement' && n.level === 'SYS') || n.phase === 'Requirements' || n.phase === 'Management' },
  { k: 'arch', t: 'Architecture and analysis', x: 2, y: 2, f: (n) => ['part', 'parameter', 'measure', 'hazard', 'risk'].includes(n.type) || ['Architecture', 'Analysis', 'Specialty engineering'].includes(n.phase) },
  { k: 'design', t: 'Detailed design', x: 3, y: 3, f: (n) => (n.type === 'requirement' && n.level !== 'SYS') || ['Hardware design', 'Software'].includes(n.phase) },
  { k: 'build', t: 'Code, CAD and parts', x: 4.5, y: 4, f: (n) => ['code', 'cad'].includes(n.type) },
  { k: 'unit', t: 'Software tests', x: 6, y: 3, f: (n) => n.type === 'test' || n.kind === 'software' || /TPR-002|TRP-002/.test(n.id) },
  { k: 'factory', t: 'Analysis and factory tests', x: 7, y: 2, f: (n) => ['factory', 'analysis'].includes(n.kind) || /TPR-001|TRP-001/.test(n.id) },
  { k: 'network', t: 'Network tests', x: 8, y: 1, f: (n) => n.kind === 'network' || /TPR-003|TRP-003|CAIRN-VER/.test(n.id) },
  { k: 'accept', t: 'Site tests and accreditation', x: 9, y: 0, f: (n) => ['site', 'inspection'].includes(n.kind) || n.phase === 'VV&A' }];
function overview() {
  const rq = T.list.filter((n) => n.type === 'requirement'), pass = rq.filter((n) => n.status === 'Pass').length, A = T.audit;
  const need = [
    ...A.system_requirements_failed.map((i) => [ref(i), 'fails verification. ' + esc(T.results.find((r) => r.req === i && r.state === 'Fail').text) + '.', 'Fail']),
    ...uniq(A.suspect_links.map((l) => l[0])).map((d) => [ref(d), 'was written against older revisions of ' + A.suspect_links.filter((l) => l[0] === d).map((l) => ref(l[1])).join(' and ') + '.', 'Suspect']),
    ...A.requirements_without_verification.map((i) => [ref(i), 'has no code and no verification case.', 'No verification']),
    ...T.changes.ecrs.filter((e) => !['Approved', 'Rejected'].includes(e.status)).map((e) => { const w = whatIf(Object.fromEntries(Object.entries(e.params).map(([k, x]) => [k, x[1]])), limitsOf(e)); const f = w.flips.filter((x) => x.to === 'Fail'), g = w.flips.filter((x) => x.to === 'Pass'); return [ref(e.id), esc(e.title) + '. ' + (f.length ? 'It would break ' + f.map((x) => ref(x.id)).join(' and ') + '.' : g.length ? 'It would fix ' + g.map((x) => ref(x.id)).join(' and ') + ' and break nothing.' : 'No requirement breaks.'), e.status]; }),
    ...A.partial.map((i) => [ref(i), 'is shown only in part. ' + esc(T.results.find((r) => r.req === i).text) + '.', 'Partial'])];
  main.innerHTML = `<div class="grid two"><section><h1>${pass} of ${rq.length} requirements are verified, and ${A.system_requirements_failed.length} fail</h1><div class="scroll"><svg id="vee" viewBox="0 0 1000 480" role="group" aria-label="Engineering V. Choose a stage to list its items."></svg></div></section>
  <section class="zone"><h2>Needs a decision</h2><ul class="todo">${need.map((n) => `<li>${st(n[2])} <span>${n[0]} ${n[1]}</span></li>`).join('')}</ul></section></div><section class="sec" id="stage"></section>`;
  const W = 206, H = 72, X = (x) => 4 + x * (1000 - W - 8) / 9, Y = (y) => 6 + y * 97;
  const pairs = [['needs', 'accept', 'validated by'], ['reqs', 'network', 'verified by'], ['arch', 'factory', 'verified by'], ['design', 'unit', '']];
  const at = Object.fromEntries(STAGES.map((s) => [s.k, s]));
  const box = (s) => { const it = T.list.filter(s.f), d = it.filter((n) => n.type === 'document').length, bad = it.filter((n) => n.status === 'Fail').length; return `<g class="b${S.stage === s.k ? ' on' : ''}" tabindex="0" role="button" data-stage="${s.k}" aria-label="${s.t}, ${it.length} items"><rect x="${X(s.x)}" y="${Y(s.y)}" width="${W}" height="${H}" rx="4"/><text class="t" x="${X(s.x) + 12}" y="${Y(s.y) + 27}" ${s.t.length > 21 ? `textLength="${W - 24}" lengthAdjust="spacingAndGlyphs"` : ''}>${s.t}</text><text x="${X(s.x) + 12}" y="${Y(s.y) + 53}">${it.length} items${d ? `, ${d} doc${d > 1 ? 's' : ''}` : ''}${bad ? `<tspan class="bad">, ${bad} failed</tspan>` : ''}</text></g>`; };
  $('#vee').innerHTML = pairs.map(([a, b, t]) => { const y = Y(at[a].y) + H / 2, x1 = X(at[a].x) + W, x2 = X(at[b].x); return `<path d="M${x1 + 6} ${y}H${x2 - 6}" stroke="var(--mute)" stroke-dasharray="3 5" fill="none"/>${t ? `<text x="${(x1 + x2) / 2}" y="${y - 8}" text-anchor="middle" style="fill:var(--mute)">${t}</text>` : ''}`; }).join('') + STAGES.map(box).join('');
  $$('#vee .b').forEach((g) => { const f = () => { S.stage = g.dataset.stage; overview(); $(`[data-stage=${S.stage}]`).focus({ preventScroll: true }); }; g.onclick = f; g.onkeydown = (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); f(); } }; });
  const s = at[S.stage], it = T.list.filter(s.f), by = {}; for (const n of it) (by[n.type] ||= []).push(n);
  $('#stage').innerHTML = `<h2>${s.t}</h2>` + Object.entries(by).sort((a, b) => (b[0] === 'document') - (a[0] === 'document')).map(([k, v]) => `<h3 class="mute" style="margin-top:18px">${plural(k, v.length)}</h3><div class="items">${v.map((n) => `<button data-go="${esc(n.id)}"><b>${esc(label(n))}</b><span>${esc(n.plain)} ${n.status && n.status !== 'Pass' ? st(n.status) : ''}</span></button>`).join('')}</div>`).join('');
}

/* ---------- trace ---------- */
function trace() {
  const n = T.nodes[S.trace], groups = (ls, k) => { const g = {}; for (const l of ls) { const o = T.nodes[l[k]]; (g[l.type + '|' + o.type] ||= []).push([o, l]); } return Object.entries(g).sort((a, b) => a[1].length - b[1].length); };
  const VERB = { 'derives|to': 'Leads to', 'derives|from': 'Comes from', 'satisfied by|from': 'Satisfies', 'verified by|from': 'Verifies', 'implemented by|from': 'Implements', 'used in|to': 'Used in', 'used in|from': 'Uses', 'listed in|to': 'Listed in', 'listed in|from': 'Lists', 'cited in|to': 'Cited in', 'cited in|from': 'Cites', 'feeds|to': 'Feeds', 'feeds|from': 'Computed from', 'constrains|to': 'Limits set by', 'constrains|from': 'Computed as', 'sizes|to': 'Sizes', 'sizes|from': 'Sized by', 'built as|to': 'Built as', 'built as|from': 'Realises', 'controlled by|to': 'Controlled by', 'controlled by|from': 'Controls', 'changes|to': 'Changes', 'changes|from': 'Changed by', 'affects|to': 'Affects', 'affects|from': 'Has problem', 'raised|to': 'Raised', 'raised|from': 'Found by', 'run by|from': 'Runs for', 'needs|to': 'Needs', 'needs|from': 'Needed by', 'concerns|to': 'Concerns', 'concerns|from': 'Has risk', 'input to|to': 'Input to', 'input to|from': 'Has input', 'included in|from': 'Includes', 'leads to|from': 'Prompted by' };
  const verb = (t, d) => VERB[t + '|' + d] || t[0].toUpperCase() + t.slice(1);
  const col = (gs, d) => `<div class="col ${d}">${gs.map(([k, v]) => { const [t, ty] = k.split('|'), sus = v.some((x) => x[1].suspect), cut = v.length > 7; return `<div class="grp" data-bad="${sus || v.some((x) => x[0].status === 'Fail') ? 1 : ''}"><h3>${esc(verb(t, d))}: ${lower(plural(ty, v.length))}</h3>${v.map(([o, l], i) => `<button class="l" data-go="${esc(o.id)}" ${cut && i > 5 ? 'hidden' : ''} title="${esc(o.title)}"><b>${esc(label(o))}</b><span>${esc(o.plain)}</span>${l.suspect ? st('Suspect') : o.status && o.status !== 'Pass' ? st(o.status) : ''}</button>`).join('')}${cut ? `<button class="more small">Show all ${v.length}</button>` : ''}</div>`; }).join('') || `<p class="mute small">${d === 'from' ? 'Nothing upstream' : 'Nothing downstream'}</p>`}</div>`;
  const facts = [], add = (k, v) => v !== undefined && v !== '' && facts.push([k, v]);
  add('Status', n.status && st(n.status)); add('Revision', n.rev && esc(n.rev)); add('Date', n.date && esc(n.date)); add('Method', n.method && esc(n.method)); add('Stakeholder', n.owner && esc(n.owner)); add('Severity', n.severity && esc(n.severity)); add('Risk score', n.score && esc(n.score)); add('Level', n.kind && esc(n.kind));
  if (n.value !== undefined) add('Value', `<b>${esc(withUnit(n.value, n.unit))}</b>`); if (n.expr) add('Formula', `<code>${esc(n.expr.replace(/\b(\d+)\.0\b/g, '$1'))}</code>`); if (n.name) add('Model name', `<code>${esc(n.name)}</code>`);
  if (n.constraint) { const m = T.byName[n.constraint[0]]; add('Now', `<b>${esc(withUnit(T.base[m.name], m.unit))}</b>, limit ${n.constraint[1] === '>=' ? 'at least' : 'at most'} ${esc(withUnit(n.constraint[2], m.unit))}`); }
  const src = T.files[n.file], ln = mainLine(n.id);
  const res = T.results.filter((r) => r.req === n.id || r.tc === n.id);
  main.innerHTML = `<div class="chain" aria-label="Line from need to evidence">${ln.map((i, k) => (k ? '<i>›</i>' : '') + `<button class="${i === n.id ? 'on' : ''}" data-go="${esc(i)}"><b>${esc(label(T.nodes[i]))}</b>${esc(T.nodes[i].plain)}</button>`).join('')}</div>
  <div id="graph"><svg aria-hidden="true"></svg>${col(groups(T.in[n.id], 'from'), 'from')}<article id="focus"><span class="mute small">${TYPES[n.type]}</span> <span class="small">${esc(label(n))}</span><h1>${esc(n.plain)}</h1><p class="small mute">${esc(T.plain.types[n.type])}</p>${n.text ? `<p>${linkIds(esc(n.text))}</p>` : ''}<dl>${facts.map((f) => `<dt>${f[0]}</dt><dd>${f[1]}</dd>`).join('')}</dl>
  <div class="row">${n.type === 'document' ? `<button class="main" id="read">Read document</button>` : ''}${n.type === 'parameter' ? '<button class="main" id="try">Try another value</button>' : ''}${n.type === 'change' ? '<button class="main" id="tryecr">Show its impact</button>' : ''}${src ? `<button id="src">Open source${n.line ? ', line ' + n.line : ''}</button>` : ''}${n.type === 'cad' ? '<button class="main" id="cadb">Open 3D model</button>' : ''}<button id="onmap">Explain it simply</button><button id="askb">Ask AI about this</button></div></article>${col(groups(T.out[n.id], 'to'), 'to')}</div>
  <div class="grid half sec"><section>${res.length ? `<h2>Verification results</h2>${table(['Case', 'Requirement', 'Result', 'State', 'Source'], res.map((r) => [ref(r.tc), ref(r.req), esc(r.text), st(r.state), esc(r.source)]))}` : `<h2>Verification results</h2><p class="mute">No result is recorded against this item.</p>`}</section>
  <section><h2>If this item changes</h2>${Object.entries(reach(n.id)).map(([k, v]) => `<h3 style="margin-top:12px">${esc(k)}, ${v.length}</h3>${chips(v)}`).join('') || '<p class="mute">Nothing else depends on it.</p>'}</section></div><section class="sec written">${passages(n.id, 6)}</section>`;
  $$('.more').forEach((b) => b.onclick = () => { $$('[hidden]', b.parentNode).forEach((x) => x.hidden = false); b.remove(); wires(); });
  const on = (s, f) => { const b = $(s); if (b) b.onclick = f; };
  on('#read', () => { M.auto = n.id; go('map'); }); $$('[data-pass]').forEach((b) => b.onclick = () => { M.auto = b.dataset.pass; M.autoAt = b.dataset.at; go('map'); }); on('#src', () => { S.doc = n.file; S.line = n.line || 0; go('library-' + slug(n.file)); }); on('#try', () => { S.what = { [n.name]: n.value }; S.limits = {}; S.ecr = ''; go('impact'); });
  on('#tryecr', () => { loadEcr(n.id); go('impact'); }); on('#cadb', () => { S.doc = 'cad'; go('library-cad'); }); on('#onmap', () => { M.auto = n.id; go('map'); }); on('#askb', () => { go('ask'); setTimeout(() => { const b = $('#askq'); if (b) { b.value = `Explain ${label(n)} and why it matters.`; b.focus(); } }, 60); });
  wires(); watch.disconnect(); watch.observe($('#graph'));
}
function wires() {
  const g = $('#graph'); if (!g) return; const s = $('svg', g), o = g.getBoundingClientRect(), f = $('#focus').getBoundingClientRect(); s.setAttribute('viewBox', `0 0 ${o.width} ${o.height}`);
  const L = $$('.from .grp', g), R = $$('.to .grp', g), y0 = (i, n) => f.top - o.top + f.height * (i + 1) / (n + 1);
  const p = (e, left, i, n) => { const r = e.getBoundingClientRect(), x1 = left ? r.right - o.left : f.right - o.left, x2 = left ? f.left - o.left : r.left - o.left, a = r.top - o.top + Math.min(r.height / 2, 40), b = y0(i, n), [u, v] = left ? [a, b] : [b, a], m = (x1 + x2) / 2; return `<path class="${e.dataset.bad ? 'bad' : ''}" d="M${x1} ${u}C${m} ${u} ${m} ${v} ${x2} ${v}"/>`; };
  s.innerHTML = L.map((e, i) => p(e, true, i, L.length)).join('') + R.map((e, i) => p(e, false, i, R.length)).join('');
}
const watch = new ResizeObserver(() => wires());

/* ---------- impact ---------- */
function loadEcr(id) { const e = T.changes.ecrs.find((x) => x.id === id); S.ecr = id; S.what = e ? Object.fromEntries(Object.entries(e.params).map(([k, x]) => [k, x[1]])) : {}; S.limits = limitsOf(e); }
const limitsOf = (e) => Object.fromEntries(Object.entries(e?.limits || {}).map(([k, x]) => [k, x[1]]));
function impact() {
  const open = T.changes.ecrs.filter((e) => e.status !== 'Approved');
  main.innerHTML = `<h1>What would this change do?</h1><div class="grid two sec" style="margin-top:20px;grid-template-columns:minmax(0,1fr) minmax(0,1.6fr)" id="imp"><section><h2>Proposed values</h2><div class="row" style="margin-bottom:8px">${open.map((e) => `<button data-ecr="${e.id}" ${S.ecr === e.id ? 'class="main"' : ''}>${e.id}${e.status === 'Rejected' ? ', rejected' : ''}</button>`).join('')}<button id="clear">Clear</button></div><div id="knobs"></div><label class="small mute" for="addp" style="display:block;margin-top:14px">Add a parameter</label><select id="addp"><option value="">Choose one of ${T.params.length}</option>${T.params.map((p) => `<option value="${p.name}">${esc(p.title)}, ${esc(withUnit(p.value, p.unit))}</option>`).join('')}</select>
  <div class="sec"><h2>Draft change request</h2><p class="small mute">Exports a request that tools/apply_change.py can check and apply to the SysML model. The change board decides.</p><label class="small" for="etitle">Title</label><input id="etitle" value="${esc(S.ecr ? T.nodes[S.ecr].title : S.title || '')}"><label class="small" for="ewhy" style="display:block;margin-top:8px">Reason</label><textarea id="ewhy" rows="3">${esc(S.ecr ? T.nodes[S.ecr].text : S.why || '')}</textarea><div class="row" style="margin-top:10px"><button id="ecopy">Copy request</button><button id="esave" hidden>Download request</button><span id="enote" class="small mute" role="status"></span></div></div></section><section id="effect" aria-live="polite"></section></div>`;
  if (matchMedia('(max-width:940px)').matches) $('#imp').style.gridTemplateColumns = 'minmax(0,1fr)';
  $$('[data-ecr]').forEach((b) => b.onclick = () => { loadEcr(b.dataset.ecr); impact(); }); $('#clear').onclick = () => { S.what = {}; S.limits = {}; S.ecr = ''; impact(); };
  $('#addp').onchange = (e) => { if (e.target.value) { S.what[e.target.value] ??= T.byName[e.target.value].value; S.ecr = ''; impact(); $('#k-' + e.target.value)?.focus(); } };
  $('#etitle').oninput = (e) => S.title = e.target.value; $('#ewhy').oninput = (e) => S.why = e.target.value;
  $('#knobs').innerHTML = Object.keys(S.what).map((n) => { const p = T.byName[n]; return `<div class="knob"><label for="k-${n}">${esc(p.title)}<br><span class="small mute">now ${esc(withUnit(p.value, p.unit))}</span></label><input id="k-${n}" type="number" step="any" value="${S.what[n]}" data-k="${n}"><span class="small">${esc(unit(p.unit))}</span><button data-x="${n}" aria-label="Remove ${esc(p.title)}">✕</button></div>`; }).join('') || '<p class="mute">Choose an open request above, or add a parameter.</p>';
  $$('[data-k]').forEach((i) => i.oninput = () => { const x = parseFloat(i.value); if (isFinite(x)) { S.what[i.dataset.k] = x; S.ecr = ''; effect(); } }); $$('[data-x]').forEach((b) => b.onclick = () => { delete S.what[b.dataset.x]; S.ecr = ''; impact(); });
  const draft = () => { const w = whatIf(S.what, S.limits), next = 'ECR-' + String(T.changes.ecrs.length + 1).padStart(3, '0'), d = new Date(); return JSON.stringify({ id: S.ecr || next, title: $('#etitle').value || 'Untitled request', status: 'Draft', date: `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`, reason: $('#ewhy').value, params: Object.fromEntries(w.params.map((p) => [p.name, [p.from, p.to]])), reqs: {}, limits: Object.fromEntries(Object.entries(S.limits).map(([k, x]) => [k, [T.nodes[k].constraint[2], x]])), effect: { would_fail: w.flips.filter((f) => f.to === 'Fail').map((f) => f.id), would_pass: w.flips.filter((f) => f.to === 'Pass').map((f) => f.id), cases_to_repeat: w.cases, documents_to_rebuild: w.documents, cad: w.cad } }, null, 1); };
  $('#ecopy').onclick = async () => { try { await navigator.clipboard.writeText(draft()); $('#enote').textContent = 'Copied.'; } catch { $('#enote').textContent = 'Copy was blocked by the browser.'; } };
  if (downloads) { $('#esave').hidden = false; $('#esave').onclick = () => save('change-request.json', new Blob([draft()], { type: 'application/json' }), $('#enote')); }
  effect();
}
function effect() {
  const w = whatIf(S.what, S.limits), box = $('#effect');
  if (!w.params.length) { box.innerHTML = '<div class="zone"><p style="margin:0">No value differs from the baseline yet.</p></div>'; return; }
  const bad = w.flips.filter((f) => f.to === 'Fail'), good = w.flips.filter((f) => f.to === 'Pass');
  const line = (f) => `${ref(f.id)} ${esc(f.title)}: ${esc(withUnit(f.value, f.unit))}, limit ${f.op === '>=' ? 'at least' : 'at most'} ${esc(withUnit(f.limit, f.unit))}`;
  const margin = w.reqs.map((i) => { const r = T.nodes[i], [n, op, L0] = r.constraint, m = (x, L) => (op === '>=' ? x - L : L - x) / (Math.abs(L) || 1) * 100, v = evaluate(S.what); return { i, a: m(T.base[n], L0), b: m(v[n], limitOf(r, S.limits)), n, v: v[n] }; });
  box.innerHTML = `<div class="verdict ${bad.length ? 'bad' : ''}"><div class="big">${bad.length ? `${bad.length} requirement${bad.length > 1 ? 's' : ''} would fail` : good.length ? `${good.length} failed requirement${good.length > 1 ? 's' : ''} would pass, and none would fail` : 'No verdict changes'}</div>${[...bad, ...good].map((f) => `<p>${line(f)}</p>`).join('')}${Object.keys(S.limits).length ? `<p>This request also changes the limit in ${Object.entries(S.limits).map(([k, x]) => `${ref(k)} to ${esc(withUnit(x, T.byName[T.nodes[k].constraint[0]].unit))}`).join(', ')}.</p>` : ''}</div>
  <h2>Requirements touched</h2>${table(['Requirement', '#Now', '#New', '#Margin now', '#New margin', 'Verdict'], margin.map((m) => [ref(m.i) + ' ' + esc(T.nodes[m.i].title), esc(withUnit(T.base[m.n], T.byName[m.n].unit)), esc(withUnit(m.v, T.byName[m.n].unit)), m.a.toFixed(1) + ' %', m.b.toFixed(1) + ' %', st(m.b >= -1e-9 ? 'Pass' : 'Fail')]))}
  <h2 class="sec">Values that move</h2>${table(['Measure', '#Now', '#New', '#Change'], w.measures.map((m) => [ref(m.id) + ' ' + esc(m.title), esc(withUnit(m.from, m.unit)), esc(withUnit(m.to, m.unit)), (m.from ? ((m.to / m.from - 1) * 100).toFixed(1) + ' %' : '')]))}
  <h2 class="sec">Work this creates</h2>${[['Verification cases to repeat', w.cases], ['Documents to rebuild', w.documents], ['CAD and parts to rebuild', w.cad], ['Hazards and risks to review', w.hazards]].filter((x) => x[1].length).map(([k, v]) => `<h3 style="margin-top:14px">${k}, ${v.length}</h3>${/^Doc/.test(k) ? `<p class="small mute">Choose one to read it with the new numbers marked.</p><div class="chips">${v.map((i) => `<button data-od="${i}">${esc(pl(i))}</button>`).join('')}</div>` : chips(v)}`).join('')}
  ${w.cases.some((c) => /NET/.test(c)) ? '<p class="small mute" style="margin-top:14px">Tracking accuracy comes from simulation and is not recomputed here. The network cases must be run again.</p>' : ''}`;
  $$('[data-od]', box).forEach((b) => b.onclick = () => { M.auto = b.dataset.od; M.autoOver = overlay(S.title || 'This change', {}, { ...S.what }); go('map'); });
}

/* ---------- requirements ---------- */
function requirements() {
  const F = S.filter, all = T.list.filter((n) => n.type === 'requirement');
  main.innerHTML = `<h1>Requirements and their evidence</h1><div class="row" style="margin:16px 0"><select id="flevel" aria-label="Level" style="width:auto"><option value="">All levels</option>${[['SYS', 'System'], ['HW', 'Hardware'], ['SW', 'Software']].map(([k, t]) => `<option value="${k}" ${F.level === k ? 'selected' : ''}>${t}</option>`).join('')}</select><select id="fstate" aria-label="Status" style="width:auto"><option value="">Any status</option>${['Pass', 'Partial', 'Fail', 'Planned', 'No verification'].map((s) => `<option ${F.state === s ? 'selected' : ''}>${s}</option>`).join('')}</select><input id="ftext" type="search" placeholder="Filter by word" aria-label="Filter by word" style="width:min(260px,100%)" value="${esc(F.q)}"><span id="fcount" class="mute"></span></div><div id="rt"></div>`;
  const draw = () => { const r = all.filter((n) => (!F.level || n.id.startsWith(F.level)) && (!F.state || n.status === F.state) && (!F.q || (n.id + n.title + n.text).toLowerCase().includes(F.q.toLowerCase()))); $('#fcount').textContent = `${r.length} of ${all.length}`;
    $('#rt').innerHTML = table(['ID', 'Requirement', 'Comes from', 'Satisfied by', 'Verified by', 'Evidence', 'Status'], r.map((n) => [ref(n.id) + ` <span class="small mute">${n.rev}</span>`, esc(n.text), ins(n.id, 'derives').map(ref).join(' '), outs(n.id, 'satisfied by').map(ref).join(' '), outs(n.id, 'verified by').map(ref).join(' '), T.results.filter((x) => x.req === n.id).map((x) => esc(x.text)).join('<br>') || 'None', st(n.status)])); };
  $('#flevel').onchange = (e) => { F.level = e.target.value; draw(); }; $('#fstate').onchange = (e) => { F.state = e.target.value; draw(); }; $('#ftext').oninput = (e) => { F.q = e.target.value; draw(); }; draw();
}

/* ---------- library ---------- */
async function save(name, blob, note) { if (!downloads) { const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = name; a.click(); note.textContent = ''; return; } try { await downloads.save({ filename: name, data: blob }); note.textContent = 'Saved.'; } catch (e) { note.textContent = e?.code === 'cancelled' || e?.code === 'declined' ? '' : 'The download did not go through.'; } }
function library() {
  const ph = {}; for (const d of T.documents) (ph[d.phase] ||= []).push(d);
  const order = ['Management', 'Concept', 'Requirements', 'Architecture', 'Analysis', 'Hardware design', 'Software', 'Specialty engineering', 'Verification', 'VV&A'];
  const btn = (k, t) => `<button data-doc="${esc(k)}" class="${S.doc === k ? 'on' : ''}">${esc(t)}</button>`, fs = Object.keys(T.files);
  main.innerHTML = `<div class="grid lib"><div class="side"><h3 style="margin-top:0">3D and drawings</h3>${btn('cad', 'Radar unit, 3D model')}${btn('drawing', 'General arrangement drawing')}${order.map((p) => `<h3>${esc(p)}</h3>${ph[p].map((d) => btn(d.id, d.title)).join('')}`).join('')}<h3>SysML v2 model</h3>${fs.filter((f) => f.startsWith('model')).map((f) => btn(f, f.slice(6))).join('')}<h3>Software and tests</h3>${fs.filter((f) => !f.startsWith('model')).map((f) => btn(f, f.replace('software/', ''))).join('')}</div><article class="doc" id="doc"></article></div>`;
  $$('[data-doc]').forEach((b) => b.onclick = () => { S.doc = b.dataset.doc; S.line = 0; go('library-' + slug(S.doc)); });
  $('.side .on')?.scrollIntoView({ block: 'nearest' });
  const D = $('#doc'), note = '<span class="small mute dnote" role="status"></span>', get = (l) => l.map(([t, u]) => `<button data-u="${esc(u)}">${t}</button>`).join('');
  if (T.docs[S.doc]) {
    const d = T.documents.find((x) => x.id === S.doc), sus = T.in[S.doc].filter((l) => l.suspect);
    D.innerHTML = `<p class="mute small" style="margin:0">${d.id}, revision ${d.rev}, ${d.date}</p><h1>${esc(d.title)}</h1><div class="row" style="margin:14px 0"><button class="main" id="dmap">Read it beside the web</button><button id="dtrace">Show its links</button>${fileButtons(d.id)}</div>${sus.length ? `<div class="verdict bad"><b>Out of date.</b><p>Written against ${sus.map((l) => `${ref(l.from)} revision ${esc(l.written)}, now ${esc(T.nodes[l.from].rev)}`).join(', and ')}.</p></div>` : ''}<div id="body"></div><h2>Revision history</h2>${table(['Revision', 'Date', 'Change'], d.hist.map((h) => h.map(esc)))}`;
    mountDoc($('#body'), S.doc, { open: (id) => { S.doc = id; go('library-' + slug(id)); }, card: cardButtons, act: (b, id) => { if (b.dataset.c === 'try') { S.what = { [T.nodes[id].name]: T.nodes[id].value }; S.limits = {}; S.ecr = ''; go('impact'); } else { M.auto = id; go('map'); } } });
    $('#dmap').onclick = () => { M.auto = S.doc; go('map'); };
    $('#dtrace').onclick = () => open(S.doc);
  } else if (S.doc === 'cad') {
    D.innerHTML = `<h1>Radar surveillance unit</h1><p class="mute">Built from the model parameters by cad/build_cad.py. Drag to turn. Choose a part to trace it.</p><div id="cad"><p id="cadp">Loading 3D model.</p></div><div class="row" style="margin:12px 0">${get([['STEP', 'cad/CAIRN_RSU_assembly.step'], ['GLB', 'cad/CAIRN_RSU_assembly.glb'], ['Parts list', 'cad/CAIRN_EBOM.csv']])}${note}</div>${table(['Part', 'Description', 'Details'], T.list.filter((n) => n.type === 'cad').map((n) => [ref(n.id), esc(n.title), esc(n.text)]))}`; cad();
  } else if (S.doc === 'drawing') D.innerHTML = `<h1>General arrangement drawing</h1><div class="row" style="margin:12px 0">${get([['PDF', 'cad/CRN-1000_general_arrangement.pdf']])}${note}</div><img src="figures/drawing.png" alt="General arrangement drawing of the radar surveillance unit in side, front, top and pictorial views">`;
  else {
    const L = T.files[S.doc].split('\n'); D.style.maxWidth = '1100px';
    D.innerHTML = `<h1 style="font-size:26px">${esc(S.doc)}</h1><p class="mute">${L.length} lines</p><pre class="code">${L.map((x, i) => `<span class="${i + 1 === S.line ? 'hl' : ''}" ${i + 1 === S.line ? 'id="hl"' : ''}><span class="ln">${i + 1}</span>${linkIds(esc(x)) || ' '}</span>`).join('\n')}</pre>`; $('#hl')?.scrollIntoView({ block: 'center' });
  }
  bindFiles(D);
}
const script = (u) => new Promise((ok, no) => { const s = document.createElement('script'); s.src = u; s.onload = ok; s.onerror = no; document.head.append(s); });
const packs = {}, unpack = async (dir, name) => { packs[dir] ??= await (await fetch(`data/${dir}.json`)).json(); return Uint8Array.from(atob(packs[dir][name]), (c) => c.charCodeAt(0)); };
let stopCad = () => {};
async function cad() {
  const box = $('#cad'), msg = $('#cadp');
  try {
    if (!window.THREE) { await script('vendor/three.min.js'); await script('vendor/GLTFLoader.js'); await script('vendor/OrbitControls.js'); }
    const buf = (await unpack('cad', 'CAIRN_RSU_assembly.glb')).buffer, g = await new Promise((ok, no) => new THREE.GLTFLoader().parse(buf, '', ok, no)); if (!box.isConnected) return;
    const sc = new THREE.Scene(), cam = new THREE.PerspectiveCamera(34, 1, 0.1, 500), r = new THREE.WebGLRenderer({ antialias: true, alpha: true }); r.setPixelRatio(Math.min(devicePixelRatio, 2)); r.outputEncoding = THREE.sRGBEncoding; r.shadowMap.enabled = true; r.shadowMap.type = THREE.PCFSoftShadowMap; box.prepend(r.domElement);
    sc.add(new THREE.HemisphereLight(0xffffff, 0x9aa6c4, 0.75)); const m = g.scene; sc.add(m);
    const bb = new THREE.Box3().setFromObject(m), c = bb.getCenter(new THREE.Vector3()), z = bb.getSize(new THREE.Vector3()).length(); cam.near = z / 200; cam.far = z * 60; m.position.set(-c.x, -bb.min.y, -c.z); const h = bb.max.y - bb.min.y;
    const sun = new THREE.DirectionalLight(0xffffff, 0.95); sun.position.set(z * .5, z * .9, z * .7); sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048); Object.assign(sun.shadow.camera, { left: -z, right: z, top: z, bottom: -z, far: z * 4 }); sun.shadow.bias = -0.0006; sc.add(sun);
    const ground = new THREE.Mesh(new THREE.PlaneGeometry(z * 20, z * 20), new THREE.ShadowMaterial({ opacity: 0.18 })); ground.rotation.x = -Math.PI / 2; ground.receiveShadow = true; sc.add(ground);
    const meshes = []; m.traverse((o) => { if (o.isMesh) { o.castShadow = o.receiveShadow = true; o.material = o.material.clone(); o.material.metalness = 0.1; o.material.roughness = 0.65; o.material.side = THREE.DoubleSide; meshes.push(o); } });
    const ctl = new THREE.OrbitControls(cam, r.domElement); ctl.target.set(0, h * .45, 0); cam.position.set(z * .85, h * .75, z * 1.05); ctl.maxPolarAngle = Math.PI / 2 - .02; ctl.minDistance = z * .3; ctl.maxDistance = z * 3; ctl.update();
    const draw = () => r.render(sc, cam), size = () => { const w = box.clientWidth, H = box.clientHeight; r.setSize(w, H); cam.aspect = w / H; cam.updateProjectionMatrix(); draw(); }; ctl.addEventListener('change', draw); const ro = new ResizeObserver(size); ro.observe(box); stopCad = () => { ro.disconnect(); r.dispose(); };
    msg.textContent = 'Select a part to see its name.';
    const nameOf = (o) => { while (o && !/^\d\d_/.test(o.name)) o = o.parent; return o; }; let down;
    r.domElement.onpointerdown = (e) => down = [e.clientX, e.clientY];
    r.domElement.onpointerup = (e) => { if (Math.hypot(e.clientX - down[0], e.clientY - down[1]) > 5) return; const q = r.domElement.getBoundingClientRect(), ray = new THREE.Raycaster(); ray.setFromCamera(new THREE.Vector2((e.clientX - q.left) / q.width * 2 - 1, 1 - (e.clientY - q.top) / q.height * 2), cam); const hit = ray.intersectObjects(meshes)[0], o = hit && nameOf(hit.object); meshes.forEach((x) => x.material.emissive.setHex(o && nameOf(x) === o ? 0x1240e0 : 0)); if (o) { const id = 'CRN-' + (1000 + 10 * +o.name.slice(0, 2)); msg.innerHTML = `${ref(id)} ${esc(T.nodes[id].title)}`; } draw(); };
    size(); window.__cad = { draw };
  } catch (e) { msg.textContent = 'The 3D view could not load here. The STEP file is in the repository.'; }
}

/* ---------- changes ---------- */
function changes() {
  const C = T.changes, c = compareBaselines(...S.base), sel = (i) => `<select data-b="${i}" aria-label="Baseline ${i + 1}" style="width:auto">${C.baselines.map((b) => `<option value="${b.id}" ${S.base[i] === b.id ? 'selected' : ''}>${b.id}, ${esc(b.date)}</option>`).join('')}</select>`;
  main.innerHTML = `<h1>Baselines, changes and problems</h1><section class="sec"><h2>Compare two baselines</h2><div class="row" style="margin-bottom:14px">${sel(0)}<span>with</span>${sel(1)}</div>${c.parameters.length || c.requirements.length ? `<p>${c.requests.length ? 'Between them the board approved ' + c.requests.map(ref).join(', ') + '.' : ''}</p>${c.requirements.length ? table(['Requirement', S.base[0], S.base[1]], c.requirements.map((r) => [ref(r.id), `<span class="mute">Rev ${r.revs[0]}.</span> ${esc(r.from)}`, `<span class="mute">Rev ${r.revs[1]}.</span> ${esc(r.to)}`])) : ''}<div class="grid half" style="margin-top:22px"><div><h3>Parameters</h3>${table(['Item', '#' + S.base[0], '#' + S.base[1]], c.parameters.map((p) => [ref(p.id) + ' ' + esc(p.title), esc(withUnit(p.from, p.unit)), esc(withUnit(p.to, p.unit))]))}</div><div><h3>Computed measures</h3>${table(['Item', '#' + S.base[0], '#' + S.base[1]], c.measures.map((p) => [ref(p.id) + ' ' + esc(p.title), esc(withUnit(p.from, p.unit)), esc(withUnit(p.to, p.unit))]))}</div></div>` : '<p class="mute">These baselines hold the same values.</p>'}</section>
  <section class="sec"><h2>Change requests</h2>${table(['ID', 'Title', 'Reason', 'Values', 'Status'], C.ecrs.map((e) => [ref(e.id), esc(e.title), linkIds(esc(e.reason)), Object.entries(e.params).map(([k, x]) => `${esc(T.byName[k].title)} ${fmt(x[0])} to ${esc(withUnit(x[1], T.byName[k].unit))}`).join('<br>'), st(e.status)]))}</section>
  <section class="sec"><h2>Problem reports</h2>${table(['ID', 'Title', 'What happened', 'Requirement', 'Status'], C.prs.map((p) => [ref(p.id), esc(p.title), linkIds(esc(p.text)), p.reqs.map(ref).join(' '), st(p.status)]))}</section>`;
  $$('[data-b]').forEach((s) => s.onchange = () => { S.base[+s.dataset.b] = s.value; changes(); });
}

/* ---------- ask ---------- */
function md(s) {
  const inl = (t) => linkIds(esc(t).replace(/\*\*(.+?)\*\*/g, '<b>$1</b>').replace(/(^|[^*])\*([^*\s][^*]*)\*/g, '$1<i>$2</i>').replace(/`([^`]+)`/g, '<code>$1</code>'));
  const L = s.split('\n'), out = []; let i = 0;
  while (i < L.length) { const l = L[i];
    if (/^\s*\|/.test(l) && /^\s*\|[\s:|-]+\|?\s*$/.test(L[i + 1] || '')) { const cells = (x) => x.trim().replace(/^\||\|$/g, '').split('|').map((c) => inl(c.trim())), h = cells(l), r = []; i += 2; while (/^\s*\|/.test(L[i] || '')) r.push(cells(L[i++])); out.push(`<div class="scroll"><table><thead><tr>${h.map((c) => `<th>${c}</th>`).join('')}</tr></thead><tbody>${r.map((x) => `<tr>${x.map((c) => `<td>${c}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`); continue; }
    if (/^\s*([-*]|\d+\.)\s/.test(l)) { const o = /^\s*\d/.test(l), r = []; while (/^\s*([-*]|\d+\.)\s/.test(L[i] || '')) r.push(inl(L[i++].replace(/^\s*([-*]|\d+\.)\s/, ''))); out.push(`<${o ? 'ol' : 'ul'}>${r.map((x) => `<li>${x}</li>`).join('')}</${o ? 'ol' : 'ul'}>`); continue; }
    if (l.trim()) out.push(/^#+\s/.test(l) ? `<h3>${inl(l.replace(/^#+\s/, ''))}</h3>` : `<p>${inl(l)}</p>`); i++; }
  return out.join('');
}
function ask() {
  const A = AGENTS[S.agent], can = LLM.sample || LLM.local;
  main.innerHTML = `<div class="grid two" style="grid-template-columns:minmax(0,.55fr) minmax(0,1.6fr)" id="askg"><section><h1 style="font-size:30px;margin-bottom:12px">Ask the thread</h1>${Object.entries(AGENTS).map(([k, a]) => `<button class="agent" data-agent="${k}" aria-pressed="${k === S.agent}"><b>${a.name}</b><span class="small mute">${a.what}</span></button>`).join('')}<p class="small mute" style="margin-top:12px">These are AI agents. They read the thread and cite it. They cannot approve or change anything, and they can be wrong, so check the cited items.</p>${!LLM.done ? '<p class="small mute">Checking whether Claude is available here.</p>' : !LLM.sample ? `<details class="zone" ${can ? '' : 'open'}><summary>Model server</summary><p class="small" style="margin-top:8px">Claude is not available in this view. When you host the console yourself, connect any OpenAI-compatible server, such as a local Ollama.</p><label class="small" for="lurl">Address</label><input id="lurl" value="${esc(LLM.local?.url || 'http://localhost:11434/v1')}"><label class="small" for="lmodel">Model</label><input id="lmodel" value="${esc(LLM.local?.model || '')}" placeholder="Name of an installed model"><button id="luse" class="main" style="margin-top:10px">Connect</button></details>` : ''}</section>
  <section><div id="log" aria-live="polite"></div><div id="tryq" class="row" style="margin-top:14px">${A.try.map((q) => `<button data-q="${esc(q)}">${esc(q)}</button>`).join('')}</div><form id="askbar"><label for="askq" hidden>Question</label><textarea id="askq" rows="2" placeholder="Ask about any requirement, value, test or change"></textarea><div class="grid" style="gap:6px"><button class="main" id="send">Ask</button><button type="button" id="stop" hidden>Stop</button></div></form></section></div>`;
  if (matchMedia('(max-width:940px)').matches) $('#askg').style.gridTemplateColumns = 'minmax(0,1fr)';
  $$('[data-agent]').forEach((b) => b.onclick = () => { S.agent = b.dataset.agent; ask(); }); $$('[data-q]').forEach((b) => b.onclick = () => send(b.dataset.q));
  $('#askbar').onsubmit = (e) => { e.preventDefault(); send($('#askq').value); }; $('#askq').onkeydown = (e) => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); send(e.target.value); } }; $('#stop').onclick = () => ctl?.abort();
  const lu = $('#luse'); if (lu) lu.onclick = () => { const m = $('#lmodel').value.trim(); if (m) { LLM.local = { url: $('#lurl').value.trim(), model: m }; ask(); } else $('#lmodel').focus(); };
  drawLog();
}
function drawLog() { const g = $('#log'); if (!g) return; g.innerHTML = S.log.map((m, k) => m.role === 'user' ? `<div class="msg u">${esc(m.content)}</div>` : `<div class="msg a"><div class="who">${esc(m.agent)}, AI</div>${m.steps?.length ? `<p class="steps">Looked up: ${m.steps.map(esc).join('; ')}</p>` : ''}${m.content ? md(m.content) + (!m.live && citedIn(m.content).length ? `<button data-cite="${k}">Show cited items on map</button>` : '') : m.err ? '' : '<p class="mute">Thinking.</p>'}${m.err ? `<p style="color:var(--fail)">${esc(m.err)}</p>` : ''}</div>`).join('') || '<p class="mute">Choose an agent, then ask a question or pick one below.</p>'; $$('[data-cite]', g).forEach((x) => x.onclick = () => { show('cited', citedIn(S.log[x.dataset.cite].content)); go('map'); }); const b = !!ctl; $('#send').disabled = b || !(LLM.sample || LLM.local); $('#stop').hidden = !b; }
async function send(q) {
  q = q.trim(); if (!q || ctl) return; if (!(LLM.sample || LLM.local)) { drawLog(); return; }
  const a = { role: 'assistant', agent: AGENTS[S.agent].name, content: '', steps: [], live: true }, turns = [...S.log.filter((m) => m.content && !m.err).slice(-8).map((m) => ({ role: m.role, content: m.content })), { role: 'user', content: q }];
  while (turns[0].role !== 'user') turns.shift();
  S.log.push({ role: 'user', content: q }, a); ctl = new AbortController(); $('#askq').value = ''; $('#tryq').hidden = true; drawLog(); $('#log').lastElementChild.scrollIntoView({ block: 'nearest' });
  try { a.content = await askAgent(S.agent, turns, { signal: ctl.signal, onText: (t) => { a.content = t; drawLog(); }, onStep: (s) => { a.steps.push(s); drawLog(); } }); }
  catch (e) { const M = { cancelled: 'Stopped.', not_granted: 'Claude was not allowed for this page. Reload to be asked again.', rate_limited: 'The usage limit was reached. Try again later.', session_expired: 'Sign in again to ask Claude.', refused: 'Claude declined this question.' }; a.err = M[e?.code] || (e?.name === 'AbortError' ? 'Stopped.' : e?.code === 'server' || e?.code === 'rounds' ? e.message : 'The answer did not arrive. Try again.'); if (e?.code === 'refused') a.content = ''; else a.content = e?.text ?? a.content; }
  a.live = false; ctl = null; drawLog();
}

/* ---------- frame ---------- */
const VIEWS = { map, overview, trace, impact, requirements, library, changes, ask };
function route() {
  if (!T.documents) return;                       // still loading; boot calls route when the data is in
  const h = location.hash.slice(1), v = Object.keys(VIEWS).find((k) => h === k || h.startsWith(k + '-')) || 'map', id = bySlug[h.slice(v.length + 1)];
  if (id && v === 'trace') S.trace = id; if (id && v === 'library') S.doc = id;
  if (id && v === 'map') M.auto = id;
  stopCad(); stopCad = () => {}; $$('#nav a').forEach((a) => { if (a.getAttribute('href') === '#' + v) { a.setAttribute('aria-current', 'page'); a.parentNode.scrollLeft = a.offsetLeft - a.parentNode.offsetLeft - 60; } else a.removeAttribute('aria-current'); });
  VIEWS[v](); scrollTo(0, 0); if (S.line && v === 'library') $('#hl')?.scrollIntoView({ block: 'center' });
}
main.addEventListener('click', (e) => { const b = e.target.closest('[data-go]'); if (b) open(b.dataset.go); });
const q = $('#q'), hits = $('#hits');
q.oninput = () => { const r = q.value.trim() ? search(q.value, null, 10) : []; hits.hidden = !q.value.trim(); hits.innerHTML = r.map((n) => `<button type="button" data-hit="${esc(n.id)}"><b>${esc(n.plain)}</b><br><span class="small mute">${TYPES[n.type]}, ${esc(label(n))}</span></button>`).join('') || '<p style="padding:10px 14px;margin:0">No item matches.</p>'; };
const pick = (id) => { hits.hidden = true; q.value = ''; open(id); };
hits.onclick = (e) => { const b = e.target.closest('[data-hit]'); if (b) pick(b.dataset.hit); };
$('#find').onsubmit = (e) => { e.preventDefault(); const f = $('[data-hit]', hits); if (f) pick(f.dataset.hit); }; document.addEventListener('click', (e) => { if (!e.target.closest('#find')) hits.hidden = true; }); q.onkeydown = (e) => { if (e.key === 'Escape') hits.hidden = true; };
addEventListener('hashchange', route);
const hot = window.claude?.hot; const snap = () => hot?.snapshot?.(() => ({ what: S.what, limits: S.limits, ecr: S.ecr, title: S.title, why: S.why, agent: S.agent, log: S.log.filter((m) => m.content), filter: S.filter, base: S.base })); document.addEventListener('input', snap); document.addEventListener('click', snap);
const boot = (d) => { Object.assign(S, d || {});
  let k = 0; loadThread(() => $('#load').textContent = `${++k} of 5 files`).then(() => { for (const i of [...Object.keys(T.nodes), ...Object.keys(T.files), 'cad', 'drawing']) bySlug[slug(i)] = i; route(); LLM.ready.then(() => { if (/^#ask/.test(location.hash)) route(); else if ($('#mp')) drawMap(); }); }).catch((e) => { main.innerHTML = `<p class="wait">The thread could not load. ${esc(e.message)}. Reload the page to try again.</p>`; });
  (async () => { try { downloads = window.claude ? await window.claude.use('downloads') : null; } catch { downloads = null; } if (downloads && /^#(library|impact)/.test(location.hash)) route(); })(); };
hot?.ready ? hot.ready(boot) : boot(hot?.data);
window.__S = S; window.__open = open;
}
