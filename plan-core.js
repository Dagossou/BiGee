// BiGee : calcul des dates du planning. Partagé par l'app (navigateur) et les fonctions api/ (Node).
(function (P) {
  const DAY = 864e5;
  P.num = (s) => Math.round(Date.UTC(+s.slice(0, 4), +s.slice(5, 7) - 1, +s.slice(8, 10)) / DAY);
  P.str = (n) => new Date(n * DAY).toISOString().slice(0, 10);
  P.dow = (n) => (((n + 4) % 7) + 7) % 7; // 0 = dimanche
  P.monday = (n) => n - ((P.dow(n) + 6) % 7);
  P.PEOPLE = ['Diana', 'Daniel'];

  // Règle de répétition seule, sans les reports.
  P.rule = function (it, n) {
    if (it.archived || it.freq === 'none' || !it.start_date) return false;
    const s = P.num(it.start_date);
    if (it.freq === 'once') return n === s;
    if (n < s || (it.end_date && n > P.num(it.end_date))) return false;
    if (it.freq === 'daily') return true;
    const days = it.days || [], w = P.dow(n);
    if (!days.includes(w)) return false;
    if (it.freq === 'weekly') return true;
    if (it.freq === 'biweekly') return ((P.monday(n) - P.monday(s)) / 7) % 2 === 0;
    if (it.freq === 'monthly') {
      const d = new Date(n * DAY), dom = d.getUTCDate();
      const last = new Date(Date.UTC(d.getUTCFullYear(), d.getUTCMonth() + 1, 0)).getUTCDate();
      return +it.nth === -1 ? dom + 7 > last : Math.ceil(dom / 7) === +it.nth;
    }
    return false;
  };

  // Dates d'origine affichées ce jour-là. moves = { "origine": "nouvelle date" | null (annulée) }
  P.origins = function (it, n) {
    if (it.archived) return [];
    const mv = it.moves || {}, day = P.str(n), out = [];
    if (!(day in mv) && P.rule(it, n)) out.push(day);
    for (const from in mv) if (mv[from] === day && P.rule(it, P.num(from))) out.push(from);
    return out;
  };
  P.on = function (items, n) {
    const out = [];
    for (const item of items) for (const origin of P.origins(item, n)) out.push({ item, origin, day: P.str(n) });
    return out.sort((a, b) => (a.item.time || '').localeCompare(b.item.time || '') || a.item.title.localeCompare(b.item.title));
  };
  P.who = (it) => (it.who === 'Chacun' ? P.PEOPLE.slice() : [it.who]);
  P.concerns = (it, person) => it.who === person || it.who === 'Chacun' || it.who === 'Ensemble';
  P.reading = (list, n) => (list || []).find((r) => P.num(r.start_date) <= n && n <= P.num(r.end_date));

  // Heure locale -> instant UTC (ms), pour un fuseau IANA.
  P.instant = function (day, time, tz) {
    const guess = P.num(day) * DAY + (+time.slice(0, 2) * 60 + +time.slice(3, 5)) * 6e4;
    const off = (t) => {
      const p = {};
      new Intl.DateTimeFormat('en-US', { timeZone: tz, hourCycle: 'h23', year: 'numeric', month: 'numeric', day: 'numeric', hour: 'numeric', minute: 'numeric' })
        .formatToParts(t).forEach((x) => (p[x.type] = +x.value));
      return Date.UTC(p.year, p.month - 1, p.day, p.hour, p.minute) - Math.floor(t / 6e4) * 6e4;
    };
    return guess - off(guess - off(guess));
  };
  P.today = (tz, now) => new Intl.DateTimeFormat('en-CA', { timeZone: tz, year: 'numeric', month: '2-digit', day: '2-digit' }).format(now || new Date());
})(typeof module !== 'undefined' ? module.exports : (window.Plan = {}));
