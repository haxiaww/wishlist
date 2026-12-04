// Upload a wishlist exported from the localhost preview (deploy/export-local.html -> wishlist-local.json) to Vercel Blob.
//
//   node --env-file=.env.local scripts/upload-local.mjs <wishlist-local.json>            (dry run: compares with Vercel)
//   node --env-file=.env.local scripts/upload-local.mjs <wishlist-local.json> --write    (replaces the wishlist on Vercel)
//
// Photos saved locally are embedded data URLs: each one is uploaded under its content hash and replaced by its /api/img link.
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { createHash } from 'node:crypto';
import { get, put } from '@vercel/blob';
import { ACCESS, STATE_PATH, imgPath } from '../api/_lib/shared.mjs';

const args = process.argv.slice(2);
const file = args.find((a) => !a.startsWith('--'));
if (!file) { console.error('usage: node --env-file=.env.local scripts/upload-local.mjs <wishlist-local.json> [--write]'); process.exit(1); }
if (!process.env.BLOB_READ_WRITE_TOKEN && !process.env.BLOB_STORE_ID) {
  console.error('no Blob store credentials: run `npx vercel env pull .env.local`, then use node --env-file=.env.local');
  process.exit(1);
}

const TYPES = ['image/webp', 'image/png', 'image/jpeg', 'image/gif'];
const state = JSON.parse(await readFile(file, 'utf8'));
if (!Array.isArray(state.lists) || !Array.isArray(state.wishes)) throw new Error(`${file} is not a wishlist`);

const describe = (s) => {
  const photos = [...s.lists, ...s.wishes].filter((o) => o.img).length;
  return `${s.lists.length} wishlists, ${s.wishes.length} wishes, ${photos} photos\n` +
    s.lists.map((l) => `    ${l.name}: ${s.wishes.filter((w) => w.listId === l.id).length}`).join('\n');
};
console.log(`localhost file: ${describe(state)}`);

const hit = await get(STATE_PATH, { access: ACCESS, useCache: false });
const current = hit && hit.statusCode === 200 ? await new Response(hit.stream).text() : null;
console.log(current ? `on Vercel now:  ${describe(JSON.parse(current))}` : 'on Vercel now:  nothing saved');

if (!args.includes('--write')) { console.log('dry run: nothing written. Add --write to replace the Vercel wishlist with the localhost one.'); process.exit(0); }

if (current) { // keep what was on Vercel, in case it is wanted back
  await mkdir('deploy', { recursive: true });
  const backup = `deploy/vercel-backup-${new Date().toISOString().replace(/[:.]/g, '-')}.json`;
  await writeFile(backup, current);
  console.log(`  saved the previous Vercel wishlist to ${backup}`);
}
let n = 0;
for (const o of [...state.lists, ...state.wishes]) {
  const m = /^data:(image\/[a-z+]+);base64,([A-Za-z0-9+/=]+)$/.exec((o.img || '').trim());
  if (!m) continue;
  if (!TYPES.includes(m[1])) { console.warn(`  skipped a ${m[1]} photo (not supported)`); o.img = null; continue; }
  const bytes = Buffer.from(m[2], 'base64');
  const k = createHash('sha256').update(bytes).digest('hex');
  await put(imgPath(k), bytes, { access: ACCESS, allowOverwrite: true, addRandomSuffix: false, contentType: m[1] });
  o.img = `/api/img?k=${k}`;
  console.log(`  photo ${++n}`);
}
if (JSON.stringify(state).includes('data:')) throw new Error('a photo is still embedded; nothing was saved');
await put(STATE_PATH, JSON.stringify(state), {
  access: ACCESS, allowOverwrite: true, addRandomSuffix: false, contentType: 'application/json', cacheControlMaxAge: 60,
});
console.log(`done: the Vercel wishlist is now the localhost one (${n} photos uploaded)`);
