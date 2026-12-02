// The one shared wishlist, kept in Netlify Blobs.
//   GET  /api/wishes            -> { state }            (anyone: the read-only view)
//   POST /api/wishes            -> { ok }               (checks the passcode, used to unlock editing)
//   PUT  /api/wishes  {state}   -> { ok }               (passcode only: saves the wishlist)
// The passcode is the WISH_PASSCODE environment variable set in Netlify.
import { getStore } from '@netlify/blobs';
import { checkPass, json, sleep } from '../lib/auth.mjs';

const MAX_BYTES = 2_000_000; // images live in /api/img, so the wishlist itself stays small

export default async (req) => {
  const store = getStore({ name: 'wishlist', consistency: 'strong' });

  if (req.method === 'GET') {
    const state = await store.get('state', { type: 'json' });
    return json({ state: state || null });
  }

  const auth = checkPass(req);
  if (auth.error) return json({ error: auth.error }, 500);
  if (!auth.ok) { await sleep(900); return json({ error: 'wrong passcode' }, 401); }

  if (req.method === 'POST') return json({ ok: true });

  if (req.method === 'PUT') {
    const text = await req.text();
    if (text.length > MAX_BYTES) return json({ error: 'wishlist too large' }, 413);
    let body;
    try { body = JSON.parse(text); } catch { return json({ error: 'not JSON' }, 400); }
    const s = body && body.state;
    if (!s || !Array.isArray(s.lists) || !Array.isArray(s.wishes)) return json({ error: 'not a wishlist' }, 400);
    if (JSON.stringify(s).includes('data:')) return json({ error: 'upload images first' }, 400);
    await store.setJSON('state', s);
    return json({ ok: true });
  }

  return json({ error: 'method not allowed' }, 405);
};

export const config = { path: '/api/wishes' };
