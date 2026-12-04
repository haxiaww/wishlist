// One-time copy of the live wishlist (wishes + photos) from the Netlify site into the Vercel Blob store.
//
//   node --env-file=.env.local scripts/copy-from-netlify.mjs            (dry run: shows what it would copy)
//   node --env-file=.env.local scripts/copy-from-netlify.mjs --write    (copies)
//
// .env.local comes from `npx vercel env pull .env.local --environment=production` (it holds the store credentials; never commit it).
// Options: --from=https://other-site.netlify.app   --force (replace a wishlist that's already on Vercel)
// Photos keep their content-hash keys, so the wishlist's /api/img?k=… links work unchanged.
import { get, head, put } from '@vercel/blob';
import { ACCESS, STATE_PATH, imgPath } from '../api/_lib/shared.mjs';

const args = process.argv.slice(2);
const flag = (n) => args.includes(`--${n}`);
const FROM = (args.find((a) => a.startsWith('--from=')) || '--from=https://wishlish.netlify.app').slice(7).replace(/\/$/, '');
const WRITE = flag('write');

// either a classic read-write token, or the store id (newer stores: the SDK signs in with Vercel's OIDC token)
if (!process.env.BLOB_READ_WRITE_TOKEN && !process.env.BLOB_STORE_ID) {
  console.error('no Blob store credentials: run `npx vercel env pull .env.local --environment=production`, then use node --env-file=.env.local');
  process.exit(1);
}

const r = await fetch(`${FROM}/api/wishes`, { cache: 'no-store' });
if (!r.ok) throw new Error(`could not read ${FROM}/api/wishes: ${r.status}`);
const { state } = await r.json();
if (!state) { console.log('the Netlify site has no saved wishlist: nothing to copy'); process.exit(0); }

const keys = new Set();
for (const o of [...(state.lists || []), ...(state.wishes || [])]) {
  const m = /^\/api\/img\?k=([a-f0-9]{64})$/.exec(o.img || '');
  if (m) keys.add(m[1]);
}
console.log(`from ${FROM}: ${state.lists.length} lists, ${state.wishes.length} wishes, ${keys.size} photos`);

const existing = await get(STATE_PATH, { access: ACCESS, useCache: false });
if (existing && existing.statusCode === 200 && !flag('force')) {
  console.error('Vercel already has a saved wishlist; add --force to replace it');
  process.exit(1);
}
if (!WRITE) { console.log('dry run: nothing written. Add --write to copy.'); process.exit(0); }

let copied = 0, skipped = 0;
for (const k of keys) {
  const already = await head(imgPath(k)).catch(() => null);
  if (already) { skipped++; continue; }
  const res = await fetch(`${FROM}/api/img?k=${k}`);
  if (!res.ok) { console.warn(`  photo ${k.slice(0, 10)}… missing on Netlify (${res.status}), skipped`); continue; }
  const bytes = Buffer.from(await res.arrayBuffer());
  await put(imgPath(k), bytes, {
    access: ACCESS, allowOverwrite: true, addRandomSuffix: false, contentType: res.headers.get('content-type') || 'image/webp',
  });
  copied++;
  console.log(`  photo ${copied + skipped}/${keys.size}`);
}
await put(STATE_PATH, JSON.stringify(state), {
  access: ACCESS, allowOverwrite: true, addRandomSuffix: false, contentType: 'application/json', cacheControlMaxAge: 60,
});
console.log(`done: wishlist saved, ${copied} photos copied, ${skipped} already there`);
