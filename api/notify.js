// Prévient l'autre personne : tâche ajoutée ou tâche terminée. Lit la base avec la session de l'appelant.
const { sb, push } = require('./_lib.js');
const P = require('../plan-core.js');
module.exports = async (req, res) => {
  const token = String(req.headers.authorization || '').replace(/^Bearer /, ''), b = req.body || {};
  if (req.method !== 'POST' || !token) return res.status(401).json({ error: 'session' });
  if (!/^[\w-]{1,64}$/.test(b.item_id || '')) return res.status(400).json({ error: 'item_id' });
  try {
    const [me] = await sb('rpc/plan_me', { token, body: {} });
    const [it] = await sb('plan_items?select=*&id=eq.' + b.item_id, { token });
    if (!me || !it) return res.status(403).json({ error: 'accès' });
    const other = P.PEOPLE.find((p) => p !== me.name);
    if (b.kind !== 'done' && !P.concerns(it, other)) return res.json({ sent: 0 });
    const subs = await sb('plan_push?select=*&person=eq.' + other, { token });
    const r = await push(subs, (s) => {
      const en = s.lang === 'en', t = (en && it.title_en) || it.title;
      return b.kind === 'done' ? { title: me.name + (en ? ' finished' : ' a terminé'), body: t } : { title: en ? 'New from ' + me.name : 'Ajouté par ' + me.name, body: t + (it.time ? ' · ' + it.time : '') };
    });
    res.json({ sent: r.sent });
  } catch (e) { console.error(e.message); res.status(e.status === 401 ? 401 : 500).json({ error: 'interne' }); }
};
