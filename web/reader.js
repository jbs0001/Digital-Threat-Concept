/* Documents joined to the thread: passages for every item, live numbers, and what a change would do on the page. */
const DOC_IDS = /\b(?:NEED-\d\d|SYS-\d{3}|HW-\d{3}|SW-[A-Z]{3}-\d{3}|UC-\d\d|TC-[A-Z]{3}-\d\d|ECR-\d{3}|PR-\d{3}|CAIRN-[A-Z]{3}-\d{3}|HAZ-\d\d|RSK-\d\d|CRN-\d{4}|[PM]-\d{3})\b/g;
const HTML = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const docDom = (d) => (docDom.kept ||= {})[d] ||= (() => { const t = document.createElement('template'); t.innerHTML = T.docs[d]; return t.content; })();
const isDoc = (id) => T.nodes[id]?.type === 'document';
const docInfo = (id) => T.documents.find((d) => d.id === id);

/* The words around an item in one document: the first sentence that names it, or the table row. */
function passage(d, id) {
  const D = docDom(d), at = T.places[d][id], els = at.map((b) => D.querySelector(`[data-b="${b}"]`)), el = els.find((e) => /^(P|LI)$/.test(e.tagName)) || els.find((e) => e.tagName === 'TR') || els[0];
  let h = el; while (h && !/^H[23]$/.test(h.tagName)) h = h.previousElementSibling || h.parentElement;
  const m = [...el.querySelectorAll('[data-v],[data-ref]')].find((e) => (e.dataset.v || e.dataset.ref) === id), key = m ? m.textContent : id; let s;
  if (el.tagName === 'TR') { const c = [...el.cells].map((x) => x.textContent.trim().replace(/\.$/, '')).filter((x) => x && !/^[a-z]+[A-Z]\w*$/.test(x) && (x.includes(key) || x.replace(DOC_IDS, '').replace(/[\s,()A-Z]/g, ''))), k = c.findIndex((x) => x.includes(key)); s = c.slice(Math.max(0, Math.min(k, 1)), 3 + Math.max(0, Math.min(k, 1))).join(', '); if (el.parentElement.tagName === 'THEAD') s = 'A table comparing ' + c.slice(1).join(', '); }
  else if (el.tagName === 'PRE') s = 'A formula: ' + el.textContent.trim();
  else { const all = el.textContent.trim().split(/(?<=[.?!]) (?=[A-Z0-9*])/); s = all.find((x) => x.includes(key)) || all[0]; }
  const name = (i) => T.nodes[i] ? `“${T.nodes[i].plain}”` : i, shown = T.nodes[key] ? name(key) : key; s = s.replace(DOC_IDS, name);            // names, not reference numbers
  if (s.length > 190) { const i = Math.max(0, s.indexOf(shown) - 90); s = (i ? '…' : '') + s.slice(i, i + 185).trim() + '…'; }
  return { b: +el.dataset.b, n: at.length, head: h?.textContent || '', prose: /^(P|LI)$/.test(el.tagName), html: HTML(s).replace(HTML(shown), (k) => `<b>${k}</b>`) };
}
/* Every document that names an item, most useful first. */
function writtenIn(id) {
  const main = new Set(T.out[id].filter((l) => ['used in', 'cited in'].includes(l.type)).map((l) => l.to));
  return Object.keys(T.places).filter((d) => d !== id && T.places[d][id]).map((d) => ({ d, ...passage(d, id) })).sort((a, b) => main.has(b.d) - main.has(a.d) || b.prose - a.prose || b.n - a.n);
}

/* A change, as old and new numbers. Text names the change in the banner. */
function overlay(text, before, after, past, own) {
  const c = compare(before, after); return { text, past, own, v: Object.fromEntries([...c.params, ...c.measures].map((m) => [m.id, m])) };
}
function overlayOf(id, value) {
  const e = T.changes.ecrs.find((x) => x.id === id), n = T.nodes[id];
  if (e) return e.status === 'Approved' ? overlay(n.plain, pickOf(e.params, 0), {}, true) : overlay(n.plain, {}, pickOf(e.params, 1));
  if (n.type === 'parameter' && value !== undefined && value !== null) return overlay(`${n.plain} at ${withUnit(value, n.unit)}`, {}, { [n.name]: value });
  return null;
}

/* Put a document in a box and join it to the thread.
   opt: over (a change to show), open(id) for documents, card(id) extra buttons, act(button), hover(id or null), pick(id), scroller */
function mountDoc(box, d, opt) {
  box.replaceChildren(docDom(d).cloneNode(true)); box.classList.add('live');                    // built by our own pipeline from the repository
  const $a = (s) => [...box.querySelectorAll(s)];
  for (const t of $a('table')) { const w = document.createElement('div'); w.className = 'scroll'; t.replaceWith(w); w.append(t); }
  for (const i of $a('img')) { const p = document.createElement('p'); p.className = 'cap'; p.textContent = i.alt; i.after(p); }
  const walk = document.createTreeWalker(box, NodeFilter.SHOW_TEXT), ns = []; while (walk.nextNode()) if (!walk.currentNode.parentElement.closest('[data-v],[data-ref]') && walk.currentNode.data.match(DOC_IDS)) ns.push(walk.currentNode);
  for (const x of ns) { const s = document.createElement('span'); s.innerHTML = HTML(x.data).replace(DOC_IDS, (m) => T.nodes[m] && m !== d ? `<span data-ref="${m}">${m}</span>` : m); x.replaceWith(...s.childNodes); }
  const of = (e) => e.dataset.v || e.dataset.ref; let moved = 0;
  for (const e of $a('[data-v],[data-ref]')) {
    const id = of(e), n = T.nodes[id]; if (!n) { e.replaceWith(...e.childNodes); continue; }
    e.setAttribute('role', 'button'); e.tabIndex = 0; e.title = e.closest('pre') ? n.plain : `${n.plain}. Choose to see where it comes from.`;
    const o = e.dataset.v && opt.over?.v[id];
    if (o) { const a = withUnit(o.from, o.unit), b = withUnit(o.to, o.unit); if (a !== b) { const now = e.textContent; e.innerHTML = opt.over.past ? `<s>${HTML(a)}</s> <ins>${HTML(now)}</ins>` : `<s>${HTML(now)}</s> <ins>${HTML(b)}</ins>`; e.classList.add('moved'); moved++; } }
  }
  const marks = (id) => $a('[data-v],[data-ref]').filter((e) => of(e) === id), light = (id) => { for (const e of $a('.lit')) e.classList.remove('lit'); if (id) for (const e of marks(id)) e.classList.add('lit'); };
  const S = opt.scroller, bring = (e) => { const r = e.getBoundingClientRect(); if (S && S.scrollHeight > S.clientHeight + 4 && getComputedStyle(S).overflowY !== 'visible') S.scrollTop += r.top - S.getBoundingClientRect().top - S.clientHeight * .35; else scrollTo({ top: scrollY + r.top - innerHeight * .35 }); };
  const shut = () => { box.querySelector('.card')?.remove(); };
  const card = (e) => {
    const id = of(e), n = T.nodes[id], others = Object.keys(T.places).filter((x) => x !== d && T.places[x][id]).length, from = n.type === 'measure' ? ins(id, 'feeds') : [], o = opt.over?.v[id]; shut(); light(id);
    const c = document.createElement('div'); c.className = 'card'; c.setAttribute('role', 'dialog'); c.setAttribute('aria-label', n.plain);
    c.innerHTML = `<button class="x" aria-label="Close">×</button><b class="t">${HTML(n.plain)}</b><p class="mute small">${HTML(T.plain.types[n.type])}</p>${n.value !== undefined ? `<p>${o && withUnit(o.from, o.unit) !== withUnit(o.to, o.unit) ? `<s>${HTML(withUnit(o.from, o.unit))}</s> <b>${HTML(withUnit(o.to, o.unit))}</b>` : `<b>${HTML(withUnit(n.value, n.unit))}</b>, read from the design model.`}</p>` : n.status ? `<p>Status: <b>${HTML(n.status)}</b></p>` : ''}${from.length ? `<p class="small">Calculated from ${from.slice(0, 3).map((i) => HTML(T.nodes[i].plain.toLowerCase())).join(', ')}${from.length > 3 ? ` and ${from.length - 3} more` : ''}.</p>` : ''}<p class="small">${others ? `Also in ${others} other document${others > 1 ? 's' : ''}.` : 'This is the only document that names it.'}</p><div class="row">${opt.card(id)}</div>`;
    box.append(c); const b = box.getBoundingClientRect(), r = e.getClientRects()[0]; c.style.left = Math.max(0, Math.min(r.left - b.left, b.width - c.offsetWidth)) + 'px'; c.style.top = r.bottom - b.top + 6 + 'px';
    if (S && r.bottom + c.offsetHeight + 12 > Math.min(innerHeight, S.getBoundingClientRect().bottom) && r.top - c.offsetHeight - 6 > S.getBoundingClientRect().top) c.style.top = r.top - b.top - c.offsetHeight - 6 + 'px';
    c.onclick = (ev) => { if (ev.target.closest('.x')) { shut(); light(null); e.focus({ preventScroll: true }); opt.pick?.(null); } else { const k = ev.target.closest('button'); if (k) opt.act(k, id); } }; opt.pick?.(id);
  };
  const hit = (e) => e.target.closest?.('[data-v],[data-ref]');
  const act = (e) => { const m = hit(e); if (!m) { if (!e.target.closest('.card')) { shut(); light(null); opt.pick?.(null); } return; } const id = of(m); if (isDoc(id)) opt.open(id); else card(m); };
  box.onclick = act; box.onkeydown = (e) => { if ((e.key === 'Enter' || e.key === ' ') && hit(e)) { e.preventDefault(); act(e); } if (e.key === 'Escape') { shut(); light(null); } };
  if (opt.hover) { box.onpointerover = (e) => { const m = hit(e); if (m && e.pointerType !== 'touch') opt.hover(of(m)); }; box.onpointerout = (e) => { if (hit(e)) opt.hover(null); }; }
  /* Go to the nth place that names an item. */
  const jump = (id, k = 0) => { const at = T.places[d][id]; if (!at) return; const el = box.querySelector(`[data-b="${at[k % at.length]}"]`), e = [...el.querySelectorAll('[data-v],[data-ref]')].find((x) => of(x) === id) || el; shut(); light(id); for (const x of $a('.here')) x.classList.remove('here'); el.classList.add('here'); bring(e); };
  const jumpMoved = (k) => { const e = $a('.moved')[k]; if (e) { for (const x of $a('.here')) x.classList.remove('here'); e.classList.add('here'); bring(e); } };
  return { moved, jump, jumpMoved, light };
}
