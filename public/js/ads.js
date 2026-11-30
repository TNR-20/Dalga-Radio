// Ads on dalgaradio.com (Google AdSense). tools/seo.py adds the AdSense script, the ad boxes and this file
// to the online pages only: server.py and local builds without a site address have no ads.
//
// Where they go (decided with the site's owner, 2026-11-30): on wide screens one tall ad in each empty margin
// beside the player (.ad-rail, outside the app, never over it); on narrower screens one ad inside the
// "about" text under the station list (.ad-about). Never in the player, the scene or over the phone mini player.
// The page never asks for sound, video, anchors or full-screen ads: Auto ads is off for the site in AdSense.
//
// The boxes have fixed sizes (Google's "exact size per screen width" way of using a responsive ad unit), so
// nothing moves when an ad arrives, and a box Google leaves empty hides itself (see .ad-slot in pixel.css).
// Consent in the EEA, the UK and Switzerland is Google's own message (AdSense → Privacy & messaging),
// which the AdSense script shows by itself; ads wait for the visitor's choice.
//
// Off dalgaradio.com, or with ?adtest in the address, ads are requested as tests (data-adtest="on").

const client = document.querySelector('meta[name="google-adsense-account"]')?.content;
const SLOTS = { rail: '1678708788', about: '7719045512' };   // AdSense → Ads → By ad unit
const WIDE = matchMedia('(min-width: 1400px)');                // keep in step with .ad-rail in pixel.css
const test = !/(^|\.)dalgaradio\.com$/.test(location.hostname) || new URLSearchParams(location.search).has('adtest');
const player = document.getElementById('player');

const railRoom = box => parseFloat(getComputedStyle(box).getPropertyValue('--w')) || 0;

/** The ad's size: rails take the width their breakpoint gives them; the about ad fits its box. */
function sizeOf(box) {
  if (box.dataset.slot === 'rail') return { w: Math.round(railRoom(box)) || 160, h: 600 };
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
  box.append(ins);
  box.dataset.filled = String(w);
  try { (window.adsbygoogle = window.adsbygoogle || []).push({}); } catch (err) { console.warn('ads:', err); }
}

/** The rails start level with the top of the player card (they hang in the page, outside the app). */
function placeRails() {
  if (player) document.documentElement.style.setProperty('--rail-top', Math.round(player.getBoundingClientRect().top + scrollY) + 'px');
}

function update() {
  placeRails();
  for (const box of document.querySelectorAll('.ad-slot')) {
    // an ad keeps the size it came with: if the window narrows and its margin gets too small, it steps aside
    // rather than hang off the screen or over the app
    if (box.dataset.slot === 'rail' && box.dataset.filled) box.classList.toggle('ad-cramped', railRoom(box) < Number(box.dataset.filled));
    if ((box.dataset.slot === 'rail') === WIDE.matches) fill(box);   // each box is filled once, when it first shows
  }
}

if (client) {
  update();
  WIDE.addEventListener('change', update);
  addEventListener('resize', update, { passive: true });
  new ResizeObserver(update).observe(document.documentElement);   // also catches size changes without a resize event
  document.fonts?.ready.then(placeRails);
}
