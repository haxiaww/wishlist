// Wish photos, stored by content hash in Netlify Blobs.
//   GET  /api/img?k=<sha256>          -> the image (anyone, cached forever: the key is the content)
//   POST /api/img   body: data URL    -> { url }  (passcode only)
import { getStore } from '@netlify/blobs';
import { createHash } from 'node:crypto';
import { checkPass, json, sleep } from '../lib/auth.mjs';

const TYPES = ['image/webp', 'image/png', 'image/jpeg', 'image/gif'];
const MAX_BYTES = 4_000_000;

export default async (req) => {
  const store = getStore({ name: 'wish-images' });

  if (req.method === 'GET') {
    const k = new URL(req.url).searchParams.get('k') || '';
    if (!/^[a-f0-9]{64}$/.test(k)) return new Response('bad key', { status: 400 });
    const hit = await store.getWithMetadata(k, { type: 'arrayBuffer' });
    if (!hit) return new Response('not found', { status: 404 });
    return new Response(hit.data, {
      headers: {
        'content-type': TYPES.includes(hit.metadata?.type) ? hit.metadata.type : 'application/octet-stream',
        'cache-control': 'public, max-age=31536000, immutable',
        // let Netlify's CDN keep it too (the key is the content, so it never goes stale): repeat loads skip this function
        'netlify-cdn-cache-control': 'public, durable, max-age=31536000, immutable',
        'x-content-type-options': 'nosniff',
      },
    });
  }

  if (req.method !== 'POST') return json({ error: 'method not allowed' }, 405);
  const auth = checkPass(req);
  if (auth.error) return json({ error: auth.error }, 500);
  if (!auth.ok) { await sleep(900); return json({ error: 'wrong passcode' }, 401); }

  const m = /^data:(image\/[a-z+]+);base64,([A-Za-z0-9+/=]+)$/.exec((await req.text()).trim());
  if (!m || !TYPES.includes(m[1])) return json({ error: 'not a supported image' }, 400);
  const bytes = Buffer.from(m[2], 'base64');
  if (bytes.length > MAX_BYTES) return json({ error: 'image too large' }, 413);
  const k = createHash('sha256').update(bytes).digest('hex');
  await store.set(k, bytes, { metadata: { type: m[1] } });
  return json({ url: `/api/img?k=${k}` });
};

export const config = { path: '/api/img' };
