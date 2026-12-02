// Shared helpers: passcode check (constant-time) and JSON responses.
import { createHash, timingSafeEqual } from 'node:crypto';

const digest = (s) => createHash('sha256').update(String(s)).digest();

export function checkPass(req) {
  const pass = process.env.WISH_PASSCODE;
  if (!pass) return { error: 'WISH_PASSCODE is not set in Netlify' };
  const given = req.headers.get('x-passcode') || '';
  return { ok: timingSafeEqual(digest(given), digest(pass)) };
}

export const json = (body, status = 200) =>
  new Response(JSON.stringify(body), { status, headers: { 'content-type': 'application/json', 'cache-control': 'no-store' } });

export const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
