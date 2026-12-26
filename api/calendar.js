// Flux iCalendar privé, une adresse par personne, à ajouter une fois dans Google Agenda.
const P = require('../plan-core.js');
const { sb } = require('./_lib.js');
const esc = (s) => String(s ?? '').replace(/\\/g, '\\\\').replace(/\r?\n/g, '\\n').replace(/([,;])/g, '\\$1');
const utc = (ms) => new Date(ms).toISOString().replace(/[-:]|\.\d{3}/g, '');
// Lignes de 75 octets au plus (RFC 5545), sans couper un caractère.
const fold = (l) => { let o = '', c = 0; for (const ch of l) { const b = Buffer.byteLength(ch); if (c + b > 73) { o += '\r\n '; c = 1; } o += ch; c += b; } return o; };

function ics({ person, tz, lang, items, readings }, now = Date.now()) {
  const en = lang === 'en', from = P.num(P.today(tz, new Date(now))) - 14, out = [];
  const L = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//BiGee//Plan//FR', 'CALSCALE:GREGORIAN', 'X-WR-CALNAME:BiGee ' + esc(person), 'X-WR-TIMEZONE:' + tz, 'REFRESH-INTERVAL;VALUE=DURATION:PT1H', 'X-PUBLISHED-TTL:PT1H'];
  const mine = items.filter((i) => P.concerns(i, person) && i.freq !== 'daily'); // les habitudes quotidiennes rempliraient l'agenda
  for (let n = from; n < from + 400; n++) for (const o of P.on(mine, n)) {
    const it = o.item, r = it.key === 'debrief' && P.reading(readings, P.num(o.origin));
    const title = (en && it.title_en) || it.title;
    L.push('BEGIN:VEVENT', 'UID:' + it.id + '-' + o.origin + '@bigee', 'DTSTAMP:' + utc(now));
    if (it.time) {
      const s = P.instant(o.day, it.time, tz);
      L.push('DTSTART:' + utc(s), 'DTEND:' + utc(s + (it.duration || 60) * 6e4));
    } else L.push('DTSTART;VALUE=DATE:' + o.day.replace(/-/g, ''), 'DTEND;VALUE=DATE:' + P.str(n + 1).replace(/-/g, ''));
    L.push('SUMMARY:' + esc(title + (r ? ' : ' + ((en && r.passage_en) || r.passage) : '')));
    if (it.note) L.push('DESCRIPTION:' + esc(it.note));
    if (!it.time) L.push('TRANSP:TRANSPARENT');
    L.push('END:VEVENT');
  }
  L.push('END:VCALENDAR');
  return L.map(fold).join('\r\n') + '\r\n';
}
module.exports = async (req, res) => {
  const t = String((req.query && req.query.t) || '');
  if (!/^[0-9a-f-]{36}$/.test(t)) return res.status(404).send('Not found');
  try {
    const d = await sb('rpc/plan_feed', { body: { p_token: t } });
    if (!d) return res.status(404).send('Not found');
    res.setHeader('Content-Type', 'text/calendar; charset=utf-8');
    res.setHeader('Cache-Control', 'private, max-age=300');
    res.status(200).send(ics(d));
  } catch (e) { console.error(e.message); res.status(502).send('Indisponible'); }
};
module.exports.ics = ics;
