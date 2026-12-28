'use strict';
{
const P = window.Plan, $ = (s) => document.querySelector(s);
const esc = (v) => String(v ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const mem = { get(k) { try { return localStorage.getItem(k); } catch { return null; } }, set(k, v) { try { localStorage.setItem(k, v); } catch { /* stockage indisponible */ } } };
const PROD = 'https://bi-gee.vercel.app', TZ = Intl.DateTimeFormat().resolvedOptions().timeZone || 'Africa/Lome';
let lang = mem.get('bigee-lang') || (/^en/i.test(navigator.language || '') ? 'en' : 'fr');
const L = (fr, en) => (lang === 'en' ? en : fr);
const loc = () => (lang === 'en' ? 'en-GB' : 'fr-FR');
const nf = (n) => new Intl.NumberFormat(loc(), { maximumFractionDigits: 2 }).format(+n || 0);
const money = (n, u) => (u === '$' || !u ? '$' + new Intl.NumberFormat('en-US', { maximumFractionDigits: 0 }).format(+n || 0) : nf(n) + ' ' + u);
const fd = (day, o) => new Intl.DateTimeFormat(loc(), { timeZone: 'UTC', ...o }).format(P.num(day) * 864e5);
const cap = (s) => s.charAt(0).toUpperCase() + s.slice(1);
const hm = (t) => (t ? (lang === 'en' ? t : t.replace(':', 'h').replace(/^0/, '').replace(/h00$/, 'h')) : '');
const today = () => P.today(TZ);
const uid = () => (crypto.randomUUID ? crypto.randomUUID() : Date.now().toString(36) + Math.random().toString(36).slice(2));

// ---------- icônes et domaines ----------
// Chaque icône : [teinte légère, trait]. Phosphor Icons (© 2020 Phosphor Icons, licence MIT), sauf la bague et les petits signes.
const IC = {
  home: ['M40,216H216V120a8,8,0,0,0-2.34-5.66l-80-80a8,8,0,0,0-11.32,0l-80,80A8,8,0,0,0,40,120Z', 'M40,216H216V120a8,8,0,0,0-2.34-5.66l-80-80a8,8,0,0,0-11.32,0l-80,80A8,8,0,0,0,40,120Z'],
  cal: ['M40,88H216V48a8,8,0,0,0-8-8H48a8,8,0,0,0-8,8Z', 'M48 40h160a8 8 0 018 8v160a8 8 0 01-8 8h-160a8 8 0 01-8-8v-160a8 8 0 018-8zM176 24L176 56M80 24L80 56M40 88L216 88'],
  grid: ['M56 48h48a8 8 0 018 8v48a8 8 0 01-8 8h-48a8 8 0 01-8-8v-48a8 8 0 018-8zM152 48h48a8 8 0 018 8v48a8 8 0 01-8 8h-48a8 8 0 01-8-8v-48a8 8 0 018-8zM56 144h48a8 8 0 018 8v48a8 8 0 01-8 8h-48a8 8 0 01-8-8v-48a8 8 0 018-8zM152 144h48a8 8 0 018 8v48a8 8 0 01-8 8h-48a8 8 0 01-8-8v-48a8 8 0 018-8z', 'M152 144h48a8 8 0 018 8v48a8 8 0 01-8 8h-48a8 8 0 01-8-8v-48a8 8 0 018-8zM56 48h48a8 8 0 018 8v48a8 8 0 01-8 8h-48a8 8 0 01-8-8v-48a8 8 0 018-8zM152 48h48a8 8 0 018 8v48a8 8 0 01-8 8h-48a8 8 0 01-8-8v-48a8 8 0 018-8zM56 144h48a8 8 0 018 8v48a8 8 0 01-8 8h-48a8 8 0 01-8-8v-48a8 8 0 018-8z'],
  book: ['M160,56a32,32,0,0,0-32,32A32,32,0,0,0,96,56H24V200H96a32,32,0,0,1,32,32,32,32,0,0,1,32-32h72V56Z', 'M128,88a32,32,0,0,1,32-32h72V200H160a32,32,0,0,0-32,32M24,200H96a32,32,0,0,1,32,32V88A32,32,0,0,0,96,56H24Z'],
  spirituel: ['M167.31,211.31l18.35,18.35a8,8,0,0,0,11.31,0L229.66,197a8,8,0,0,0,0-11.31l-18.35-18.35ZM44.69,167.31,26.34,185.66a8,8,0,0,0,0,11.31L59,229.66a8,8,0,0,0,11.31,0l18.35-18.35Z', 'M141.78,16h0A13.77,13.77,0,0,1,155,25.78L192,148l20.27,20.27-45,43-29.94-29.94A32,32,0,0,1,128,158.75v-129A13.78,13.78,0,0,1,141.78,16ZM167.31,211.31l18.35,18.35a8,8,0,0,0,11.31,0L229.66,197a8,8,0,0,0,0-11.31l-18.35-18.35M118.63,181.37,88.69,211.31l-44-44L64,148,101,25.78A13.77,13.77,0,0,1,114.22,16h0A13.78,13.78,0,0,1,128,29.78v129A32,32,0,0,1,118.63,181.37ZM44.69,167.31,26.34,185.66a8,8,0,0,0,0,11.31L59,229.66a8,8,0,0,0,11.31,0l18.35-18.35'],
  sante: ['M64 56h24a8 8 0 018 8v128a8 8 0 01-8 8h-24a8 8 0 01-8-8v-128a8 8 0 018-8zM168 56h24a8 8 0 018 8v128a8 8 0 01-8 8h-24a8 8 0 01-8-8v-128a8 8 0 018-8z', 'M64 56h24a8 8 0 018 8v128a8 8 0 01-8 8h-24a8 8 0 01-8-8v-128a8 8 0 018-8zM168 56h24a8 8 0 018 8v128a8 8 0 01-8 8h-24a8 8 0 01-8-8v-128a8 8 0 018-8zM200,80h24a8,8,0,0,1,8,8v80a8,8,0,0,1-8,8H200M56,176H32a8,8,0,0,1-8-8V88a8,8,0,0,1,8-8H56M96 128L160 128M232 128L248 128M8 128L24 128'],
  relation: ['M128,224S24,168,24,102A54,54,0,0,1,78,48c22.59,0,41.94,12.31,50,32,8.06-19.69,27.41-32,50-32a54,54,0,0,1,54,54C232,168,128,224,128,224Z', 'M128,224S24,168,24,102A54,54,0,0,1,78,48c22.59,0,41.94,12.31,50,32,8.06-19.69,27.41-32,50-32a54,54,0,0,1,54,54C232,168,128,224,128,224Z'],
  finances: ['M40,184a16,16,0,0,0,16,16H216a8,8,0,0,0,8-8V80a8,8,0,0,0-8-8H56A16,16,0,0,1,40,56Z', 'M40,56V184a16,16,0,0,0,16,16H216a8,8,0,0,0,8-8V80a8,8,0,0,0-8-8H56A16,16,0,0,1,40,56h0A16,16,0,0,1,56,40H192M176 132a4 4 0 108 0a4 4 0 10-8 0'],
  carriere: ['M128,144a191.14,191.14,0,0,1-96-25.68h0V200a8,8,0,0,0,8,8H216a8,8,0,0,0,8-8V118.31A191.08,191.08,0,0,1,128,144Z', 'M112 112L144 112M40 64h176a8 8 0 018 8v128a8 8 0 01-8 8h-176a8 8 0 01-8-8v-128a8 8 0 018-8zM168,64V48a16,16,0,0,0-16-16H104A16,16,0,0,0,88,48V64M224,118.31A191.09,191.09,0,0,1,128,144a191.14,191.14,0,0,1-96-25.68'],
  mariage: ['M96 28h64l24 28-56 48-56-48z', 'M96 28h64l24 28-56 48-56-48zM72 56h112M64 164a64 64 0 10128 0 64 64 0 10-128 0'],
  check: ['', 'M56 136l48 48L204 76'],
  plus: ['', 'M128 44v168M44 128h168'],
  minus: ['', 'M44 128h168'],
  x: ['', 'M64 64l128 128M192 64L64 192'],
  left: ['', 'M160 48l-80 80 80 80'],
  right: ['', 'M96 48l80 80-80 80'],
  down: ['', 'M48 96l80 80 80-80'],
};
const ic = (n) => `<svg class="i" viewBox="0 0 256 256" aria-hidden="true">${IC[n][0] && `<path class="tint" d="${IC[n][0]}"/>`}<path pathLength="1" d="${IC[n][1]}"/></svg>`;
const DOM = { spirituel: ['Spirituel', 'Spiritual'], sante: ['Santé', 'Health'], relation: ['Relation', 'Relationship'], finances: ['Finances', 'Finances'], carriere: ['Carrière', 'Career'], mariage: ['Mariage', 'Wedding'] };
const dn = (k) => L(...(DOM[k] || [k, k]));
const WHO = { Diana: ['Diana', 'Diana'], Daniel: ['Daniel', 'Daniel'], Ensemble: ['Ensemble', 'Together'], Chacun: ['Chacun', 'Each of us'] };
const wn = (w) => L(...WHO[w]);
const PC = { Diana: ['di', 'Di'], Daniel: ['da', 'Da'], Ensemble: ['en', '2'] };
const tt = (o) => (lang === 'en' && o.title_en) || o.title;

// ---------- état et données ----------
const TABLES = ['plan_items', 'plan_logs', 'plan_goals', 'plan_readings', 'plan_income'];
let supa = null, demo = false, ME = null, user = null, view = 'jour', sel = today(), month = sel.slice(0, 7), domain = null, filter = '', sheet = null, chan = null;
let D = { plan_items: [], plan_logs: [], plan_goals: [], plan_readings: [], plan_income: [] };
const me = () => ME.name, other = () => P.PEOPLE.find((p) => p !== me());
let toastT; const toast = (t) => { const e = $('#toast'); e.textContent = t; e.classList.add('on'); clearTimeout(toastT); toastT = setTimeout(() => e.classList.remove('on'), 2800); };

async function load() {
  const rs = await Promise.all(TABLES.map(async (t) => {
    let all = [];
    for (let i = 0; ; i += 1000) { // la base renvoie 1000 lignes au plus par appel
      const r = await supa.from(t).select('*').order(t === 'plan_logs' ? 'day' : 'id').order(t === 'plan_logs' ? 'item_id' : 'id').range(i, i + 999);
      if (r.error) return r;
      all = all.concat(r.data); if (r.data.length < 1000) return { data: all };
    }
  }));
  const bad = rs.find((r) => r.error); if (bad) throw bad.error;
  TABLES.forEach((t, i) => (D[t] = rs[i].data));
  mem.set('bigee-cache', JSON.stringify(D));
}
const keyOf = (t, r) => (t === 'plan_logs' ? [r.item_id, r.day, r.person].join('|') : r.id);
async function save(t, row) {
  const i = D[t].findIndex((r) => keyOf(t, r) === keyOf(t, row));
  if (i < 0) D[t].push(row); else D[t][i] = { ...D[t][i], ...row };
  render(); if (demo) return true;
  const { error } = await supa.from(t).upsert(row);
  return error ? failed(error) : true;
}
async function drop(t, row) {
  D[t] = D[t].filter((r) => keyOf(t, r) !== keyOf(t, row)); render(); if (demo) return true;
  let q = supa.from(t).delete();
  q = t === 'plan_logs' ? q.eq('item_id', row.item_id).eq('day', row.day).eq('person', row.person) : q.eq('id', row.id);
  const { error } = await q; return error ? failed(error) : true;
}
async function failed(e) { console.error(e); toast(L('Pas enregistré. Vérifiez la connexion et réessayez.', 'Not saved. Check your connection and try again.')); try { await load(); render(); } catch { /* hors ligne */ } return false; }
async function tell(kind, item_id) {
  if (demo) return;
  try { const { data } = await supa.auth.getSession(); await fetch('api/notify', { method: 'POST', headers: { 'Content-Type': 'application/json', Authorization: 'Bearer ' + data.session.access_token }, body: JSON.stringify({ kind, item_id }) }); } catch { /* la tâche est enregistrée, seule l'alerte manque */ }
}
let liveT;
function live() {
  if (chan) supa.removeChannel(chan);
  chan = supa.channel('bigee-2027');
  TABLES.forEach((t) => chan.on('postgres_changes', { event: '*', schema: 'public', table: t }, (p) => {
    if (t === 'plan_items' && p.eventType === 'INSERT' && p.new.created_by === other() && P.concerns(p.new, me())) toast(L(`${other()} a ajouté : `, `${other()} added: `) + tt(p.new));
    clearTimeout(liveT); liveT = setTimeout(() => load().then(render).catch(() => {}), 350);
  }));
  chan.subscribe();
}

// ---------- calculs ----------
const log = (id, day, who) => D.plan_logs.find((l) => l.item_id === id && l.day === day && l.person === who);
const val = (o, who) => +(log(o.item.id, o.origin, who)?.value || 0);
const done = (o, who) => (o.item.measure === 'number' ? val(o, who) >= +(o.item.target || 1) : val(o, who) > 0);
const mine = (it) => (it.who === 'Ensemble' ? 'Ensemble' : P.concerns(it, me()) ? me() : null);
const allDone = (o) => P.who(o.item).every((w) => done(o, w));
function lanes(n0) {
  const occ = []; for (let n = n0; n < n0 + 7; n++) occ.push(...P.on(D.plan_items, n));
  const res = {}; for (const k in DOM) {
    res[k] = {}; for (const p of P.PEOPLE) { const l = occ.filter((o) => o.item.domain === k && P.concerns(o.item, p)); res[k][p] = { t: l.length, d: l.filter((o) => done(o, o.item.who === 'Ensemble' ? 'Ensemble' : p)).length }; }
  } return res;
}
const income = (p, m) => D.plan_income.filter((r) => r.person === p && r.day.slice(0, 7) === m).reduce((s, r) => s + +r.amount, 0);
function goalNow(g) {
  if (g.key !== 'income') return +(g.current_value ?? g.start_value ?? 0);
  const ms = [...new Set(D.plan_income.filter((r) => r.person === g.who).map((r) => r.day.slice(0, 7)))].sort(); // dernier mois saisi
  return ms.length ? income(g.who, ms.at(-1)) : +(g.start_value ?? 0);
}
function goalPct(g) {
  if (g.kind === 'steps') return g.steps.length ? g.steps.filter((s) => s.done).length / g.steps.length : 0;
  const a = +(g.start_value || 0), b = +g.target_value; return b === a ? 0 : Math.max(0, Math.min(1, (goalNow(g) - a) / (b - a)));
}
const DAYS = [1, 2, 3, 4, 5, 6, 0], dayName = (w, f = 'long') => new Intl.DateTimeFormat(loc(), { weekday: f, timeZone: 'UTC' }).format((3 + w) * 864e5);
function rule(it) {
  const list = (a) => new Intl.ListFormat(loc()).format(DAYS.filter((d) => a.includes(d)).map((d) => dayName(d)));
  const d = it.days || [], h = it.time ? (lang === 'en' ? ' at ' : ' à ') + hm(it.time) : '';
  const nth = { 1: ['1er', 'first'], 2: ['2e', 'second'], 3: ['3e', 'third'], 4: ['4e', 'fourth'], '-1': ['dernier', 'last'] }[it.nth] || ['', ''];
  return ({ none: L('Date à fixer', 'No date yet'), once: it.start_date ? cap(fd(it.start_date, { weekday: 'long', day: 'numeric', month: 'long' })) : '', daily: L('Tous les jours', 'Every day'),
    weekly: L('Chaque ', 'Every ') + list(d), biweekly: L(`Un ${list(d)} sur deux`, `Every other ${list(d)}`), monthly: L(`Le ${nth[0]} ${list(d)} du mois`, `The ${nth[1]} ${list(d)} of the month`) }[it.freq]) + (it.freq === 'none' ? '' : h);
}

function brief(it) {
  const d = DAYS.filter((x) => (it.days || []).includes(x)).map((x) => dayName(x, 'short').replace('.', '')).join(', '), nth = { 1: ['1er', '1st'], 2: ['2e', '2nd'], 3: ['3e', '3rd'], 4: ['4e', '4th'], '-1': ['dernier', 'last'] }[it.nth] || ['', ''];
  return [{ once: it.start_date ? fd(it.start_date, { day: 'numeric', month: 'short' }) : '', daily: L('chaque jour', 'daily'), weekly: d, biweekly: L(`1 ${d} sur 2`, `every 2nd ${d}`), monthly: L(`${nth[0]} ${d} du mois`, `${nth[1]} ${d} monthly`) }[it.freq], hm(it.time)].filter(Boolean).join(' · ');
}

// ---------- écrans ----------
const pp = (w, f) => `<span class="pp${f ? ' f' : ''}" style="--p:var(--${PC[w][0]})" title="${esc(wn(w))}${f ? ' ✓' : ''}">${PC[w][1]}</span>`;
const maybe = (o) => (o.tentative ? `&nbsp;<i class="q" title="${L('à confirmer', 'to confirm')}" aria-label="${L('à confirmer', 'to confirm')}">?</i>` : '');
const plus = (a, l) => `<button class="pl" data-a="${a}" aria-label="${l}">${ic('plus')}</button>`;
const bar = (v, c, no, t) => `<span class="ln${no ? ' no' : ''}" title="${t}"><i style="width:${v * 100}%;--p:var(--${c})"></i></span>`;
const unfolded = new Set();
const fold = (k, t, h) => `<section><button class="fo" data-a="fold" data-k="${k}" aria-expanded="${unfolded.has(k)}"><h2>${t}</h2>${ic('down')}</button>${unfolded.has(k) ? `<div class="panel">${h}</div>` : ''}</section>`;
const qty = (o, m, k) => { const it = o.item; return `<span class="qty"><button data-a="dec" ${k} aria-label="${L('Moins', 'Less')}">${ic('minus')}</button><b>${nf(val(o, m))}${it.unit?.startsWith('/') ? esc(it.unit) : '/' + nf(it.target) + ' ' + esc(it.unit || '')}</b><button data-a="inc" ${k} aria-label="${L('Plus', 'More')}">${ic('plus')}</button></span>`; };
function row(o) {
  const it = o.item, m = mine(it), r = it.key === 'debrief' && P.reading(D.plan_readings, P.num(o.origin)), oth = it.who === 'Chacun' ? other() : it.who === other() ? other() : null;
  const sub = [hm(it.time), r ? L(r.passage, r.passage_en || r.passage) : ''].filter(Boolean).join(' · ');
  const k = `data-id="${esc(it.id)}" data-day="${o.origin}"`;
  let ctl = '';
  if (m && it.measure === 'number') ctl = qty(o, m, k);
  else if (m) ctl = `<button class="ck" data-a="check" ${k} aria-pressed="${done(o, m)}" aria-label="${esc(tt(it))}">${ic('check')}</button>`;
  return `<div class="row${m && it.measure === 'number' && tt(it).length > 16 ? ' nb' : ''}${m && done(o, m) ? ' ok' : ''}" style="--c:var(--${esc(it.domain)})"><span class="dic" title="${esc(dn(it.domain))}">${ic(DOM[it.domain] ? it.domain : 'check')}</span>
  <button class="t" data-a="open" ${k}><b>${esc(tt(it))}${maybe(it)}</b>${sub ? `<span>${esc(sub)}</span>` : ''}</button><span class="act">${oth ? pp(oth, done(o, oth)) : ''}${ctl}</span></div>`;
}
const none = () => `<p class="mut">${L('Rien de prévu', 'Nothing planned')}</p>`;
const head = (t, sub, back) => `<div class="hd">${back ? `<button class="ib" data-a="nav" data-v="doms" aria-label="${L('Retour aux domaines', 'Back to areas')}">${ic('left')}</button>` : `<button class="me" data-a="nav" data-v="nous" aria-label="${L('Réglages', 'Settings')}">${pp(me(), true)}</button>`}<div><h1>${t}</h1>${sub ? `<span>${sub}</span>` : ''}</div><button class="ib add" data-a="new" aria-label="${L('Ajouter une activité', 'Add an activity')}">${ic('plus')}</button></div>`;
const art = (n) => `<img src="art-${n}.webp" alt="" decoding="async">`;
const KS = ['var(--or)', 'var(--lil)', 'var(--pea)', '#fff'];
// Une activité à heure fixe = une carte ; le reste (habitudes) = une ligne.
function card(o, i, size) {
  const it = o.item, m = mine(it), oth = it.who === 'Chacun' ? other() : it.who === other() ? other() : null, k = `data-id="${esc(it.id)}" data-day="${o.origin}"`, r = it.key === 'debrief' && P.reading(D.plan_readings, P.num(o.origin));
  return `<div class="card ${size}${m && done(o, m) ? ' ok' : ''}" style="--k:${KS[i % 4]}"><button class="t" data-a="open" ${k}><span class="ks"><span class="ki" title="${esc(dn(it.domain))}">${ic(DOM[it.domain] ? it.domain : 'check')}</span>${maybe(it).replace('&nbsp;', '')}</span><h3>${esc(tt(it))}</h3><span class="h">${[hm(it.time), r ? esc(L(r.passage, r.passage_en || r.passage)) : ''].filter(Boolean).join(' · ')}</span></button>
  <div class="ft"><span class="duos">${it.who === 'Ensemble' ? P.PEOPLE.map((p) => pp(p, true)).join('') : oth ? pp(oth, done(o, oth)) : ''}</span>${!m ? '' : it.measure === 'number' ? qty(o, m, k) : `<button class="ck" data-a="check" ${k} aria-pressed="${done(o, m)}" aria-label="${esc(tt(it))}">${ic('check')}</button>`}</div></div>`;
}
function cards(occ, r) {
  const n = occ.length + (r ? 1 : 0), size = (i) => (n === 1 ? 'full' : !i && n > 2 ? 'tall' : n > 3 && i === n - 1 && n % 2 === 0 ? 'full' : '');
  return n ? `<div class="cards">${occ.map((o, i) => card(o, i, size(i))).join('')}${r ? `<div class="card ${size(n - 1)}" style="--k:var(--lil)"><button class="t" data-a="dom" data-k="spirituel"><span class="ks"><span class="ki">${ic('book')}</span></span><h3>${esc(L(r.passage, r.passage_en || r.passage))}</h3></button>${art(2)}</div>` : ''}</div>` : '';
}
const split2 = (occ) => [occ.filter((o) => o.item.time), occ.filter((o) => !o.item.time)];

function vJour() {
  const n = P.num(sel), m0 = P.monday(n), t = today(), ln = lanes(m0), occ = P.on(D.plan_items, n), hour = new Date().getHours(), [timed, free] = split2(occ);
  const todo = occ.filter((o) => mine(o.item) && !done(o, mine(o.item))), left = todo.length, now = new Date().toTimeString().slice(0, 5), next = todo.find((o) => o.item.time && (sel !== t || o.item.time >= now));
  const r = P.reading(D.plan_readings, n), first = D.plan_items.filter((i) => i.freq === 'daily' && i.start_date && !i.archived).map((i) => i.start_date).sort()[0], wait = !occ.length && first && first > sel;
  const tot = (p) => Object.values(ln).reduce((q, x) => [q[0] + x[p].d, q[1] + x[p].t], [0, 0]).join('/');
  const day = cap(fd(sel, { weekday: 'long', day: 'numeric', month: 'long' }));
  return `${head(sel === t ? `${hour >= 18 || hour < 5 ? L('Bonsoir', 'Good evening') : L('Bonjour', 'Hello')} ${me()}` : day, sel === t ? day : '')}<main class="split"><div>
  <div class="hero"><div><h2>${wait ? L('Début le ', 'Starts ') + fd(first, { day: 'numeric', month: 'long' }) : !occ.length ? L('Rien de prévu', 'Nothing planned') : left ? L(`${left} à faire`, `${left} to do`) : L('Tout est fait !', 'All done!')}</h2>${next ? `<p>${hm(next.item.time)} · ${esc(tt(next.item))}</p>` : ''}</div>${wait ? `<button class="go" data-a="day" data-day="${first}">${L('Voir', 'View')}${ic('right')}</button>` : `<div class="ppl" title="${L('Cette semaine', 'This week')}">${P.PEOPLE.map((p) => `<span>${pp(p, true)}${tot(p)}</span>`).join('')}</div>`}${art(1)}</div>
  <div class="wk">${[0, 1, 2, 3, 4, 5, 6].map((i) => { const d = P.str(m0 + i), has = P.on(D.plan_items, m0 + i).some((o) => o.item.freq !== 'daily'); return `<button data-a="day" data-day="${d}" class="${d === t ? 'now' : ''}${has ? ' has' : ''}" aria-pressed="${d === sel}" aria-label="${fd(d, { weekday: 'long', day: 'numeric', month: 'long' })}">${dayName(P.dow(m0 + i), 'short').replace('.', '')}<b>${+d.slice(8)}</b></button>`; }).join('')}</div></div>
  <div>${timed.length || (r && occ.length) ? `<section><h2>${L('Votre plan', 'Your plan')}</h2>${cards(timed, r)}</section>` : ''}
  ${free.length ? `<section><h2>${L('Habitudes', 'Habits')}</h2><div class="panel">${free.map(row).join('')}</div></section>` : ''}</div></main>`;
}
function vPlan() {
  const [y, m] = month.split('-').map(Number), n1 = P.num(month + '-01'), g0 = P.monday(n1), t = today();
  const last = P.num(P.str(Date.UTC(y, m, 0) / 864e5)), cells = Math.ceil((last - g0 + 1) / 7) * 7;
  const items = D.plan_items.filter((i) => i.freq !== 'daily' && (!filter || P.concerns(i, filter))); // les habitudes du jour restent dans Aujourd'hui
  const [timed, free] = split2(P.on(items, P.num(sel)));
  return `${head(L('Planning', 'Plan'))}<main class="split"><div><div class="panel"><div class="mon"><button data-a="mon" data-d="-1" aria-label="${L('Mois précédent', 'Previous month')}">${ic('left')}</button><h2>${cap(fd(month + '-01', { month: 'long', year: 'numeric' }))}</h2><button data-a="mon" data-d="1" aria-label="${L('Mois suivant', 'Next month')}">${ic('right')}</button></div>
  <div class="cal">${DAYS.map((d) => `<span>${dayName(d, 'narrow')}</span>`).join('')}${Array.from({ length: cells }, (_, i) => { const n = g0 + i, d = P.str(n), ds = [...new Set(P.on(items, n).map((o) => o.item.domain))];
    return `<button data-a="cal" data-day="${d}" class="${d.slice(0, 7) !== month ? 'out ' : ''}${d === t ? 'now' : ''}" aria-pressed="${d === sel}">${+d.slice(8)}<span class="dots">${ds.slice(0, 4).map((k) => `<i style="--c:var(--${esc(k)})"></i>`).join('')}</span></button>`; }).join('')}</div></div></div>
  <div><section><div class="sh"><h2>${cap(fd(sel, { weekday: 'long', day: 'numeric', month: 'short' }))}</h2><div class="flt">${P.PEOPLE.map((p) => `<button data-a="flt" data-v="${filter === p ? '' : p}" aria-pressed="${filter === p}" aria-label="${L('Seulement ', 'Only ')}${p}">${pp(p, filter === p)}</button>`).join('')}</div></div>${timed.length + free.length ? cards(timed) + (free.length ? `<div class="panel"${timed.length ? ' style="margin-top:10px"' : ''}>${free.map(row).join('')}</div>` : '') : none()}</section></div></main>`;
}
function vDoms() {
  const ln = lanes(P.monday(P.num(today()))), K = ['var(--lil)', 'var(--or)', 'var(--pea)', '#fff', '#fff', 'var(--lil)'];
  return `${head(L('Domaines', 'Areas'))}<main><div class="cards areas">${Object.keys(DOM).map((k, i) => `<button class="card area" data-a="dom" data-k="${k}" style="--k:${K[i]}">${ic(k)}<span style="width:100%"><h3>${dn(k)}</h3>${P.PEOPLE.map((p) => bar(ln[k][p].t && ln[k][p].d / ln[k][p].t, K[i] === 'var(--or)' && p === 'Diana' ? 'card' : PC[p][0], !ln[k][p].t, `${p} ${ln[k][p].d}/${ln[k][p].t}`)).join('')}</span></button>`).join('')}</div></main>`;
}
const goalRow = (g) => { const p = goalPct(g), num = g.kind === 'number';
  return `<button class="goal" data-a="goal" data-id="${esc(g.id)}"><span class="g1"><h3>${esc(tt(g))}</h3><span class="big">${num ? money(goalNow(g), g.unit) : `${g.steps.filter((s) => s.done).length}/${g.steps.length}`}</span></span><div class="bar"><i style="width:${p * 100}%"></i></div><small class="mut">${[P.PEOPLE.includes(g.who) ? g.who : '', num ? '→ ' + money(g.target_value, g.unit) : '', g.due_date ? fd(g.due_date, { day: 'numeric', month: 'short' }) : ''].filter(Boolean).join(' · ')}</small></button>`; };
function vDom() {
  const k = domain, a = D.plan_items.filter((i) => i.domain === k && !i.archived), dated = a.filter((i) => i.freq !== 'none'), z = a.filter((i) => i.freq === 'none'), gs = D.plan_goals.filter((g) => g.domain === k).sort((x, y) => x.sort - y.sort);
  const li = (i) => `<button class="row li" data-a="edit" data-id="${esc(i.id)}"><span class="t"><b>${esc(tt(i))}${maybe(i)}</b>${i.freq === 'none' ? '' : `<span>${esc(brief(i))}</span>`}</span>${P.PEOPLE.includes(i.who) ? pp(i.who, true) : ''}${ic(i.freq === 'none' ? 'cal' : 'right')}</button>`;
  const t = P.num(today()), y = '2027';
  const inc = k !== 'finances' ? '' : gs.filter((g) => g.key === 'income').map((g) => { const v = Array.from({ length: 12 }, (_, i) => income(g.who, `${y}-${String(i + 1).padStart(2, '0')}`)), max = Math.max(+g.target_value, ...v) * 1.25;
    return `<div style="--c:var(--${PC[g.who][0]});margin-top:14px"><h3>${g.who}</h3><div class="inc"><u style="bottom:${(g.target_value / max) * 100}%">${money(g.target_value)}</u>${v.map((x, i) => `<i style="height:${(x / max) * 100}%" title="${dayMonth(i)} ${money(x)}"></i>`).join('')}</div><div class="inl">${v.map((_, i) => `<span>${dayMonth(i, 'narrow')}</span>`).join('')}</div></div>`; }).join('');
  const entries = D.plan_income.slice().sort((x, w) => w.day.localeCompare(x.day)).map((r) => `<button class="stp" data-a="inc$" data-id="${esc(r.id)}">${pp(r.person, true)}<span style="flex:1">${esc(r.source || fd(r.day, { month: 'long' }))}</span><b>${money(r.amount)}</b></button>`).join('');
  const rows = D.plan_readings.slice().sort((x, w) => x.start_date.localeCompare(w.start_date)).map((r) => { const cur = P.num(r.start_date) <= t && t <= P.num(r.end_date);
    return `<button class="row li${P.num(r.end_date) < t ? ' ok' : ''}${cur ? ' cur' : ''}" data-a="read" data-id="${esc(r.id)}"><span class="t"><b>${esc(L(r.passage, r.passage_en || r.passage))}</b><span>${fd(r.start_date, { day: 'numeric', month: 'short' })}</span></span>${ic('right')}</button>`; }).join('');
  return `${head(dn(k), '', true)}<main class="split" style="--c:var(--${k})"><div>
  <section style="padding-top:0"><div class="sh"><h2>${L('Objectifs', 'Goals')}</h2>${plus('newgoal', L('Ajouter un objectif', 'Add a goal'))}</div>${gs.length ? `<div class="panel">${gs.map(goalRow).join('')}</div>` : ''}</section>
  ${inc ? `<section><div class="sh"><h2>${L('Revenus', 'Income')}</h2>${plus('inc$', L('Noter un revenu', 'Record income'))}</div><div class="panel">${inc}</div></section>${entries ? fold('inc', L('Détail', 'Details'), entries) : ''}` : ''}</div><div>
  ${dated.length ? `<section><h2>${L('Planning', 'Plan')}</h2><div class="panel">${dated.map(li).join('')}</div></section>` : ''}
  ${z.length ? fold('z-' + k, `${L('Sans date', 'No date')} <small class="mut">${z.length}</small>`, z.map(li).join('')) : ''}
  ${k === 'spirituel' ? fold('read', L('Lectures', 'Readings'), rows + `<button class="lk" data-a="newread">${ic('plus')}${L('Ajouter', 'Add')}</button>`) : ''}</div></main>`;
}
const dayMonth = (i, f = 'long') => new Intl.DateTimeFormat(loc(), { month: f, timeZone: 'UTC' }).format(Date.UTC(2027, i, 15));
function vNous() {
  const on = 'Notification' in window && Notification.permission === 'granted', ios = /iPhone|iPad/.test(navigator.userAgent) && !navigator.standalone;
  const feed = ME.feed_token ? `${PROD}/api/calendar?t=${ME.feed_token}` : '';
  return `${head(me())}<main><div class="panel">
  <div class="set"><h3>${L('Langue', 'Language')}</h3><span class="flt">${['fr', 'en'].map((l) => `<button class="w" data-a="lang" data-v="${l}" aria-pressed="${lang === l}">${l === 'fr' ? 'Français' : 'English'}</button>`).join('')}</span></div>
  <div class="set"><span><h3>Notifications</h3>${ios ? `<small class="mut">${L('Ajoute d’abord BiGee à l’écran d’accueil', 'Add BiGee to your Home Screen first')}</small>` : ''}</span>${ios ? '' : on ? `<b class="yes">${ic('check')}</b>` : `<button class="b" data-a="push">${L('Activer', 'Turn on')}</button>`}</div>
  <div class="set"><h3>Google Agenda</h3>${feed ? `<a class="b" target="_blank" rel="noopener" href="https://calendar.google.com/calendar/r?cid=${encodeURIComponent(feed.replace('https:', 'webcal:'))}">${L('Relier', 'Link')}</a>` : `<small class="mut">${L('Après connexion', 'After sign-in')}</small>`}</div>
  </div>${feed ? fold('gcal', L('Aide Google Agenda', 'Google Calendar help'), `<p class="mut sm">${L('À relier une fois, sur un ordinateur. Un changement peut mettre quelques heures à apparaître. Les habitudes quotidiennes n’y sont pas. Garde ton adresse pour toi.', 'Link it once, on a computer. Changes can take a few hours to show. Daily habits are left out. Keep your address to yourself.')}</p><button class="lk" data-a="copy" data-v="${esc(feed)}">${L('Copier mon adresse', 'Copy my address')}</button>`) : ''}
  <section><button class="b o" data-a="out">${demo ? L('Quitter la démo', 'Leave the demo') : L('Se déconnecter', 'Sign out')}</button></section></main>`;
}
const NAV = [['jour', 'home', "Aujourd'hui", 'Today'], ['plan', 'cal', 'Planning', 'Plan'], ['doms', 'grid', 'Domaines', 'Areas']];
// La barre du bas reste en place d'un écran à l'autre : c'est ce qui permet de l'animer.
// Le cercle plonge dans la barre, le creux glisse, le cercle ressort et son icône se dessine.
const BAR = 'M0 0H355.8A16 16 0 0 1 370.85 10.55A31 31 0 0 0 429.15 10.55A16 16 0 0 1 444.2 0H800V110H0Z';
function render() {
  if (!ME) return; document.documentElement.lang = lang;
  let nav = $('#root nav'); const fresh = !nav;
  if (fresh) {
    $('#root').innerHTML = `<div id="app"></div><nav><div class="dock"><span class="cut"><span class="mv"><svg viewBox="0 0 800 110" aria-hidden="true"><path d="${BAR}"/></svg></span></span><span class="mv"><span class="ball">${NAV.map(([, i]) => ic(i)).join('')}</span></span>${NAV.map(([v, i]) => `<button data-a="nav" data-v="${v}">${ic(i)}</button>`).join('')}</div></nav>`;
    nav = $('#root nav');
  }
  $('#app').innerHTML = { jour: vJour, plan: vPlan, doms: vDoms, dom: vDom, nous: vNous }[view]();
  ready();
  const box = nav.firstElementChild, ball = nav.querySelector('.ball'), at = NAV.findIndex(([v]) => v === (view === 'dom' ? 'doms' : view)), was = +(box.dataset.at ?? -1);
  if (!fresh && at !== was && at >= 0 && !matchMedia('(prefers-reduced-motion:reduce)').matches) {
    const from = getComputedStyle(ball).transform, low = 'translateY(46px) scale(.5)';
    ball.getAnimations().forEach((a) => a.id === 'dive' && a.cancel());
    ball.animate([{ transform: from, easing: 'cubic-bezier(.5,0,.9,.6)' }, { transform: low, offset: .28 }, { transform: low, offset: .42, easing: 'cubic-bezier(.2,.9,.3,1.15)' }, { transform: 'none' }], { duration: 640, id: 'dive' });
  }
  box.dataset.at = at; box.classList.toggle('off', at < 0); if (at >= 0) box.style.setProperty('--at', at);
  ball.querySelectorAll('svg').forEach((x, n) => x.classList.toggle('on', n === at));
  box.querySelectorAll('button').forEach((b, n) => { const t = L(NAV[n][2], NAV[n][3]); b.title = t; b.setAttribute('aria-label', t); n === at ? b.setAttribute('aria-current', 'page') : b.removeAttribute('aria-current'); });
}
const go = (v) => { view = v; render(); scrollTo(0, 0); };

// ---------- fenêtres ----------
const open = (s) => { sheet = s; draw(); };
const close = () => { sheet = null; draw(); };
const fld = (k, label, type = 'text', x = '') => `<label>${label}<input id="f-${k}" data-f="${k}" type="${type}" value="${esc(sheet.d[k] ?? '')}" ${x}></label>`;
const pick = (k, opts, multi) => `<div class="pick p-${k}" role="group">${opts.map(([v, t]) => `<button type="button" data-a="pick" data-k="${k}" data-v="${esc(v)}" ${multi ? 'data-m="1"' : ''} aria-pressed="${multi ? (sheet.d[k] || []).map(String).includes(String(v)) : String(sheet.d[k] ?? '') === String(v)}">${esc(t)}</button>`).join('')}</div>`;
const lab = (t) => `<p class="lb">${t}</p>`;
const foot = (del) => `<p class="err" id="ferr"></p><div class="st"><button class="b" data-a="save">${L('Enregistrer', 'Save')}</button>${del ? `<button class="b bad" data-a="del">${sheet.sure ? L('Confirmer la suppression', 'Confirm delete') : L('Supprimer', 'Delete')}</button>` : ''}</div>`;
const SH = {
  item() { const d = sheet.d, f = d.freq;
    return [d.isNew ? L('Nouvelle activité', 'New activity') : L('Modifier', 'Edit'), fld('title', L('Titre', 'Title'), 'text', 'autocomplete="off"') +
      lab(dn(d.domain)) + `<div class="pick doms" role="group" aria-label="${L('Domaine', 'Area')}">${Object.keys(DOM).map((k) => `<button type="button" style="--c:var(--${k})" data-a="pick" data-k="domain" data-v="${k}" aria-pressed="${d.domain === k}" aria-label="${dn(k)}">${ic(k)}</button>`).join('')}</div>` +
      lab(L('Pour qui', 'Who')) + pick('who', Object.keys(WHO).map((k) => [k, wn(k)])) +
      lab(L('Quand', 'When')) + pick('freq', [['once', L('Une fois', 'Once')], ['daily', L('Jour', 'Daily')], ['weekly', L('Semaine', 'Weekly')], ['biweekly', L('2 semaines', '2 weeks')], ['monthly', L('Mois', 'Monthly')], ['none', L('Sans date', 'No date')]]) +
      (f === 'monthly' ? pick('nth', [[1, L('1re', '1st')], [2, L('2e', '2nd')], [3, L('3e', '3rd')], [4, L('4e', '4th')], [-1, L('Dernière', 'Last')]]) : '') +
      (['weekly', 'biweekly', 'monthly'].includes(f) ? pick('days', DAYS.map((w) => [w, dayName(w, 'short').replace('.', '')]), f !== 'monthly') : '') +
      (f === 'none' ? '' : `<div class="two">${fld('start_date', f === 'once' ? 'Date' : L('Dès le', 'From'), 'date')}${fld('time', L('Heure', 'Time'), 'time')}</div>`) +
      `<button class="fo" data-a="more" aria-expanded="${!!sheet.more}"><b>${L('Options', 'Options')}</b>${ic('down')}</button>` + (sheet.more ? 
      (f === 'none' ? '' : `<div class="two">${f === 'once' ? '' : fld('end_date', L('Jusqu’au', 'Until'), 'date')}${fld('duration', 'Minutes', 'number', 'min="5" step="5" inputmode="numeric"')}</div>` +
        lab(L('Rappels', 'Reminders')) + pick('reminders', [[0, L('À l’heure', 'On time')], [10, '10 min'], [15, '15 min'], [30, '30 min'], [60, '1 h'], [1440, L('La veille', 'Day before')]], true)) +
      lab(L('Suivi', 'Tracking')) + pick('measure', [['check', L('Case', 'Checkbox')], ['number', L('Quantité', 'Amount')]]) + (d.measure === 'number' ? `<div class="two">${fld('target', L('Objectif', 'Target'), 'number', 'min="0" step="any"')}${fld('unit', L('Unité', 'Unit'))}${fld('step', L('Par touche', 'Per tap'), 'number', 'min="0" step="any"')}</div>` : '') +
      `<label>Note<textarea id="f-note" data-f="note">${esc(d.note || '')}</textarea></label>` : '') + (d.tentative ? pick('tentative', [['true', L('À confirmer', 'To confirm')], ['false', L('Confirmé', 'Confirmed')]]) : '') + foot(!d.isNew)]; },
  occ() { const it = D.plan_items.find((i) => i.id === sheet.id); if (!it) return ['', '']; const now = (it.moves || {})[sheet.day] || sheet.day, o = { item: it, origin: sheet.day }, r = it.key === 'debrief' && P.reading(D.plan_readings, P.num(sheet.day));
    return [esc(tt(it)), `<p><b>${cap(fd(now, { weekday: 'long', day: 'numeric', month: 'long' }))}${it.time ? ' · ' + hm(it.time) : ''}</b></p>${it.freq === 'once' ? '' : `<p class="mut sm">${esc(rule(it))}</p>`}${r ? `<p class="say"><b>${esc(L(r.passage, r.passage_en || r.passage))}</b>\n${esc(L(r.theme, r.theme_en || r.theme) || '')}</p>` : ''}${it.note ? `<p class="say">${esc(it.note)}</p>` : ''}
      <div style="margin-top:14px">${P.who(it).map((w) => `<div class="stp">${pp(w, done(o, w))}<span style="flex:1">${wn(w)}</span><b>${it.measure === 'number' ? nf(val(o, w)) + ' ' + esc(it.unit || '') : done(o, w) ? `<span class="yes" aria-label="${L('Fait', 'Done')}">${ic('check')}</span>` : `<span aria-label="${L('À faire', 'To do')}">–</span>`}</b></div>`).join('')}</div>
      ${it.freq === 'daily' ? '' : `<div class="two" style="align-items:end"><label>${L('Autre date', 'New date')}<input type="date" id="f-move" value="${now}"></label><button class="b o" data-a="move">${L('Reporter', 'Move')}</button></div>`}
      <div class="st"><button class="b" data-a="edit" data-id="${esc(it.id)}">${it.freq === 'once' ? L('Modifier', 'Edit') : L('Modifier tout', 'Edit all')}</button><a class="b o" style="text-decoration:none" target="_blank" rel="noopener" href="${esc(gcal(it, now))}">${L('Google Agenda', 'Google Calendar')}</a>${it.freq === 'once' || it.freq === 'daily' ? '' : `<button class="b o" data-a="skip">${L('Annuler ce jour', 'Skip this day')}</button>`}</div>`]; },
  goal() { const d = sheet.d;
    return [d.isNew ? L('Nouvel objectif', 'New goal') : esc(tt(d)), (d.isNew || d.kind === 'number' ? '' : `<div>${d.steps.map((s, i) => `<button class="stp" data-a="step" data-i="${i}"><span class="ck" aria-hidden="true" ${s.done ? 'aria-pressed="true"' : ''}>${ic('check')}</span><span>${esc(s.t)}</span></button>`).join('')}</div>`) +
      (!d.isNew && d.note ? `<p class="say">${esc(d.note)}</p>` : '') + (d.kind === 'number' && !d.isNew && d.key === 'income' ? `<p class="say">${L('Suit le dernier mois noté dans Revenus.', 'Follows the latest month in Income.')}</p>` : '') +
      fld('title', L('Titre', 'Title')) + lab(L('Pour qui', 'Who')) + pick('who', Object.keys(WHO).map((k) => [k, wn(k)])) + (d.isNew ? lab(L('Mesure', 'Measure')) + pick('kind', [['steps', L('Étapes', 'Steps')], ['number', L('Chiffre', 'Number')]]) : '') +
      (d.kind === 'number' ? `<div class="two">${fld('start_value', L('Départ', 'Start'), 'number', 'step="any"')}${d.key === 'income' ? '' : fld('current_value', L('Actuel', 'Current'), 'number', 'step="any"')}${fld('target_value', L('Cible', 'Target'), 'number', 'step="any"')}${fld('unit', L('Unité', 'Unit'))}</div>` : `<label>${L('Étapes, une par ligne', 'Steps, one per line')}<textarea id="f-lines" data-f="lines" rows="5">${esc(d.lines)}</textarea></label>`) + fld('due_date', L('Avant le', 'By'), 'date') + `<label>Note<textarea id="f-note" data-f="note">${esc(d.note || '')}</textarea></label>` + foot(!d.isNew)]; },
  read() { return [L('Lecture', 'Reading'), fld('passage', L('Livre et chapitres', 'Book and chapters')) + fld('theme', L('Thème', 'Theme')) + `<div class="two">${fld('start_date', L('Du', 'From'), 'date')}${fld('end_date', L('Au', 'To'), 'date')}</div>` + foot(!sheet.d.isNew)]; },
  inc() { return [L('Revenu', 'Income'), lab(L('Pour qui', 'Who')) + pick('person', P.PEOPLE.map((p) => [p, p])) + `<div class="two">${fld('amount', L('Montant en $', 'Amount in $'), 'number', 'min="0" step="any" inputmode="decimal"')}${fld('day', 'Date', 'date')}</div>` + fld('source', L('Source', 'Source'), 'text', `placeholder="${L('ex. salaire, vente', 'e.g. salary, sales')}"`) + foot(!sheet.d.isNew)]; },
};
function draw() {
  const el = $('#sheet'); document.body.style.overflow = sheet ? 'hidden' : '';
  if (!sheet) { el.innerHTML = ''; return; }
  const y = el.querySelector('.sheet>div')?.scrollTop || 0, [h, b] = SH[sheet.k]();
  el.innerHTML = `<div class="sheet" data-a="bg"><div role="dialog" aria-modal="true"><div class="sh"><h2>${h}</h2><button class="x" data-a="close" aria-label="${L('Fermer', 'Close')}">${ic('x')}</button></div>${b}</div></div>`;
  el.querySelector('.sheet>div').scrollTop = y;
}
function gcal(it, day) {
  const c = (s) => s.replace(/[-:]/g, ''), W = ['SU', 'MO', 'TU', 'WE', 'TH', 'FR', 'SA'], q = new URLSearchParams({ action: 'TEMPLATE', text: tt(it), details: it.note || '', ctz: TZ });
  if (it.time) { const m = +it.time.slice(0, 2) * 60 + +it.time.slice(3) + (it.duration || 60), e = P.str(P.num(day) + Math.floor(m / 1440)), h = (x) => String(x).padStart(2, '0'); q.set('dates', `${c(day)}T${c(it.time)}00/${c(e)}T${h(Math.floor((m % 1440) / 60))}${h(m % 60)}00`); } else q.set('dates', `${c(day)}/${c(P.str(P.num(day) + 1))}`);
  const u = it.end_date ? ';UNTIL=' + c(it.end_date) + 'T235959Z' : '', by = (it.days || []).map((d) => W[d]).join(',');
  const rr = { daily: 'FREQ=DAILY', weekly: 'FREQ=WEEKLY;BYDAY=' + by, biweekly: 'FREQ=WEEKLY;INTERVAL=2;WKST=MO;BYDAY=' + by, monthly: `FREQ=MONTHLY;BYDAY=${it.nth}${by}` }[it.freq]; if (rr) q.set('recur', 'RRULE:' + rr + u);
  return 'https://calendar.google.com/calendar/render?' + q;
}
const num = (v) => (v === '' || v == null || !isFinite(+v) ? null : +v), txt = (v) => (String(v ?? '').trim() || null);
async function commit() {
  const d = sheet.d, bad = (m, x) => { if (x && !sheet.more) { sheet.more = true; draw(); } $('#ferr').textContent = m; $('#ferr').scrollIntoView({ block: 'center' }); };
  if (sheet.k === 'item') {
    if (!txt(d.title)) return bad(L('Écris un titre.', 'Write a title.'));
    const f = d.freq, days = (Array.isArray(d.days) ? d.days : [d.days]).map(Number);
    if (f !== 'none' && !d.start_date) return bad(L('Choisis une date.', 'Pick a date.'));
    if (['weekly', 'biweekly', 'monthly'].includes(f) && !days.length) return bad(L('Choisis au moins un jour.', 'Pick at least one day.'));
    if (f === 'monthly' && !d.nth) return bad(L('Choisis la semaine du mois.', 'Pick the week of the month.'));
    if (d.end_date && f !== 'once' && d.end_date < d.start_date) return bad(L('La fin est avant le début.', 'The end is before the start.'), 1);
    if (d.measure === 'number' && !(num(d.target) > 0)) return bad(L('Indique l’objectif.', 'Enter the target.'), 1);
    const old = D.plan_items.find((i) => i.id === d.id), rep = !['none', 'once', 'daily'].includes(f);
    const r = { id: d.id, key: d.key || null, domain: d.domain, title: txt(d.title), title_en: old && old.title === txt(d.title) ? old.title_en : null, who: d.who, freq: f, days: rep ? (f === 'monthly' ? days.slice(0, 1) : days) : [], nth: f === 'monthly' ? num(d.nth) : null, start_date: f === 'none' ? null : d.start_date, end_date: ['none', 'once'].includes(f) ? null : txt(d.end_date), time: f === 'none' ? null : txt(d.time)?.slice(0, 5) || null, duration: num(d.duration), measure: d.measure, target: d.measure === 'number' ? num(d.target) : null, unit: txt(d.unit), step: num(d.step), reminders: (d.reminders || []).map(Number), note: txt(d.note), tentative: String(d.tentative) === 'true', moves: old && ['freq', 'start_date'].every((k) => old[k] === d[k]) && String(old.days) === String(days) ? old.moves : {}, archived: false, created_by: d.created_by || me() };
    const isNew = d.isNew; close(); if (await save('plan_items', r)) { toast(L('Enregistré', 'Saved')); if (isNew) tell('new', r.id); }
  } else if (sheet.k === 'goal') {
    if (!txt(d.title)) return bad(L('Écris un titre.', 'Write a title.'));
    if (d.kind === 'number' && num(d.target_value) == null) return bad(L('Indique la cible.', 'Enter the target.'));
    const was = new Map(d.steps.map((s) => [s.t, s.done])), old = D.plan_goals.find((g) => g.id === d.id);
    const r = { id: d.id, key: d.key || null, domain: d.domain, title: txt(d.title), title_en: old && old.title === txt(d.title) ? old.title_en : null, who: d.who, kind: d.kind, start_value: num(d.start_value), current_value: num(d.current_value), target_value: num(d.target_value), unit: txt(d.unit), due_date: txt(d.due_date), steps: d.kind === 'steps' ? String(d.lines || '').split('\n').map((x) => x.trim()).filter(Boolean).map((t) => ({ t, done: !!was.get(t) })) : [], note: txt(d.note), sort: d.sort || 0 };
    close(); if (await save('plan_goals', r)) toast(L('Enregistré', 'Saved'));
  } else if (sheet.k === 'read') {
    if (!txt(d.passage) || !d.start_date || !d.end_date || d.end_date < d.start_date) return bad(L('Indique le passage et deux dates valides.', 'Enter the passage and two valid dates.'));
    const old = D.plan_readings.find((x) => x.id === d.id), same = (k) => (old && old[k] === txt(d[k]) ? old[k + '_en'] : null);
    const r = { id: d.id, start_date: d.start_date, end_date: d.end_date, passage: txt(d.passage), passage_en: same('passage'), theme: txt(d.theme), theme_en: same('theme') };
    close(); if (await save('plan_readings', r)) toast(L('Enregistré', 'Saved'));
  } else {
    if (!(num(d.amount) > 0) || !d.day) return bad(L('Indique le montant et la date.', 'Enter the amount and date.'));
    const r = { id: d.id, day: d.day, person: d.person, source: String(d.source || '').trim(), amount: num(d.amount) };
    close(); if (await save('plan_income', r)) toast(L('Enregistré', 'Saved'));
  }
}

// ---------- gestes ----------
const plan0 = () => (sel > '2027-01-04' ? sel : '2027-01-04');
const A = {
  nav: (e) => { if (e.dataset.v === 'jour') { sel = today(); month = sel.slice(0, 7); } go(e.dataset.v); }, dom: (e) => { domain = e.dataset.k; go('dom'); },
  day: (e) => { sel = e.dataset.day; month = sel.slice(0, 7); render(); }, cal: (e) => { sel = e.dataset.day; month = sel.slice(0, 7); render(); },
  mon: (e) => { const [y, m] = month.split('-').map(Number); month = new Date(Date.UTC(y, m - 1 + +e.dataset.d, 1)).toISOString().slice(0, 7); render(); },
  flt: (e) => { filter = e.dataset.v; render(); },
  async check(e) { const it = D.plan_items.find((i) => i.id === e.dataset.id), w = mine(it), k = { item_id: it.id, day: e.dataset.day, person: w }; if (log(it.id, k.day, w)) await drop('plan_logs', k); else if (await save('plan_logs', { ...k, value: 1 }) && it.freq !== 'daily') tell('done', it.id); },
  inc: (e) => bump(e, 1), dec: (e) => bump(e, -1),
  open: (e) => open({ k: 'occ', id: e.dataset.id, day: e.dataset.day }),
  edit: (e) => { const it = D.plan_items.find((i) => i.id === e.dataset.id); open({ k: 'item', d: { ...it, start_date: it.start_date || plan0() } }); },
  new: () => open({ k: 'item', d: { isNew: true, id: uid(), title: '', domain: view === 'dom' ? domain : 'spirituel', who: 'Ensemble', freq: 'once', days: [], start_date: sel < today() ? today() : sel, end_date: '', time: '', duration: 60, reminders: [30], measure: 'check', step: 1, tentative: false } }),
  goal: (e) => { const g = D.plan_goals.find((x) => x.id === e.dataset.id); open({ k: 'goal', d: { ...g, steps: g.steps || [], lines: (g.steps || []).map((s) => s.t).join('\n') } }); },
  newgoal: () => open({ k: 'goal', d: { isNew: true, id: uid(), title: '', domain, who: 'Ensemble', kind: 'steps', steps: [], lines: '', unit: '', sort: 99 } }),
  step: async (e) => { const d = sheet.d; d.steps = d.steps.map((s, i) => (i === +e.dataset.i ? { ...s, done: !s.done } : s)); draw(); const g = D.plan_goals.find((x) => x.id === d.id); await save('plan_goals', { ...g, steps: d.steps }); },
  read: (e) => open({ k: 'read', d: { ...D.plan_readings.find((r) => r.id === e.dataset.id) } }), newread: () => open({ k: 'read', d: { isNew: true, id: uid(), start_date: sel, end_date: P.str(P.num(sel) + 13) } }),
  'inc$': (e) => open({ k: 'inc', d: e.dataset.id ? { ...D.plan_income.find((r) => r.id === e.dataset.id) } : { isNew: true, id: uid(), person: me(), day: today() } }),
  pick(e) { const { k, v, m } = e.dataset, d = sheet.d; if (m) { const a = (d[k] || []).map(String); d[k] = a.includes(v) ? a.filter((x) => x !== v) : [...a, v]; } else d[k] = k === 'days' ? [v] : v; draw(); $(`#sheet [data-k="${k}"][data-v="${CSS.escape(v)}"]`)?.focus({ preventScroll: true }); },
  fold: (e) => { const k = e.dataset.k; if (!unfolded.delete(k)) unfolded.add(k); render(); }, more: () => { sheet.more = !sheet.more; draw(); },
  save: commit, close, bg: () => close(),
  async del() { if (!sheet.sure) { sheet.sure = true; draw(); return; } const t = { item: 'plan_items', goal: 'plan_goals', read: 'plan_readings', inc: 'plan_income' }[sheet.k], d = sheet.d; close(); const ok = t === 'plan_items' ? await save(t, { ...D[t].find((i) => i.id === d.id), archived: true }) : await drop(t, d); if (ok) toast(L('Supprimé', 'Deleted')); },
  move: () => shift($('#f-move').value), skip: () => shift(null),
  async lang(e) { lang = e.dataset.v; mem.set('bigee-lang', lang); render(); await setMe(); if (!demo && 'Notification' in window && Notification.permission === 'granted') subscribe().catch(() => {}); },
  async push() { if (demo) return toast(L('Indisponible en démo', 'Not available in the demo')); if (!('serviceWorker' in navigator) || !('PushManager' in window) || !('Notification' in window)) return toast(L('Ce navigateur ne gère pas les notifications', 'This browser does not support notifications'));
    if ((await Notification.requestPermission()) !== 'granted') return toast(L('Notifications refusées dans le navigateur', 'Notifications are blocked in the browser')); try { await subscribe(); toast(L('Notifications activées', 'Notifications on')); } catch (x) { console.error(x); toast(L('Activation impossible, réessaie', 'Could not turn on, try again')); } render(); },
  async copy(e) { try { await navigator.clipboard.writeText(e.dataset.v); toast(L('Adresse copiée', 'Address copied')); } catch { toast(L('Copie impossible ici', 'Could not copy here')); } },
  async out() { if (!demo) await supa.auth.signOut(); location.href = location.pathname; },
  login, demo: () => startDemo(), retry: () => location.reload(),
};
async function bump(e, s) { const it = D.plan_items.find((i) => i.id === e.dataset.id), w = mine(it), k = { item_id: it.id, day: e.dataset.day, person: w }, v = Math.max(0, Math.round((+(log(it.id, k.day, w)?.value || 0) + s * +(it.step || 1)) * 100) / 100); if (it.unit === '/5' && v > 5) return; if (v) await save('plan_logs', { ...k, value: v }); else await drop('plan_logs', k); }
async function shift(to) {
  const it = D.plan_items.find((i) => i.id === sheet.id), from = sheet.day; if (to === '') return;
  let r; if (it.freq === 'once') r = { ...it, start_date: to }; else { const mv = { ...it.moves }; if (to === from) delete mv[from]; else mv[from] = to; r = { ...it, moves: mv }; }
  close(); if (await save('plan_items', r)) toast(to ? L('Reporté au ', 'Moved to ') + fd(to, { day: 'numeric', month: 'long' }) : L('Date annulée', 'Date cancelled'));
}
document.addEventListener('click', (ev) => { const e = ev.target.closest('[data-a]'); if (!e || (e.dataset.a === 'bg' && ev.target !== e)) return; A[e.dataset.a]?.(e); });
document.addEventListener('input', (ev) => { const k = ev.target.dataset?.f; if (k && sheet?.d) sheet.d[k] = ev.target.value; });
document.addEventListener('keydown', (ev) => { if (ev.key === 'Escape' && sheet) close(); if (ev.key === 'Enter' && ev.target.id === 'pw') login(); });

// ---------- notifications ----------
const b64 = (s) => Uint8Array.from(atob((s + '='.repeat((4 - (s.length % 4)) % 4)).replace(/-/g, '+').replace(/_/g, '/')), (c) => c.charCodeAt(0));
async function subscribe() {
  const reg = await navigator.serviceWorker.ready, key = b64(VAPID_PUBLIC); let s = await reg.pushManager.getSubscription();
  if (s) { const k = new Uint8Array(s.options.applicationServerKey || []); if (k.length !== key.length || k.some((x, i) => x !== key[i])) { await s.unsubscribe(); s = null; } } // ancienne clé
  s = s || (await reg.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: key })); const j = s.toJSON();
  const { error } = await supa.from('plan_push').upsert({ endpoint: j.endpoint, p256dh: j.keys.p256dh, auth: j.keys.auth, person: me(), lang, updated_at: new Date().toISOString() }); if (error) throw error;
}
const setMe = async () => { if (!demo) await supa.rpc('plan_set_me', { p_tz: TZ, p_lang: lang }); };

// ---------- entrée ----------
// L'app se prépare derrière l'ouverture, qui dure 12 s (une fois par lancement ; toucher l'écran pour passer).
const OPENING = 12000; let opened = false;
function ready() {
  const s = $('#splash'); if (!s || opened) return; opened = true;
  let again; try { again = sessionStorage.getItem('bigee-vu'); sessionStorage.setItem('bigee-vu', '1'); } catch { /* stockage bloqué */ }
  const calm = again || matchMedia('(prefers-reduced-motion:reduce)').matches, at = performance.now() - s.t0;
  const off = () => { s.classList.add('out'); setTimeout(() => s.remove(), 370); };
  if (calm) return off();
  s.addEventListener('click', off, { once: true }); setTimeout(off, Math.max(0, OPENING - at));
}
const gate = (h, busy) => { ME = null; if (!busy) ready(); $('#root').innerHTML = `<div class="gate"><div class="hero"><h2>BiGee</h2>${art(1)}</div>${h}</div>`; };
const loginView = (m = '') => gate(`<h1 style="margin-top:14px">${L('Se connecter', 'Sign in')}</h1><label>Email<input id="em" type="email" autocomplete="email"></label><label>${L('Mot de passe', 'Password')}<input id="pw" type="password" autocomplete="current-password"></label><p class="err" id="lerr">${esc(m)}</p><button class="b" data-a="login">${L('Se connecter', 'Sign in')}</button><button class="b o" style="margin-top:0" data-a="demo">${L('Démo', 'Demo')}</button>`);
async function login() { const { error } = await supa.auth.signInWithPassword({ email: $('#em').value.trim(), password: $('#pw').value }); if (error) $('#lerr').textContent = /invalid/i.test(error.message) ? L('Email ou mot de passe incorrect.', 'Wrong email or password.') : error.message; }
async function enter(session) {
  if (!session) { user = null; return loginView(); }
  if (user === session.user.id) return; user = session.user.id;
  gate(`<p class="mut">${L('Ouverture…', 'Opening…')}</p>`, true);
  const stop = (h, p) => { user = null; gate(`<h1 style="margin-top:14px">${h}</h1><p>${p}</p><button class="b" data-a="retry">${L('Réessayer', 'Try again')}</button><button class="b o" style="margin-top:0" data-a="out">${L('Se déconnecter', 'Sign out')}</button>`); };
  const r = await supa.rpc('plan_me');
  if (r.error && r.error.code === 'PGRST202') return stop(L('Mise à jour de la base à faire', 'Database update needed'), L('Lance d’abord le script SQL 2027 dans Supabase, puis réessaie.', 'First run the 2027 SQL script in Supabase, then try again.'));
  if (!r.error && !r.data.length) return stop(L('Compte non reconnu', 'Account not recognised'), L('Ce compte ne fait pas partie de BiGee.', 'This account is not part of BiGee.'));
  try {
    if (r.error) throw r.error;
    const m = r.data[0]; await load(); ME = m; mem.set('bigee-me', JSON.stringify({ name: m.name, feed_token: m.feed_token, id: user })); render(); live(); setMe();
    if ('Notification' in window && Notification.permission === 'granted') subscribe().catch(console.error);
  } catch (e) {
    console.error(e); let c, k; try { c = JSON.parse(mem.get('bigee-cache')); k = JSON.parse(mem.get('bigee-me')); } catch { /* pas de copie */ }
    if (!c || k?.id !== user) return stop(L('Connexion impossible', 'Cannot connect'), L('Vérifie ton réseau, puis réessaie.', 'Check your network, then try again.'));
    D = { ...D, ...c }; ME = k; render(); toast(L('Hors connexion : dernières données affichées', 'Offline: showing your latest data'));
  }
}
function startDemo() {
  demo = true; ME = { name: 'Diana' }; const s = window.BIGEE_SEED, t = P.num(today()), d0 = P.str(P.monday(t));
  const I = (id, domain, title, title_en, who, freq, o) => ({ id, domain, title, title_en, who, freq, days: [], start_date: d0, reminders: [], measure: 'check', moves: {}, ...o });
  D = s ? JSON.parse(JSON.stringify(s)) : { plan_logs: [], plan_income: [], plan_items: [I('1', 'spirituel', 'Temps de prière', 'Prayer time', 'Ensemble', 'weekly', { days: [3, 6], time: '20:00', duration: 45 }), I('2', 'sante', 'Boire de l’eau', 'Drink water', 'Chacun', 'daily', { measure: 'number', target: 2, unit: 'L', step: 0.5 }), I('3', 'sante', 'Marcher 30 minutes', 'Walk 30 minutes', 'Chacun', 'weekly', { days: [1, 3, 5, 6] }), I('4', 'relation', 'Appeler un ami', 'Call a friend', 'Chacun', 'weekly', { days: [6, 0] }), I('5', 'finances', 'Point budget', 'Budget check-in', 'Ensemble', 'biweekly', { days: [6], time: '10:00', duration: 30 }), I('6', 'carriere', 'Session de formation', 'Study session', 'Chacun', 'weekly', { days: [2, 4, 6], time: '18:00', duration: 60 })],
    plan_goals: [{ id: 'a', key: 'income', domain: 'finances', title: 'Revenu mensuel', title_en: 'Monthly income', who: 'Diana', kind: 'number', start_value: 100, target_value: 200, unit: '$', steps: [], sort: 0 }, { id: 'b', domain: 'carriere', title: 'Finir un cours en ligne', title_en: 'Finish an online course', who: 'Chacun', kind: 'steps', steps: [{ t: 'Module 1', done: true }, { t: 'Module 2', done: false }], sort: 0 }],
    plan_readings: [{ id: 'r', start_date: d0, end_date: P.str(P.num(d0) + 13), passage: 'Psaume 23', passage_en: 'Psalm 23', theme: 'La confiance', theme_en: 'Trust' }] };
  render();
}
let seen = today();
document.addEventListener('visibilitychange', () => { if (document.hidden || !ME) return; if (today() !== seen) { if (sel === seen) { sel = today(); month = sel.slice(0, 7); } seen = today(); render(); } if (!demo) load().then(render).catch(() => {}); });
window.BiGee = { startDemo, state: () => ({ D, sel, view }) };
if ('serviceWorker' in navigator) { const had = navigator.serviceWorker.controller; navigator.serviceWorker.register('sw.js').catch(() => {}); let once = false; navigator.serviceWorker.addEventListener('controllerchange', () => { if (had && !once) { once = true; location.reload(); } }); }
supa = window.supabase.createClient(SUPA_URL, SUPA_KEY);
supa.auth.onAuthStateChange((ev, s) => { if (demo) return; if (ev === 'SIGNED_OUT') { user = null; loginView(); } else if (ev === 'INITIAL_SESSION' || ev === 'SIGNED_IN') setTimeout(() => enter(s), 0); });
}
