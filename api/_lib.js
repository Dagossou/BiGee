// Outils communs des fonctions. La clé anon est publique ; seule VAPID_PRIVATE est secrète (variable Vercel).
const webpush = require('web-push');
const URL_ = process.env.SUPABASE_URL || 'https://sapojxjmrzjrfjiejgwv.supabase.co';
const ANON = process.env.SUPABASE_ANON_KEY || 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InNhcG9qeGptcnpqcmZqaWVqZ3d2Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3ODI4ODY5MzgsImV4cCI6MjA5ODQ2MjkzOH0.kHd3h70SrDgd1S1H4GRd2hm8lbtCpJpoH8zJOkVF340';
const VAPID_PUBLIC = process.env.VAPID_PUBLIC || 'BPnOoub_4LopfpAMxPuYcUip4JtGMAN9IeDjl4aRZ9kkExblt5xiUmY6WlnTUrol9iS7bQOstWySfes3D5FJyeE';

async function sb(path, { token, body, method } = {}) {
  const r = await fetch(URL_ + '/rest/v1/' + path, {
    method: method || (body ? 'POST' : 'GET'),
    headers: { apikey: ANON, Authorization: 'Bearer ' + (token || ANON), 'Content-Type': 'application/json' },
    body: body ? JSON.stringify(body) : undefined,
  });
  const t = await r.text();
  if (!r.ok) throw Object.assign(new Error('supabase ' + r.status + ' ' + t.slice(0, 200)), { status: r.status });
  return t ? JSON.parse(t) : null;
}

// Envoie à une liste d'appareils ; renvoie les abonnements expirés.
async function push(subs, msg) {
  if (!process.env.VAPID_PRIVATE) throw new Error('VAPID_PRIVATE manquante');
  webpush.setVapidDetails('https://bi-gee.vercel.app', VAPID_PUBLIC, process.env.VAPID_PRIVATE);
  const dead = [];
  let sent = 0;
  await Promise.all(subs.map(async (s) => {
    const m = typeof msg === 'function' ? msg(s) : msg;
    try {
      await webpush.sendNotification({ endpoint: s.endpoint, keys: { p256dh: s.p256dh, auth: s.auth } }, JSON.stringify(m), { TTL: 3600 });
      sent++;
    } catch (e) { if (e.statusCode === 404 || e.statusCode === 410) dead.push(s.endpoint); else console.error('push', e.statusCode || e.message); }
  }));
  return { sent, dead };
}
module.exports = { sb, push };
