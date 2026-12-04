// Wish photos, stored by content hash in Vercel Blob.
//   GET  /api/img?k=<sha256>          -> the image (anyone, cached forever: the key is the content)
//   POST /api/img   body: data URL    -> { url }  (passcode only)
import { get, head, put } from '@vercel/blob';
import { createHash } from 'node:crypto';
import { ACCESS, checkPass, imgPath, json, sleep, writeFailed } from './_lib/shared.mjs';

const TYPES = ['image/webp', 'image/png', 'image/jpeg', 'image/gif'];
// Vercel caps a request body at 4.5 MB and the photo arrives as base64 (4/3 bigger), so ~3.2 MB of image
const MAX_BYTES = 3_200_000;

export async function GET(req) {
  const k = new URL(req.url).searchParams.get('k') || '';
  if (!/^[a-f0-9]{64}$/.test(k)) return new Response('bad key', { status: 400 });
  const hit = await get(imgPath(k), { access: ACCESS });
  if (!hit || hit.statusCode !== 200) return new Response('not found', { status: 404 });
  const type = hit.blob.contentType;
  return new Response(hit.stream, {
    headers: {
      'content-type': TYPES.includes(type) ? type : 'application/octet-stream',
      'cache-control': 'public, max-age=31536000, immutable',
      // let Vercel's CDN keep it too (the key is the content, so it never goes stale): repeat loads skip this function
      'cdn-cache-control': 'public, max-age=31536000, immutable',
      'x-content-type-options': 'nosniff',
    },
  });
}

export async function POST(req) {
  const auth = checkPass(req);
  if (auth.error) return json({ error: auth.error }, 500);
  if (!auth.ok) { await sleep(900); return json({ error: 'wrong passcode' }, 401); }

  const m = /^data:(image\/[a-z+]+);base64,([A-Za-z0-9+/=]+)$/.exec((await req.text()).trim());
  if (!m || !TYPES.includes(m[1])) return json({ error: 'not a supported image' }, 400);
  const bytes = Buffer.from(m[2], 'base64');
  if (bytes.length > MAX_BYTES) return json({ error: 'image too large' }, 413);
  const k = createHash('sha256').update(bytes).digest('hex');
  const url = `/api/img?k=${k}`;
  // the same photo sent twice (a retry, a double-click) is already stored: don't write it again
  if (await head(imgPath(k)).catch(() => null)) return json({ url });
  try {
    await put(imgPath(k), bytes, { access: ACCESS, allowOverwrite: true, addRandomSuffix: false, contentType: m[1] });
  } catch (err) { return writeFailed(err); }
  return json({ url });
}
