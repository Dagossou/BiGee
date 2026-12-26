const test = require('node:test'), assert = require('node:assert');
const P = require('../plan-core.js'), { ics } = require('../api/calendar.js'), { due } = require('../api/reminders.js');
const base = { id: 'x', title: 'X', domain: 'sante', who: 'Ensemble', start_date: '2027-01-04', days: [], moves: {}, reminders: [], measure: 'check' };
const dates = (it, a = '2027-01-01', b = '2027-12-31') => { const o = []; for (let n = P.num(a); n <= P.num(b); n++) if (P.origins(it, n).length) o.push(P.str(n)); return o; };

test('hebdomadaire : mercredi et samedi', () => assert.deepEqual(dates({ ...base, freq: 'weekly', days: [3, 6] }).slice(0, 4), ['2027-01-06', '2027-01-09', '2027-01-13', '2027-01-16']));
test('un dimanche sur deux : débrief et open-up alternent', () => {
  const a = dates({ ...base, freq: 'biweekly', days: [0], start_date: '2027-01-10' }), b = dates({ ...base, freq: 'biweekly', days: [0], start_date: '2027-01-17' });
  assert.deepEqual(a.slice(0, 3), ['2027-01-10', '2027-01-24', '2027-02-07']); assert.deepEqual(b.slice(0, 2), ['2027-01-17', '2027-01-31']);
  assert.equal(a.filter((d) => b.includes(d)).length, 0);
});
test('2e lundi du mois, 12 fois', () => { const d = dates({ ...base, freq: 'monthly', days: [1], nth: 2 }); assert.equal(d.length, 12); assert.deepEqual(d.slice(0, 3), ['2027-01-11', '2027-02-08', '2027-03-08']); });
test('dernier dimanche du mois', () => assert.deepEqual(dates({ ...base, freq: 'monthly', days: [0], nth: -1 }).slice(0, 3), ['2027-01-31', '2027-02-28', '2027-03-28']));
test('report et annulation d’une date', () => {
  const it = { ...base, freq: 'weekly', days: [1], moves: { '2027-01-11': '2027-01-12', '2027-01-18': null } };
  assert.deepEqual(dates(it).slice(0, 3), ['2027-01-04', '2027-01-12', '2027-01-25']); assert.deepEqual(P.origins(it, P.num('2027-01-12')), ['2027-01-11']);
});
test('heure locale vers UTC, avec heure d’été', () => {
  assert.equal(new Date(P.instant('2027-01-06', '22:00', 'Africa/Lome')).toISOString(), '2027-01-06T22:00:00.000Z');
  assert.equal(new Date(P.instant('2027-07-06', '22:00', 'Europe/Paris')).toISOString(), '2027-07-06T20:00:00.000Z');
});
const members = [{ name: 'Diana', tz: 'Africa/Lome' }, { name: 'Daniel', tz: 'Africa/Lome' }];
const prayer = { ...base, id: 'p', title: 'Prière', freq: 'weekly', days: [3, 6], time: '22:00', reminders: [30, 0] };
const at = (s) => Date.parse(s);
test('rappels : au bon moment, pour les deux, pas si c’est fait', () => {
  const d = { items: [prayer], members, logs: [], readings: [] };
  assert.equal(due(d, at('2027-01-06T21:29:00Z')).length, 0); assert.deepEqual(due(d, at('2027-01-06T21:31:00Z')).map((x) => x.person), ['Diana', 'Daniel']);
  assert.equal(due(d, at('2027-01-06T21:46:00Z')).length, 0);
  assert.equal(due({ ...d, logs: [{ item_id: 'p', day: '2027-01-06', person: 'Ensemble', value: 1 }] }, at('2027-01-06T22:01:00Z')).length, 0);
});
test('rappel du jeûne la veille à 20h, et résumé à 7h', () => {
  const d = { items: [{ ...base, id: 'j', freq: 'monthly', days: [1], nth: 2, time: '06:00', reminders: [600] }], members, logs: [], readings: [] };
  const r = due(d, at('2027-01-10T20:02:00Z')); assert.equal(r.length, 2); assert.match(r[0].body, /Demain à 06h00/);
  assert.equal(due(d, at('2027-01-11T07:01:00Z')).filter((x) => x.key.startsWith('digest')).length, 2);
});
test('calendrier : une personne ne reçoit que ce qui la concerne, sans les habitudes quotidiennes', () => {
  const t = ics({ person: 'Diana', tz: 'Africa/Lome', lang: 'fr', readings: [], items: [prayer, { ...base, id: 'd', who: 'Daniel', freq: 'weekly', days: [1] }, { ...base, id: 'e', who: 'Chacun', freq: 'daily' }, { ...base, id: 'g', title: 'Gym, eau; fruit', who: 'Chacun', freq: 'weekly', days: [5] }] }, at('2027-01-01T00:00:00Z'));
  assert.match(t, /UID:p-2027-01-06@bigee/); assert.match(t, /DTSTART:20270106T220000Z/); assert.match(t, /SUMMARY:Gym\\, eau\\; fruit/); assert.doesNotMatch(t, /UID:[de]-/);
  assert.ok(t.split('\r\n').every((l) => Buffer.byteLength(l) <= 75));
});
