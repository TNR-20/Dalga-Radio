// Ads on dalgaradio.com (Google AdSense). tools/seo.py adds the AdSense script, the ad boxes and this file
// to the online pages only: server.py and local builds without a site address have no ads.
//
// Where they go (decided with the site's owner, 2026-11-30): on wide screens one tall ad in each empty margin
// beside the player (.ad-rail, outside the app, never over it); on narrower screens one ad inside the
// "about" text under the station list (.ad-about). Since 2026-12-11 also an ad shelf between the station shelves
// on every screen (.ad-shelf, in the breaks app.js leaves after the 3rd and the 8th shelf): 320×100 on phones,
// a strip up to 728×90 elsewhere. Never in the player, the scene or over the phone mini player.
// On a computer the right rail follows the scroll (follow() below, within Google's rules for sticky ads).
// The page never asks for sound, video, anchors or full-screen ads: Auto ads is off for the site in AdSense.
//
// The boxes have fixed sizes (Google's "exact size per screen width" way of using a responsive ad unit), so
// nothing moves when an ad arrives, and a box Google leaves empty hides itself (see .ad-slot in pixel.css).
// Each box is filled once; an ad is never asked for again while the page is open.
// Consent in the EEA, the UK and Switzerland is Google's own message (AdSense → Privacy & messaging),
// which the AdSense script shows by itself; ads wait for the visitor's choice.
//
// Off dalgaradio.com, or with ?adtest in the address, ads are requested as tests (data-adtest="on").

const client = document.querySelector('meta[name="google-adsense-account"]')?.content;
// AdSense → Ads → By ad unit. The shelf ads use the about ad's unit ("Dalga about section"), so AdSense reports them together.
const SLOTS = { rail: '1678708788', about: '7719045512', shelf: '7719045512' };
const WIDE = matchMedia('(min-width: 1400px)');                // keep in step with .ad-rail in pixel.css
const PHONE = matchMedia('(max-width: 760px)');                // the same as `phone` in app.js
const MOUSE = matchMedia('(hover: hover) and (pointer: fine)');  // a computer: the only place Google allows an ad that follows
const RAIL_H = 600;
const test = !/(^|\.)dalgaradio\.com$/.test(location.hostname) || new URLSearchParams(location.search).has('adtest');
const player = document.getElementById('player');
const app = player?.closest('.app');
const list = document.getElementById('list');

const railRoom = box => parseFloat(getComputedStyle(box).getPropertyValue('--w')) || 0;
const shelfRoom = () => list?.clientWidth || 0;

/** The ad's size: rails take the width their breakpoint gives them; the about ad fits its box; a shelf ad is
 *  a 320×100 banner on phones and a strip as wide as the shelves (up to 728) elsewhere. */
function sizeOf(box) {
  if (box.dataset.slot === 'rail') return { w: Math.round(railRoom(box)) || 160, h: RAIL_H };
  if (box.dataset.slot === 'shelf') return PHONE.matches ? { w: Math.min(shelfRoom(), 320), h: 100 } : { w: Math.min(shelfRoom(), 728), h: 90 };
  const room = box.clientWidth;
  return room >= 728 ? { w: 728, h: 90 } : { w: Math.min(room, 336), h: 250 };
}

function fill(box) {
  if (box.dataset.filled || !box.offsetParent || !SLOTS[box.dataset.slot]) return;
  const { w, h } = sizeOf(box);
  const ins = document.createElement('ins');
  ins.className = 'adsbygoogle';
  ins.style.cssText = `display:inline-block;width:${w}px;height:${h}px`;
  ins.dataset.adClient = client;
  ins.dataset.adSlot = SLOTS[box.dataset.slot];
  if (test) ins.dataset.adtest = 'on';
  const home = box.querySelector('.ad-rail-in') || box;
  home.insertBefore(ins, home.querySelector(':scope > .plank'));   // a shelf ad sits on its plank
  box.dataset.filled = String(w);
  try { (window.adsbygoogle = window.adsbygoogle || []).push({}); } catch (err) { console.warn('ads:', err); }
}

/** The rails are columns in the margins (in the page, outside the app), from the top of the player card down to
 *  the end of the app: the room the right one's ad follows the scroll in. */
function placeRails() {
  if (!player) return;
  const top = Math.round(player.getBoundingClientRect().top + scrollY);
  const end = app ? Math.round(app.getBoundingClientRect().bottom + scrollY) : top;
  document.documentElement.style.setProperty('--rail-top', top + 'px');
  document.documentElement.style.setProperty('--rail-h', Math.max(0, end - top) + 'px');
}

/** The right rail's ad follows the scroll (position: sticky in its column, pixel.css) only where Google allows a sticky
 *  ad: on a computer, with the whole ad and its label in the window, and at least 32px between the ad and the window's
 *  edge (it keeps 20px from the app). The left one stays put: only one ad may follow at a time. */
function follow() {
  const rail = document.querySelector('.ad-rail-r');
  if (!rail) return;
  const edge = document.documentElement.clientWidth / 2 - 562 - railRoom(rail);   // 562: .ad-rail-r in pixel.css
  rail.classList.toggle('ad-follow', WIDE.matches && MOUSE.matches && edge >= 32 && innerHeight >= RAIL_H + 64);
}

/** The shelf ads wait at the end of the page until the list has its breaks, then each moves into one, before it
 *  has an ad. The breaks are never redrawn, so a shelf ad never moves again; when its break is hidden (favorites,
 *  one category, search results), so is the ad. */
const near = new IntersectionObserver(seen => { for (const e of seen) if (e.isIntersecting) fill(e.target); },
  { rootMargin: '600px 0px' });   // asked for a little before it scrolls into view, so it's seen when it comes
function placeShelfAds() {
  const breaks = list?.querySelectorAll(':scope > .shelf-break') || [];
  document.querySelectorAll('.ad-shelf').forEach((box, i) => {
    if (!breaks[i] || box.parentElement === breaks[i] || box.dataset.filled) return;
    breaks[i].append(box);
    box.hidden = false;
    near.observe(box);
  });
}

function update() {
  placeRails();
  follow();
  for (const box of document.querySelectorAll('.ad-slot')) {
    // an ad keeps the size it came with: if the window narrows and its room gets too small, it steps aside
    // rather than hang off the screen or over the app
    const room = { rail: railRoom, shelf: shelfRoom }[box.dataset.slot];
    if (room && box.dataset.filled) box.classList.toggle('ad-cramped', room(box) < Number(box.dataset.filled));
    if (box.dataset.slot === 'shelf') continue;   // filled as it comes near the screen (placeShelfAds)
    if ((box.dataset.slot === 'rail') === WIDE.matches) fill(box);   // each box is filled once, when it first shows
  }
}

if (client) {
  update();
  placeShelfAds();
  if (list) new MutationObserver(placeShelfAds).observe(list, { childList: true });   // the breaks come with the first list
  WIDE.addEventListener('change', update);
  addEventListener('resize', update, { passive: true });
  new ResizeObserver(update).observe(document.documentElement);   // also catches size changes without a resize event
  document.fonts?.ready.then(placeRails);
}
