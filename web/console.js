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
const chips = (ids) => `<div class="chips">${ids.map((i) => `<button data-go="${esc(i)}" title="${esc(T.nodes[i].title)}">${esc(label(T.nodes[i]))}</button>`).join('')}</div>`;
const go = (h) => { if (location.hash === '#' + h) route(); else location.hash = h; };
const open = (id) => { S.trace = id; go('trace-' + slug(id)); };

/* ---------- system map ---------- */
let play = 0;
const dname = (d) => T.domains[d], M = S.map = { sel: null, pair: null, dom: null, cited: null, wave: 99, roots: null, title: '' };
const pickRoots = (id) => { const e = T.changes.ecrs.find((x) => x.id === id); return e ? [id, ...Object.keys(e.params).map((n) => T.byName[n].id)] : [id]; };
function follow(id) { clearInterval(play); Object.assign(M, { sel: id, pair: null, dom: null, cited: null, answer: null }); M.w = waves(pickRoots(id)); M.wave = matchMedia('(prefers-reduced-motion:reduce)').matches ? 99 : 0; drawMap(); if (M.wave < M.w.list.length - 1) play = setInterval(() => { if (!$('#sys') || ++M.wave >= M.w.list.length - 1) clearInterval(play); if ($('#sys')) drawMap(); }, 750); }
const clearMap = () => { clearInterval(play); Object.assign(M, { sel: null, pair: null, dom: null, cited: null, answer: null }); drawMap(); };
function map() {
  layoutMap(); clearInterval(play);
  const cross = T.links.filter((l) => T.nodes[l.from].domain !== T.nodes[l.to].domain).length;
  main.innerHTML = `<div id="mapg"><section><h1 style="font-size:clamp(24px,2.6vw,32px);margin-bottom:8px">${cross} links tie ${MAP.order.length} engineering domains into one system</h1><div id="mapbox"><svg id="sys" viewBox="0 0 ${MAP.W} ${MAP.H}" role="group" aria-label="System map. Choose a domain, a connection or a dot."></svg></div></section><aside class="panel" id="mp" aria-live="polite"></aside></div>`;
  const s = $('#sys');
  s.innerHTML = `<g id="ribs">${[...MAP.pairs].reverse().map((p) => { const A = MAP.pos[p.a], B = MAP.pos[p.b]; const a = edgeOf(p.a, (B.cx + MAP.W / 2) / 2, (B.cy + MAP.H / 2) / 2), b = edgeOf(p.b, (A.cx + MAP.W / 2) / 2, (A.cy + MAP.H / 2) / 2); return `<path class="rib" data-pair="${p.k}" d="${curve(a, b)}" stroke-width="${(1 + Math.sqrt(p.ls.length) * 1.15).toFixed(1)}"><title>${esc(dname(p.a))} and ${esc(dname(p.b))}, ${p.ls.length} links</title></path>`; }).join('')}</g><g id="wires" pointer-events="none"></g>
  <g pointer-events="none"><circle class="hub" cx="${MAP.W / 2}" cy="${MAP.H / 2}" r="150"/><image id="hubi" x="${MAP.W / 2 - 122}" y="${MAP.H / 2 - 152}" width="244" height="244"/><text class="hubt" id="hub1" x="${MAP.W / 2}" y="${MAP.H / 2 + 112}"></text><text class="hubs" id="hub2" x="${MAP.W / 2}" y="${MAP.H / 2 + 133}"></text></g>
  ${MAP.order.map((d) => { const p = MAP.pos[d]; return `<g class="card" data-dom="${d}" tabindex="0" role="button" aria-label="${esc(dname(d))}, ${p.items.length} items"><rect x="${p.x}" y="${p.y}" width="${MAP.CW}" height="${p.h}" rx="6"/><text x="${p.x + 11}" y="${p.y + 21}">${esc(dname(d))}</text><text class="c" data-c="${d}" x="${p.x + 11}" y="${p.y + 38}"></text></g>`; }).join('')}
  <g id="dots">${T.list.map((n) => `<circle class="dot ${n.status === 'Fail' ? 'Fail' : ['Planned', 'Partial', 'No verification'].includes(n.status) || (n.status === 'Open') ? 'warn' : ''}" data-dot="${esc(n.id)}" cx="${MAP.dot[n.id][0]}" cy="${MAP.dot[n.id][1]}" r="4.7"><title>${esc(label(n))}, ${esc(n.title)}</title></circle>`).join('')}</g>`;
  s.onclick = (e) => { const t = e.target, d = t.closest('[data-dot]'), c = t.closest('[data-dom]'), r = t.closest('[data-pair]'); if (d) follow(d.dataset.dot); else if (c) domain(c.dataset.dom); else if (r) pair(r.dataset.pair); else clearMap(); };
  $$('.card', s).forEach((g) => g.onkeydown = (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); domain(g.dataset.dom); } });
  const mb = $('#mapbox'); mb.scrollLeft = (mb.scrollWidth - mb.clientWidth) / 2;
  if (M.auto) { const id = M.auto; M.auto = null; follow(id); return; }
  if (M.sel) M.w = waves(pickRoots(M.sel)); drawMap();
}
const domain = (d) => { clearInterval(play); Object.assign(M, { dom: d, sel: null, pair: null, cited: null, answer: null }); drawMap(); };
const pair = (k) => { clearInterval(play); Object.assign(M, { pair: k, sel: null, dom: null, cited: null, answer: null }); drawMap(); };
function drawMap() {
  const s = $('#sys'); if (!s) return;
  let lit = null, wires = '', title = 'Radar surveillance unit', sub = 'One system, ' + T.list.length + ' connected items', pic = 'unit', wire = (l, c) => `<path class="wire ${c}" d="${curve(MAP.dot[l[0]], MAP.dot[l[1]])}"/>`;
  if (M.sel) { const n = T.nodes[M.sel], w = M.w; lit = new Set([...w.seen].filter(([, k]) => k <= M.wave).map((x) => x[0])); const last = Math.min(M.wave, w.list.length - 1); wires = [...lit].filter((i) => w.from[i]).map((i) => wire([w.from[i], i], w.seen.get(i) === last && last ? 'new' : '')).join(''); title = n.title.length > 30 ? n.title.slice(0, 28) + '…' : n.title; sub = `${label(n)}, ${dname(n.domain)}`; pic = pictureOf(n.id); }
  else if (M.cited) { lit = new Set(M.cited); wires = T.links.filter((l) => lit.has(l.from) && lit.has(l.to)).map((l) => wire([l.from, l.to], '')).join(''); sub = `${lit.size} items cited by the AI agent`; }
  else if (M.pair) { const p = MAP.pairs.find((x) => x.k === M.pair); lit = new Set(p.ls.flatMap((l) => [l.from, l.to])); wires = p.ls.map((l) => wire([l.from, l.to], '')).join(''); title = `${p.ls.length} links`; sub = `${dname(p.a)} and ${dname(p.b)}`; }
  else if (M.dom) { title = dname(M.dom); sub = `${MAP.pos[M.dom].items.length} items`; }
  s.classList.toggle('sel', !!lit); $('#wires').innerHTML = wires; $('#hub1').textContent = title; $('#hub2').textContent = sub;
  const src = `figures/parts/${pic}.png`; if ($('#hubi').getAttribute('href') !== src) $('#hubi').setAttribute('href', src);
  $$('.dot', s).forEach((d) => { const i = d.dataset.dot; d.classList.toggle('r', !!lit?.has(i)); d.classList.toggle('root', i === M.sel); });
  $$('.rib', s).forEach((r) => { const k = r.dataset.pair, h = M.pair === k || (M.dom && k.split('|').includes(M.dom)); r.classList.toggle('hot', !!h); r.classList.toggle('dim', !!(lit || M.dom) && !h); });
  $$('.card', s).forEach((c) => { const d = c.dataset.dom; c.classList.toggle('on', d === M.dom || (M.pair || '').split('|').includes(d) || (M.sel && T.nodes[M.sel].domain === d)); const it = MAP.pos[d].items, k = lit ? it.filter((n) => lit.has(n.id)).length : 0, f = it.filter((n) => n.status === 'Fail').length, t = $('.c', c); t.textContent = M.dom && M.dom !== d ? `${between(M.dom, d)?.ls.length || 0} links` : lit ? `${k} of ${it.length} reached` : `${it.length} items${f ? `, ${f} failed` : ''}`; if (lit && !M.sel) t.textContent = t.textContent.replace('reached', 'shown'); t.classList.toggle('hit', k > 0); });
  panel();
}
function pairRow(p, other) { const max = MAP.pairs[0].ls.length; return `<button class="pair" data-p="${p.k}"><span>${esc(other ? dname(p.a === other ? p.b : p.a) : dname(p.a) + ' and ' + dname(p.b))}</span><span>${p.ls.length}</span><i style="width:${p.ls.length / max * 100}%"></i></button>`; }
function panel() {
  const P = $('#mp'), opt = (v, t) => `<option value="${esc(v)}" ${M.sel === v ? 'selected' : ''}>${esc(t)}</option>`, keep = P.scrollTop; let h = '';
  const picker = `<label class="small" for="mfollow"><b>Follow a change</b></label><select id="mfollow"><option value="">Choose a starting point</option><optgroup label="Change requests">${T.changes.ecrs.map((e) => opt(e.id, `${e.id} ${e.title}`)).join('')}</optgroup><optgroup label="Problem reports">${T.changes.prs.map((e) => opt(e.id, `${e.id} ${e.title}`)).join('')}</optgroup><optgroup label="Parameters">${T.params.map((p) => opt(p.id, p.title)).join('')}</optgroup></select>`;
  if (M.sel) {
    const n = T.nodes[M.sel], w = M.w, L = w.list, last = Math.min(M.wave, L.length - 1), ds = uniq([...w.seen].filter(([, k]) => k <= last).map(([i]) => T.nodes[i].domain));
    h = `<h2 style="margin:16px 0 4px">${esc(n.title)}</h2><p class="small mute">${TYPES[n.type]} ${esc(label(n))}. ${n.value !== undefined ? 'Now ' + esc(withUnit(n.value, n.unit)) + '.' : ''} ${n.status ? st(n.status) : ''}</p><p><b>${L.length < 2 ? 'Nothing depends on this item.' : `Step ${last} of ${L.length - 1}. ${ds.length} of ${MAP.order.length} domains reached.`}</b></p><div class="row"><button id="mback" ${last ? '' : 'disabled'}>Back</button><button id="mnext" ${last < L.length - 1 ? '' : 'disabled'}>Next</button><button id="mplay" ${L.length < 2 ? 'disabled' : ''}>Replay</button></div>
    ${L.slice(0, last + 1).map((x, i) => i ? `<div class="wave ${i === last ? 'now' : ''}"><h3>Step ${i}, ${x.length} item${x.length > 1 ? 's' : ''}</h3>${chipsMap(x)}</div>` : '').reverse().join('')}<div class="row" style="margin-top:16px"><button id="mtrace">Open its trace</button>${n.type === 'parameter' || n.type === 'change' ? '<button id="mimp">Show the numbers</button>' : ''}</div>`;
  } else if (M.pair) {
    const p = MAP.pairs.find((x) => x.k === M.pair), by = {}; for (const l of p.ls) (by[l.type] ||= []).push(l);
    h = `<h2 style="margin:16px 0 4px">${esc(dname(p.a))} and ${esc(dname(p.b))}</h2><p class="mute">${p.ls.length} links</p>${Object.entries(by).sort((a, b) => /in$/.test(a[0]) - /in$/.test(b[0]) || b[1].length - a[1].length).map(([t, ls]) => `<h3 style="margin-top:14px">${esc(t[0].toUpperCase() + t.slice(1))}, ${ls.length}</h3>${ls.map((l) => `<div class="lnk"><button class="id" data-f="${esc(l.from)}">${esc(label(T.nodes[l.from]))}</button> ${esc(T.nodes[l.from].type === 'part' ? '' : T.nodes[l.from].title)}<br><span class="mute">${esc(t)}</span> <button class="id" data-f="${esc(l.to)}">${esc(label(T.nodes[l.to]))}</button> ${esc(T.nodes[l.to].type === 'part' ? '' : T.nodes[l.to].title)} ${l.suspect ? st('Suspect') : ''}</div>`).join('')}`).join('')}`;
  } else if (M.dom) {
    const it = MAP.pos[M.dom].items, by = {}; for (const n of it) (by[n.type] ||= []).push(n);
    h = `<h2 style="margin:16px 0 8px">${esc(dname(M.dom))}</h2><h3>Connects to</h3>${MAP.pairs.filter((p) => p.a === M.dom || p.b === M.dom).map((p) => pairRow(p, M.dom)).join('')}<h3 style="margin-top:20px">Holds</h3>${Object.entries(by).map(([t, v]) => `<div class="wave"><h3>${plural(t, v.length)}</h3>${chipsMap(v.map((n) => n.id))}</div>`).join('')}`;
  } else if (M.cited) h = `<h2 style="margin:16px 0 8px">Items the AI agent cited</h2>${chipsMap(M.cited)}`;
  else h = `<h2 style="margin:20px 0 4px">Strongest connections</h2><p class="small mute">Choose a domain, a line or a dot. Red dots are failures and amber dots are unfinished.</p>${MAP.pairs.slice(0, 9).map((p) => pairRow(p)).join('')}`;
  const ai = LLM.sample || LLM.local ? `<div class="sec" style="margin-top:22px"><label class="small" for="maq"><b>Ask AI about this view</b></label><form id="mapask"><input id="maq" placeholder="Why are these connected?" value="${esc(M.q || '')}" autocomplete="off"><button class="main" ${ctl ? 'disabled' : ''}>Ask</button></form>${M.answer ? `<div class="msg a" style="margin-top:12px"><div class="who">Thread guide, AI</div>${md(M.answer)}</div>` : ''}</div>` : '';
  P.innerHTML = picker + (M.sel || M.pair || M.dom || M.cited ? '<button id="mclear" style="margin-top:10px">Show whole system</button>' : '') + (M.answer ? ai + h : h + ai); P.scrollTop = keep;
  const on = (q, f) => { const b = $(q, P); if (b) b.onclick = f; };
  $('#mfollow').onchange = (e) => e.target.value ? follow(e.target.value) : clearMap(); on('#mclear', clearMap); on('#mtrace', () => open(M.sel)); on('#mimp', () => { const n = T.nodes[M.sel]; if (n.type === 'change' && n.status !== 'Approved') loadEcr(n.id); else if (n.type === 'parameter') { S.what = { [n.name]: n.value }; S.ecr = ''; } else { go('changes'); return; } go('impact'); });
  on('#mback', () => { clearInterval(play); M.wave = Math.min(M.wave, M.w.list.length - 1) - 1; drawMap(); }); on('#mnext', () => { clearInterval(play); M.wave++; drawMap(); }); on('#mplay', () => follow(M.sel));
  $$('[data-p]', P).forEach((b) => b.onclick = () => pair(b.dataset.p)); $$('[data-f]', P).forEach((b) => b.onclick = () => follow(b.dataset.f));
  const f = $('#mapask'); if (f) { $('#maq').oninput = (e) => M.q = e.target.value; f.onsubmit = (e) => { e.preventDefault(); askMap($('#maq').value.trim()); }; }
}
const chipsMap = (ids) => `<div class="chips">${ids.map((i) => `<button data-f="${esc(i)}" title="${esc(T.nodes[i].title)}">${esc(T.nodes[i].name ? T.nodes[i].title : label(T.nodes[i]))}</button>`).join('')}</div>`;
const citedIn = (s) => uniq(s.match(IDS) || []).filter((i) => T.nodes[i]);
async function askMap(q) {
  if (!q || ctl) return; const see = M.sel ? `the change path from ${M.sel} (${T.nodes[M.sel].title})` : M.pair ? `the links between the domains ${M.pair.replace('|', ' and ')}` : M.dom ? `the domain ${M.dom} (${dname(M.dom)})` : 'the whole system map';
  ctl = new AbortController(); M.answer = 'Thinking.'; panel();
  try { M.answer = await askAgent('thread', [{ role: 'user', content: `I am looking at ${see} on the system map, which groups items by engineering domain. ${q}` }], { signal: ctl.signal, onStep: () => {}, onText: (t) => { M.answer = t; if ($('#mp')) panel(); } }); const c = citedIn(M.answer); if (c.length && $('#sys')) { ctl = null; Object.assign(M, { cited: c, sel: null, pair: null, dom: null, q: '' }); drawMap(); } }
  catch (e) { M.answer = e?.code === 'not_granted' ? 'Claude was not allowed for this page.' : 'The answer did not arrive. Try again.'; }
  ctl = null; if ($('#mp')) panel();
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
  $('#stage').innerHTML = `<h2>${s.t}</h2>` + Object.entries(by).sort((a, b) => (b[0] === 'document') - (a[0] === 'document')).map(([k, v]) => `<h3 class="mute" style="margin-top:18px">${plural(k, v.length)}</h3><div class="items">${v.map((n) => `<button data-go="${esc(n.id)}"><b>${esc(label(n))}</b><span>${esc(n.title)} ${n.status && n.status !== 'Pass' ? st(n.status) : ''}</span></button>`).join('')}</div>`).join('');
}

/* ---------- trace ---------- */
function trace() {
  const n = T.nodes[S.trace], groups = (ls, k) => { const g = {}; for (const l of ls) { const o = T.nodes[l[k]]; (g[l.type + '|' + o.type] ||= []).push([o, l]); } return Object.entries(g).sort((a, b) => a[1].length - b[1].length); };
  const VERB = { 'derives|to': 'Leads to', 'derives|from': 'Comes from', 'satisfied by|from': 'Satisfies', 'verified by|from': 'Verifies', 'implemented by|from': 'Implements', 'used in|to': 'Used in', 'used in|from': 'Uses', 'listed in|to': 'Listed in', 'listed in|from': 'Lists', 'cited in|to': 'Cited in', 'cited in|from': 'Cites', 'feeds|to': 'Feeds', 'feeds|from': 'Computed from', 'constrains|to': 'Limits set by', 'constrains|from': 'Computed as', 'sizes|to': 'Sizes', 'sizes|from': 'Sized by', 'built as|to': 'Built as', 'built as|from': 'Realises', 'controlled by|to': 'Controlled by', 'controlled by|from': 'Controls', 'changes|to': 'Changes', 'changes|from': 'Changed by', 'affects|to': 'Affects', 'affects|from': 'Has problem', 'raised|to': 'Raised', 'raised|from': 'Found by', 'run by|from': 'Runs for', 'needs|to': 'Needs', 'needs|from': 'Needed by', 'concerns|to': 'Concerns', 'concerns|from': 'Has risk', 'input to|to': 'Input to', 'input to|from': 'Has input', 'included in|from': 'Includes', 'leads to|from': 'Prompted by' };
  const verb = (t, d) => VERB[t + '|' + d] || t[0].toUpperCase() + t.slice(1);
  const col = (gs, d) => `<div class="col ${d}">${gs.map(([k, v]) => { const [t, ty] = k.split('|'), sus = v.some((x) => x[1].suspect), cut = v.length > 7; return `<div class="grp" data-bad="${sus || v.some((x) => x[0].status === 'Fail') ? 1 : ''}"><h3>${esc(verb(t, d))}: ${lower(plural(ty, v.length))}</h3>${v.map(([o, l], i) => `<button class="l" data-go="${esc(o.id)}" ${cut && i > 5 ? 'hidden' : ''} title="${esc(o.title)}"><b>${esc(label(o))}</b><span>${o.type === 'test' || o.type === 'part' ? '' : esc(o.title)}</span>${l.suspect ? st('Suspect') : o.status && o.status !== 'Pass' ? st(o.status) : ''}</button>`).join('')}${cut ? `<button class="more small">Show all ${v.length}</button>` : ''}</div>`; }).join('') || `<p class="mute small">${d === 'from' ? 'Nothing upstream' : 'Nothing downstream'}</p>`}</div>`;
  const facts = [], add = (k, v) => v !== undefined && v !== '' && facts.push([k, v]);
  add('Status', n.status && st(n.status)); add('Revision', n.rev && esc(n.rev)); add('Date', n.date && esc(n.date)); add('Method', n.method && esc(n.method)); add('Stakeholder', n.owner && esc(n.owner)); add('Severity', n.severity && esc(n.severity)); add('Risk score', n.score && esc(n.score)); add('Level', n.kind && esc(n.kind));
  if (n.value !== undefined) add('Value', `<b>${esc(withUnit(n.value, n.unit))}</b>`); if (n.expr) add('Formula', `<code>${esc(n.expr.replace(/\b(\d+)\.0\b/g, '$1'))}</code>`); if (n.name) add('Model name', `<code>${esc(n.name)}</code>`);
  if (n.constraint) { const m = T.byName[n.constraint[0]]; add('Now', `<b>${esc(withUnit(T.base[m.name], m.unit))}</b>, limit ${n.constraint[1] === '>=' ? 'at least' : 'at most'} ${esc(withUnit(n.constraint[2], m.unit))}`); }
  const src = T.files[n.file], ln = mainLine(n.id);
  const res = T.results.filter((r) => r.req === n.id || r.tc === n.id);
  main.innerHTML = `<div class="chain" aria-label="Line from need to evidence">${ln.map((i, k) => (k ? '<i>›</i>' : '') + `<button class="${i === n.id ? 'on' : ''}" data-go="${esc(i)}"><b>${esc(label(T.nodes[i]))}</b>${T.nodes[i].type === 'test' ? 'Automated test' : esc(T.nodes[i].title.slice(0, 46))}</button>`).join('')}</div>
  <div id="graph"><svg aria-hidden="true"></svg>${col(groups(T.in[n.id], 'from'), 'from')}<article id="focus"><span class="mute small">${TYPES[n.type]}</span> <span class="small">${esc(label(n))}</span><h1>${esc(n.title)}</h1>${n.text ? `<p>${linkIds(esc(n.text))}</p>` : ''}<dl>${facts.map((f) => `<dt>${f[0]}</dt><dd>${f[1]}</dd>`).join('')}</dl>
  <div class="row">${n.type === 'document' ? `<button class="main" id="read">Read document</button>` : ''}${n.type === 'parameter' ? '<button class="main" id="try">Try another value</button>' : ''}${n.type === 'change' ? '<button class="main" id="tryecr">Show its impact</button>' : ''}${src ? `<button id="src">Open source${n.line ? ', line ' + n.line : ''}</button>` : ''}${n.type === 'cad' ? '<button class="main" id="cadb">Open 3D model</button>' : ''}<button id="onmap">Show on map</button><button id="askb">Ask AI about this</button></div></article>${col(groups(T.out[n.id], 'to'), 'to')}</div>
  <div class="grid half sec"><section>${res.length ? `<h2>Verification results</h2>${table(['Case', 'Requirement', 'Result', 'State', 'Source'], res.map((r) => [ref(r.tc), ref(r.req), esc(r.text), st(r.state), esc(r.source)]))}` : `<h2>Verification results</h2><p class="mute">No result is recorded against this item.</p>`}</section>
  <section><h2>If this item changes</h2>${Object.entries(reach(n.id)).map(([k, v]) => `<h3 style="margin-top:12px">${esc(k)}, ${v.length}</h3>${chips(v)}`).join('') || '<p class="mute">Nothing else depends on it.</p>'}</section></div>`;
  $$('.more').forEach((b) => b.onclick = () => { $$('[hidden]', b.parentNode).forEach((x) => x.hidden = false); b.remove(); wires(); });
  const on = (s, f) => { const b = $(s); if (b) b.onclick = f; };
  on('#read', () => { S.doc = n.id; go('library-' + slug(n.id)); }); on('#src', () => { S.doc = n.file; S.line = n.line || 0; go('library-' + slug(n.file)); }); on('#try', () => { S.what = { [n.name]: n.value }; S.limits = {}; S.ecr = ''; go('impact'); });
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
  <h2 class="sec">Work this creates</h2>${[['Verification cases to repeat', w.cases], ['Documents to rebuild', w.documents], ['CAD and parts to rebuild', w.cad], ['Hazards and risks to review', w.hazards]].filter((x) => x[1].length).map(([k, v]) => `<h3 style="margin-top:14px">${k}, ${v.length}</h3>${chips(v)}`).join('')}
  ${w.cases.some((c) => /NET/.test(c)) ? '<p class="small mute" style="margin-top:14px">Tracking accuracy comes from simulation and is not recomputed here. The network cases must be run again.</p>' : ''}`;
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
async function save(name, blob, note) { try { await downloads.save({ filename: name, data: blob }); note.textContent = 'Saved.'; } catch (e) { note.textContent = e?.code === 'cancelled' || e?.code === 'declined' ? '' : 'The download did not go through.'; } }
function library() {
  const ph = {}; for (const d of T.documents) (ph[d.phase] ||= []).push(d);
  const order = ['Management', 'Concept', 'Requirements', 'Architecture', 'Analysis', 'Hardware design', 'Software', 'Specialty engineering', 'Verification', 'VV&A'];
  const btn = (k, t) => `<button data-doc="${esc(k)}" class="${S.doc === k ? 'on' : ''}">${esc(t)}</button>`, fs = Object.keys(T.files);
  main.innerHTML = `<div class="grid lib"><div class="side"><h3 style="margin-top:0">3D and drawings</h3>${btn('cad', 'Radar unit, 3D model')}${btn('drawing', 'General arrangement drawing')}${order.map((p) => `<h3>${esc(p)}</h3>${ph[p].map((d) => btn(d.id, d.title)).join('')}`).join('')}<h3>SysML v2 model</h3>${fs.filter((f) => f.startsWith('model')).map((f) => btn(f, f.slice(6))).join('')}<h3>Software and tests</h3>${fs.filter((f) => !f.startsWith('model')).map((f) => btn(f, f.replace('software/', ''))).join('')}</div><article class="doc" id="doc"></article></div>`;
  $$('[data-doc]').forEach((b) => b.onclick = () => { S.doc = b.dataset.doc; S.line = 0; go('library-' + slug(S.doc)); });
  $('.side .on')?.scrollIntoView({ block: 'nearest' });
  const D = $('#doc'), note = '<span id="dnote" class="small mute" role="status"></span>', get = (l) => downloads ? l.map(([t, u]) => `<button data-u="${esc(u)}">${t}</button>`).join('') : '';
  if (T.docs[S.doc]) {
    const d = T.documents.find((x) => x.id === S.doc), sus = T.in[S.doc].filter((l) => l.suspect);
    D.innerHTML = `<p class="mute small" style="margin:0">${d.id}, revision ${d.rev}, ${d.date}</p><h1>${esc(d.title)}</h1><div class="row" style="margin:14px 0"><button id="dtrace">Show its links</button>${get([['Word', `word/${d.id}.docx`], ['PDF', `pdf/${d.id}.pdf`]])}${note}</div>${sus.length ? `<div class="verdict bad"><b>Out of date.</b><p>Written against ${sus.map((l) => `${ref(l.from)} revision ${esc(l.written)}, now ${esc(T.nodes[l.from].rev)}`).join(', and ')}.</p></div>` : ''}<div id="body"></div><h2>Revision history</h2>${table(['Revision', 'Date', 'Change'], d.hist.map((h) => h.map(esc)))}`;
    const B = $('#body'); B.innerHTML = T.docs[S.doc];                                    // built by our own pipeline from the repository
    $$('table', B).forEach((t) => { const w = document.createElement('div'); w.className = 'scroll'; t.replaceWith(w); w.append(t); });
    $$('img', B).forEach((i) => { const p = document.createElement('p'); p.className = 'cap'; p.textContent = i.alt; i.after(p); });
    const walk = document.createTreeWalker(B, NodeFilter.SHOW_TEXT), ns = []; while (walk.nextNode()) if (walk.currentNode.data.match(IDS)) ns.push(walk.currentNode);
    for (const x of ns) { const s = document.createElement('span'); s.innerHTML = linkIds(esc(x.data)); x.replaceWith(s); }
    $('#dtrace').onclick = () => open(S.doc);
  } else if (S.doc === 'cad') {
    D.innerHTML = `<h1>Radar surveillance unit</h1><p class="mute">Built from the model parameters by cad/build_cad.py. Drag to turn. Choose a part to trace it.</p><div id="cad"><p id="cadp">Loading 3D model.</p></div><div class="row" style="margin:12px 0">${get([['STEP', 'cad/CAIRN_RSU_assembly.step'], ['GLB', 'cad/CAIRN_RSU_assembly.glb'], ['Parts list', 'cad/CAIRN_EBOM.csv']])}${note}</div>${table(['Part', 'Description', 'Details'], T.list.filter((n) => n.type === 'cad').map((n) => [ref(n.id), esc(n.title), esc(n.text)]))}`; cad();
  } else if (S.doc === 'drawing') D.innerHTML = `<h1>General arrangement drawing</h1><div class="row" style="margin:12px 0">${get([['PDF', 'cad/CRN-1000_general_arrangement.pdf']])}${note}</div><img src="figures/drawing.png" alt="General arrangement drawing of the radar surveillance unit in side, front, top and pictorial views">`;
  else {
    const L = T.files[S.doc].split('\n'); D.style.maxWidth = '1100px';
    D.innerHTML = `<h1 style="font-size:26px">${esc(S.doc)}</h1><p class="mute">${L.length} lines</p><pre class="code">${L.map((x, i) => `<span class="${i + 1 === S.line ? 'hl' : ''}" ${i + 1 === S.line ? 'id="hl"' : ''}><span class="ln">${i + 1}</span>${linkIds(esc(x)) || ' '}</span>`).join('\n')}</pre>`; $('#hl')?.scrollIntoView({ block: 'center' });
  }
  $$('[data-u]', D).forEach((b) => b.onclick = async () => { const [dir, name] = b.dataset.u.split('/'), n = $('#dnote'); n.textContent = 'Preparing the file.'; try { let blob; if (dir === 'cad' && !name.endsWith('.glb')) blob = await (await fetch(b.dataset.u)).blob(); else { blob = new Blob([await unpack(dir, name)], { type: dir === 'cad' ? 'model/gltf-binary' : dir === 'pdf' ? 'application/pdf' : 'application/vnd.openxmlformats-officedocument.wordprocessingml.document' }); } save(name, blob, n); } catch { n.textContent = 'The file could not be read.'; } });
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
function drawLog() { const g = $('#log'); if (!g) return; g.innerHTML = S.log.map((m, k) => m.role === 'user' ? `<div class="msg u">${esc(m.content)}</div>` : `<div class="msg a"><div class="who">${esc(m.agent)}, AI</div>${m.steps?.length ? `<p class="steps">Looked up: ${m.steps.map(esc).join('; ')}</p>` : ''}${m.content ? md(m.content) + (!m.live && citedIn(m.content).length ? `<button data-cite="${k}">Show cited items on map</button>` : '') : m.err ? '' : '<p class="mute">Thinking.</p>'}${m.err ? `<p style="color:var(--fail)">${esc(m.err)}</p>` : ''}</div>`).join('') || '<p class="mute">Choose an agent, then ask a question or pick one below.</p>'; $$('[data-cite]', g).forEach((x) => x.onclick = () => { Object.assign(M, { cited: citedIn(S.log[x.dataset.cite].content), sel: null, pair: null, dom: null, answer: null }); go('map'); }); const b = !!ctl; $('#send').disabled = b || !(LLM.sample || LLM.local); $('#stop').hidden = !b; }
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
  if (id && v === 'map') { M.sel = id; M.pair = M.dom = M.cited = null; M.wave = 99; } clearInterval(play);
  stopCad(); stopCad = () => {}; $$('#nav a').forEach((a) => { if (a.getAttribute('href') === '#' + v) { a.setAttribute('aria-current', 'page'); a.parentNode.scrollLeft = a.offsetLeft - a.parentNode.offsetLeft - 60; } else a.removeAttribute('aria-current'); });
  VIEWS[v](); scrollTo(0, 0); if (S.line && v === 'library') $('#hl')?.scrollIntoView({ block: 'center' });
}
main.addEventListener('click', (e) => { const b = e.target.closest('[data-go]'); if (b) open(b.dataset.go); });
const q = $('#q'), hits = $('#hits');
q.oninput = () => { const r = q.value.trim() ? search(q.value, null, 10) : []; hits.hidden = !q.value.trim(); hits.innerHTML = r.map((n) => `<button type="button" data-hit="${esc(n.id)}"><b>${esc(label(n))}</b> ${esc(n.title)}<br><span class="small mute">${TYPES[n.type]}</span></button>`).join('') || '<p style="padding:10px 14px;margin:0">No item matches.</p>'; };
const pick = (id) => { hits.hidden = true; q.value = ''; open(id); };
hits.onclick = (e) => { const b = e.target.closest('[data-hit]'); if (b) pick(b.dataset.hit); };
$('#find').onsubmit = (e) => { e.preventDefault(); const f = $('[data-hit]', hits); if (f) pick(f.dataset.hit); }; document.addEventListener('click', (e) => { if (!e.target.closest('#find')) hits.hidden = true; }); q.onkeydown = (e) => { if (e.key === 'Escape') hits.hidden = true; };
addEventListener('hashchange', route);
const hot = window.claude?.hot; const snap = () => hot?.snapshot?.(() => ({ what: S.what, limits: S.limits, ecr: S.ecr, title: S.title, why: S.why, agent: S.agent, log: S.log.filter((m) => m.content), filter: S.filter, base: S.base })); document.addEventListener('input', snap); document.addEventListener('click', snap);
const boot = (d) => { Object.assign(S, d || {});
  let k = 0; loadThread(() => $('#load').textContent = `${++k} of 4 files`).then(() => { for (const i of [...Object.keys(T.nodes), ...Object.keys(T.files), 'cad', 'drawing']) bySlug[slug(i)] = i; route(); LLM.ready.then(() => { if (/^#ask/.test(location.hash)) route(); else if ($('#mp')) panel(); }); }).catch((e) => { main.innerHTML = `<p class="wait">The thread could not load. ${esc(e.message)}. Reload the page to try again.</p>`; });
  (async () => { try { downloads = window.claude ? await window.claude.use('downloads') : null; } catch { downloads = null; } if (downloads && /^#(library|impact)/.test(location.hash)) route(); })(); };
hot?.ready ? hot.ready(boot) : boot(hot?.data);
window.__S = S; window.__open = open;
}
