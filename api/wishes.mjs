// The one shared wishlist, kept in Vercel Blob.
//   GET  /api/wishes            -> { state }            (anyone: the read-only view)
//   POST /api/wishes            -> { ok }               (checks the passcode, used to unlock editing)
//   PUT  /api/wishes  {state}   -> { ok }               (passcode only: saves the wishlist)
// The passcode is the WISH_PASSCODE environment variable set in Vercel.
import { get, put } from '@vercel/blob';
import { ACCESS, STATE_PATH, checkPass, json, sleep, writeFailed } from './_lib/shared.mjs';

const MAX_BYTES = 2_000_000; // images live in /api/img, so the wishlist itself stays small

async function gate(req) {
  const auth = checkPass(req);
  if (auth.error) return json({ error: auth.error }, 500);
  if (!auth.ok) { await sleep(900); return json({ error: 'wrong passcode' }, 401); }
  return null;
}

export async function GET() {
  // useCache: false reads straight from storage, so a save shows up on the next load
  const hit = await get(STATE_PATH, { access: ACCESS, useCache: false });
  const state = hit && hit.statusCode === 200 ? JSON.parse(await new Response(hit.stream).text()) : null;
  return json({ state });
}

export async function POST(req) {
  return (await gate(req)) || json({ ok: true });
}

export async function PUT(req) {
  const denied = await gate(req);
  if (denied) return denied;
  const text = await req.text();
  if (text.length > MAX_BYTES) return json({ error: 'wishlist too large' }, 413);
  let body;
  try { body = JSON.parse(text); } catch { return json({ error: 'not JSON' }, 400); }
  const s = body && body.state;
  if (!s || !Array.isArray(s.lists) || !Array.isArray(s.wishes)) return json({ error: 'not a wishlist' }, 400);
  if (JSON.stringify(s).includes('data:')) return json({ error: 'upload images first' }, 400);
  try {
    await put(STATE_PATH, JSON.stringify(s), {
      access: ACCESS, allowOverwrite: true, addRandomSuffix: false, contentType: 'application/json', cacheControlMaxAge: 60,
    });
  } catch (err) { return writeFailed(err); }
  return json({ ok: true });
}
