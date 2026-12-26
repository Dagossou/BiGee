// Appelée toutes les 5 minutes par la base (pg_cron). Le secret est vérifié par la base elle-même.
const P = require('../plan-core.js');
const { sb, push } = require('./_lib.js');
const LATE = 15 * 6e4; // un rappel en retard de plus de 15 min n'est plus envoyé
const DIGEST = '07:00';

// Rappels dus maintenant : [{ key, person, title, body, title_en, body_en }]
function due({ items, members, logs, readings }, now) {
  const out = [], done = new Set(logs.filter((l) => +l.value > 0).map((l) => l.item_id + '|' + l.day + '|' + l.person));
  const ok = (t) => t <= now && now - t < LATE;
  for (const m of members) {
    const tz = m.tz || 'Africa/Lome', n = P.num(P.today(tz, new Date(now)));
    const mine = items.filter((i) => P.concerns(i, m.name));
    for (const d of [0, 1]) for (const o of P.on(mine, n + d)) {
      const it = o.item, p = it.who === 'Ensemble' ? 'Ensemble' : m.name;
      if (!it.time || (it.measure !== 'number' && done.has(it.id + '|' + o.origin + '|' + p))) continue;
      const at = P.instant(o.day, it.time, tz);
      for (const min of it.reminders || []) if (ok(at - min * 6e4)) {
        const h = it.time.replace(':', 'h'), r = it.key === 'debrief' && P.reading(readings, P.num(o.origin));
        const more = r ? ' · ' + r.passage : '';
        out.push({ key: [it.id, o.origin, min, m.name].join('|'), person: m.name, title: it.title, title_en: it.title_en || it.title,
          body: (min ? (d ? 'Demain à ' : 'À ') + h : "C'est l'heure") + more, body_en: (min ? (d ? 'Tomorrow at ' : 'At ') + it.time : "It's time") + more });
      }
    }
    if (ok(P.instant(P.str(n), DIGEST, tz))) {
      const t = P.on(mine, n);
      if (t.length) {
        const list = (en) => t.filter((o) => !['daily'].includes(o.item.freq)).slice(0, 4).map((o) => (en && o.item.title_en) || o.item.title).join(', ');
        out.push({ key: 'digest|' + P.str(n) + '|' + m.name, person: m.name, title: t.length + ' choses prévues aujourd’hui', title_en: t.length + ' things planned today', body: list(false) || 'Eau, fruit, sommeil', body_en: list(true) || 'Water, fruit, sleep' });
      }
    }
  }
  return out;
}
module.exports = async (req, res) => {
  const secret = req.headers['x-cron-secret'];
  if (!secret) return res.status(401).json({ error: 'secret' });
  try {
    const d = await sb('rpc/plan_reminder_data', { body: { p_secret: secret } });
    if (!d) return res.status(401).json({ error: 'secret' });
    const list = due(d, Date.now());
    if (!list.length) return res.json({ sent: 0 });
    const fresh = new Set(await sb('rpc/plan_claim', { body: { p_secret: secret, p_keys: list.map((x) => x.key) } }));
    let sent = 0; const dead = [];
    for (const x of list) if (fresh.has(x.key)) {
      const r = await push(d.subs.filter((s) => s.person === x.person), (s) => (s.lang === 'en' ? { title: x.title_en, body: x.body_en, tag: x.key } : { title: x.title, body: x.body, tag: x.key }));
      sent += r.sent; dead.push(...r.dead);
    }
    if (dead.length) await sb('rpc/plan_prune', { body: { p_secret: secret, p_endpoints: dead } });
    res.json({ sent });
  } catch (e) { console.error(e.message); res.status(500).json({ error: 'interne' }); }
};
module.exports.due = due;
