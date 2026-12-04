// Shared helpers for the Vercel functions: passcode check (constant-time), JSON responses, blob access.
// (Files under api/_lib are not routes: Vercel skips paths starting with an underscore.)
import { createHash, timingSafeEqual } from 'node:crypto';

const digest = (s) => createHash('sha256').update(String(s)).digest();

export function checkPass(req) {
  const pass = process.env.WISH_PASSCODE;
  if (!pass) return { error: 'WISH_PASSCODE is not set in the Vercel project settings' };
  const given = req.headers.get('x-passcode') || '';
  return { ok: timingSafeEqual(digest(given), digest(pass)) };
}

export const json = (body, status = 200) =>
  new Response(JSON.stringify(body), { status, headers: { 'content-type': 'application/json', 'cache-control': 'no-store' } });

export const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

// The Blob store should be created as Private; set WISH_BLOB_ACCESS=public only if it was created public.
export const ACCESS = process.env.WISH_BLOB_ACCESS === 'public' ? 'public' : 'private';

// Paths inside the Blob store (the copy script uses the same ones)
export const STATE_PATH = 'wishlist/state.json';
export const imgPath = (k) => `wish-images/${k}`;

// a storage write that failed: busy (rate-limited) answers 429 so the page waits and tries again
export function writeFailed(err) {
  const busy = /too many|rate.?limit|429/i.test(`${err && (err.name || '')} ${err && err.message}`);
  console.error('blob write failed:', err);
  return json({ error: busy ? 'the server is busy, trying again' : 'could not store it' }, busy ? 429 : 503);
}
