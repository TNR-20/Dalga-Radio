// Cloudflare Pages Function: dalgaradio.com/og/<page>.png, the picture shown with a shared link to that page
// (its og:image). /og/radio/south-africa/classic-fm.png is the card for /radio/south-africa/classic-fm/.
//
// The card's words and place come from the page itself (<meta name="dalga:card">, written by tools/seo.py), so
// this only draws what the site published: card/draw.js, with the places and letters in card/art.js. Drawn cards
// are kept in Cloudflare's cache and in browsers for a week; the page's address for its card carries ?v=<hash of
// the card>, so a changed card gets a new address. Anything wrong (no such page, no card on it) gets the site's
// general picture instead, so a link always shows one.
import { drawCard } from '../../card/draw.js';

const PAGE = /^\/[a-z0-9-]+(\/[a-z0-9-]+){0,3}\/$/;
const ENTITIES = { '&quot;': '"', '&#x27;': "'", '&#39;': "'", '&lt;': '<', '&gt;': '>', '&amp;': '&' };

export async function onRequest({ request, env, waitUntil }) {
  if (request.method !== 'GET' && request.method !== 'HEAD') return new Response(null, { status: 405 });
  const url = new URL(request.url);
  const page = url.pathname.replace(/^\/og/, '').replace(/\.png$/, '/');
  if (!url.pathname.endsWith('.png') || !PAGE.test(page)) return general(url);

  const cache = caches.default;
  const key = new Request(url.origin + url.pathname + url.search);
  const hit = await cache.match(key);
  if (hit) return hit;

  try {
    const res = await env.ASSETS.fetch(new Request(url.origin + page));
    if (!res.ok) return general(url);
    const found = (await res.text()).match(/<meta name="dalga:card" content="([^"]*)">/);
    if (!found) return general(url);
    const card = JSON.parse(found[1].replace(/&(quot|#x27|#39|lt|gt|amp);/g, m => ENTITIES[m]));
    const png = await drawCard(card);
    const out = new Response(png, {
      headers: { 'Content-Type': 'image/png', 'Cache-Control': 'public, max-age=604800', 'X-Content-Type-Options': 'nosniff' },
    });
    waitUntil(cache.put(key, out.clone()));
    return out;
  } catch (err) {
    console.log('og card failed', page, String(err));
    return general(url);
  }
}

function general(url) {
  return Response.redirect(url.origin + '/og-image.png', 302);
}
