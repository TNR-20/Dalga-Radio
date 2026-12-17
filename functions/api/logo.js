// Cloudflare Pages Function: dalgaradio.com/api/logo?u=<station logo address>
//
// The pixel page redraws station logos in pixels, which means reading the image's
// pixels. Browsers only allow that for images from the page's own site, so logos are
// passed through here (this also lets http-only logos show on the https site).
// Same job as api_logo in server.py, plus keeping listeners' downloads small:
//   1. Cloudflare shrinks the logo to 128 px first (Images → Transformations; the free
//      plan includes 5,000 different images a month). The page only needs ~24 px of it.
//   2. When it can't (switched off, the month's allowance used up, or a format it
//      doesn't resize, such as .ico), the original is passed on only if it is under
//      200 KB. Bigger ones are refused, and that record keeps its genre label.
// Only images, and only for Dalga's own pages. Answers are kept in Cloudflare's cache
// for a day and in browsers for a week.

const CAP = 200 * 1024;
const SHRINK = { width: 128, height: 128, fit: 'scale-down', format: 'webp' };
// the same browser-like agent as server.py: many station sites turn away anything else
const UA = 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/130.0 Safari/537.36';

export async function onRequestGet({ request, waitUntil }) {
  const site = request.headers.get('sec-fetch-site');
  if (site && site !== 'same-origin') return fail(403);

  let target;
  try { target = new URL(new URL(request.url).searchParams.get('u') || ''); } catch { return fail(400); }
  if (!/^https?:$/.test(target.protocol)) return fail(400);

  const cache = caches.default;
  const key = new Request(new URL(request.url).origin + '/api/logo?u=' + encodeURIComponent(target.href));
  const hit = await cache.match(key);
  if (hit) return hit;

  let got = await grab(target.href, SHRINK);
  if (got.retry) got = await grab(target.href, null);
  if (got.status) return none(got.status);
  const type = imageType(got.body);
  if (!type) return none(415);

  const out = new Response(got.body, {
    headers: {
      'Content-Type': type,
      'Cache-Control': 'public, max-age=604800',
      'X-Content-Type-Options': 'nosniff',
      // an svg opened on its own can't run script on dalgaradio.com
      'Content-Security-Policy': "default-src 'none'; style-src 'unsafe-inline'; sandbox",
    },
  });
  const keep = out.clone();
  keep.headers.set('Cache-Control', 'public, max-age=86400');
  waitUntil(cache.put(key, keep));
  return out;
}

/**
 * Fetch the logo, shrunk by Cloudflare when `image` is given.
 * → { body } on success, { status } to give up, { retry: true } when shrinking failed
 *   (then the original is tried; if shrinking was merely ignored, the original is what came back).
 */
async function grab(url, image) {
  let res;
  try {
    res = await fetch(url, {
      headers: { 'User-Agent': UA, Accept: 'image/*,*/*;q=0.5' },
      redirect: 'follow',
      signal: AbortSignal.timeout(8000),
      ...(image ? { cf: { image } } : {}),
    });
  } catch { return image ? { retry: true } : { status: 502 }; }
  if (!res.ok) {
    drop(res);
    const gone = res.status === 404 || res.status === 410;   // no use asking again without shrinking
    return image && !gone ? { retry: true } : { status: 404 };
  }
  const body = await readCapped(res, CAP);
  return body ? { body } : { status: 413 };
}

/** The body, or null as soon as it passes `cap` bytes (without downloading the rest). */
async function readCapped(res, cap) {
  if (Number(res.headers.get('content-length') || 0) > cap) { drop(res); return null; }
  if (!res.body) return new Uint8Array(0);
  const reader = res.body.getReader();
  const parts = [];
  let size = 0;
  for (;;) {
    const { done, value } = await reader.read();
    if (done) break;
    size += value.byteLength;
    if (size > cap) { reader.cancel().catch(() => {}); return null; }
    parts.push(value);
  }
  const out = new Uint8Array(size);
  let at = 0;
  for (const p of parts) { out.set(p, at); at += p.byteLength; }
  return out;
}

function drop(res) {
  try { res.body?.cancel().catch(() => {}); } catch {}
}

function fail(status) {
  return new Response(null, { status, headers: { 'Cache-Control': 'public, max-age=3600' } });
}

/**
 * No logo to give (the station's is gone, too big or not an image): an empty answer, not an error. The page
 * falls back to the genre label all the same, and a 404 here was a red error in every listener's console,
 * which search engines' page checks count against the site (PageSpeed, 2026-12-17). Why, for anyone looking:
 * X-Logo.
 */
function none(why) {
  return new Response(null, { status: 204, headers: { 'Cache-Control': 'public, max-age=3600', 'X-Logo': String(why) } });
}

/** Judge the type by the bytes: favicons are often served with the wrong one. */
function imageType(b) {
  const at = (i, ...xs) => xs.every((x, j) => b[i + j] === x);
  const ascii = (i, s) => [...s].every((ch, j) => b[i + j] === ch.charCodeAt(0));
  if (at(0, 0x89, 0x50, 0x4e, 0x47)) return 'image/png';
  if (at(0, 0xff, 0xd8, 0xff)) return 'image/jpeg';
  if (ascii(0, 'GIF87a') || ascii(0, 'GIF89a')) return 'image/gif';
  if (ascii(0, 'RIFF') && ascii(8, 'WEBP')) return 'image/webp';
  if (at(0, 0, 0, 1, 0) || at(0, 0, 0, 2, 0)) return 'image/x-icon';
  if (at(0, 0x42, 0x4d)) return 'image/bmp';
  if (ascii(4, 'ftypavif') || ascii(4, 'ftypavis')) return 'image/avif';
  const text = new TextDecoder().decode(b.subarray(0, 4096)).replace(/^﻿?\s*/, '').toLowerCase();
  if (/^(<svg|<\?xml|<!--|<!doctype svg)/.test(text) && text.includes('<svg')) return 'image/svg+xml';
  return null;
}
