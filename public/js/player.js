// Audio engine: plays a station, falls back to the local relay when a stream
// blocks browsers, reconnects when the signal drops, and exposes the real
// signal level for the VU meter.

const HLS_SRC = 'https://cdn.jsdelivr.net/npm/hls.js@1.7.4/dist/hls.light.min.js';
let hlsPromise = null;

function loadHls() {
  if (window.Hls) return Promise.resolve(window.Hls);
  hlsPromise ??= new Promise((resolve, reject) => {
    const s = document.createElement('script');
    s.src = HLS_SRC;
    s.async = true;
    s.onload = () => resolve(window.Hls);
    s.onerror = () => { hlsPromise = null; reject(new Error('hls.js failed to load')); };
    document.head.appendChild(s);
  });
  return hlsPromise;
}

export const isHlsUrl = url => /\.m3u8($|\?)/i.test(url);

// iPhones and iPads leave the volume to the device's buttons: a page can't set audio.volume
// there (it always reads back 1). Muting still works.
const VOLUME_SETTABLE = (() => {
  try { const a = document.createElement('audio'); a.volume = 0.5; return Math.abs(a.volume - 0.5) < 0.01; } catch { return true; }
})();

const relayHints = new Set((() => { try { return JSON.parse(localStorage.getItem('dalga:relay') || '[]'); } catch { return []; } })());

export class Player extends EventTarget {
  constructor(audio) {
    super();
    this.audio = audio;
    this.station = null;
    this.state = 'idle';            // idle | loading | playing | paused | error
    this.volume = 0.8;
    this.muted = false;
    this.fade = 1;                  // used by the sleep timer
    this.hls = null;
    this.ctx = null;
    this.analyser = null;
    this.gain = null;
    this.routes = [];
    this.routeIndex = 0;
    this.token = 0;
    this.retries = 0;
    this.established = false;
    this.buf = null;
    this.directOnly = false;        // true without server.py: no relay to fall back on
    // iOS stops Web Audio graphs in the background; play plain there.
    this.useGraph = !!(window.AudioContext || window.webkitAudioContext) &&
      !/iPad|iPhone|iPod/.test(navigator.userAgent) &&
      !(navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);

    audio.addEventListener('playing', () => this.onPlaying());
    audio.addEventListener('waiting', () => this.onWaiting());
    audio.addEventListener('error', () => this.onMediaError());
    audio.addEventListener('ended', () => this.fail(this.token, 'ended'));
  }

  // ---- public API
  async play(station) {
    if (station) this.station = station;
    if (!this.station) return;
    this.ensureGraph();
    this.routes = this.routesFor(this.station);
    this.routeIndex = 0;
    this.retries = 0;
    this.start();
  }

  pause() {
    this.token++;
    this.clearTimers();
    this.teardown();
    this.setState(this.station ? 'paused' : 'idle');
  }

  toggle() {
    if (this.state === 'playing' || this.state === 'loading') this.pause();
    else this.play();
  }

  setVolume(v) { this.volume = Math.max(0, Math.min(1, v)); this.applyVolume(); }
  setMuted(m) { this.muted = !!m; this.applyVolume(); }
  setFade(f) { this.fade = Math.max(0, Math.min(1, f)); this.applyVolume(); }

  /** RMS level of the live signal in dBFS, or null when not measurable. */
  level() {
    if (!this.analyser || this.state !== 'playing') return null;
    this.buf ??= new Float32Array(this.analyser.fftSize);
    this.analyser.getFloatTimeDomainData(this.buf);
    let sum = 0;
    for (let i = 0; i < this.buf.length; i++) sum += this.buf[i] * this.buf[i];
    const rms = Math.sqrt(sum / this.buf.length);
    return rms > 0 ? 20 * Math.log10(rms) : -100;
  }

  /** Frequency magnitudes (0–255, low to high) of the live signal, or null when not measurable. */
  spectrum() {
    if (!this.analyser || this.state !== 'playing') return null;
    this.freq ??= new Uint8Array(this.analyser.frequencyBinCount);
    this.analyser.getByteFrequencyData(this.freq);
    return this.freq;
  }

  get sampleRate() { return this.ctx?.sampleRate || 48000; }

  get canMeasure() { return !!this.analyser; }

  /** Can the page change the volume? (Through Web Audio always; without it, not on iOS.) */
  get canSetVolume() { return this.useGraph || VOLUME_SETTABLE; }

  // ---- internals
  routesFor(station) {
    const url = station.stream;
    const hls = station.hls || isHlsUrl(url);
    const mixed = location.protocol === 'https:' && url.startsWith('http:');
    const kind = hls ? 'hls' : 'direct';
    if (this.directOnly) {
      // no server to relay through (static hosting): an https page can't play http streams,
      // so try the same address over https
      return [{ kind, url: mixed ? 'https:' + url.slice(5) : url, direct: true }];
    }
    const direct = { kind, url, direct: true };
    const relay = { kind, url: (hls ? 'api/hls?url=' : 'api/stream?url=') + encodeURIComponent(url) };
    if (mixed) return [relay];
    // stations that refused the browser last time go straight to the relay
    return relayHints.has(url) ? [relay, direct] : [direct, relay];
  }

  rememberRoute() {
    const route = this.routes[this.routeIndex];
    const url = this.station?.stream;
    if (!route || !url || this.routes.length < 2) return;
    const changed = route.direct ? relayHints.delete(url) : !relayHints.has(url) && !!relayHints.add(url);
    if (changed) {
      try { localStorage.setItem('dalga:relay', JSON.stringify([...relayHints].slice(-200))); } catch {}
    }
  }

  ensureGraph() {
    if (!this.useGraph) return;
    try {
      if (!this.ctx) {
        const Ctx = window.AudioContext || window.webkitAudioContext;
        this.ctx = new Ctx();
        const src = this.ctx.createMediaElementSource(this.audio);
        this.analyser = this.ctx.createAnalyser();
        this.analyser.fftSize = 2048;
        this.gain = this.ctx.createGain();
        src.connect(this.analyser);
        this.analyser.connect(this.gain);
        this.gain.connect(this.ctx.destination);
        this.applyVolume();
      }
      if (this.ctx.state === 'suspended') this.ctx.resume();
    } catch (err) {
      console.warn('Web Audio unavailable, playing without meter', err);
      this.useGraph = false;
      this.ctx = this.analyser = this.gain = null;
    }
  }

  applyVolume() {
    // squared curve feels even across the slider
    const v = this.muted ? 0 : this.volume * this.volume * this.fade;
    if (this.gain) {
      this.audio.muted = false;
      this.audio.volume = 1;
      this.gain.gain.setTargetAtTime(v, this.ctx.currentTime, 0.04);
    } else {
      this.audio.muted = this.muted;   // the one control iOS lets a page use
      this.audio.volume = v;
    }
  }

  setState(state, detail) {
    if (this.state === state && !detail) return;
    this.state = state;
    this.dispatchEvent(new CustomEvent('state', { detail: { state, ...detail } }));
  }

  emit(type, detail) { this.dispatchEvent(new CustomEvent(type, { detail })); }

  clearTimers() {
    clearTimeout(this.watchdog);
    clearTimeout(this.stallTimer);
    clearTimeout(this.retryTimer);
  }

  teardown() {
    if (this.hls) { try { this.hls.destroy(); } catch {} this.hls = null; }
    const a = this.audio;
    a.pause();
    a.removeAttribute('src');
    a.load();
  }

  start() {
    const token = ++this.token;
    const route = this.routes[this.routeIndex];
    this.clearTimers();
    this.teardown();
    this.established = false;
    this.setState('loading');
    this.watchdog = setTimeout(() => {
      if (token === this.token && !this.established) this.fail(token, 'timeout');
    }, 14000);
    if (route.kind === 'hls') this.startHls(route.url, token);
    else this.startDirect(route.url, token);
  }

  startDirect(url, token) {
    const a = this.audio;
    // crossOrigin is required for the analyser; streams without CORS fail fast and move to the relay
    if (this.useGraph && /^https?:/i.test(url)) a.crossOrigin = 'anonymous';
    else a.removeAttribute('crossorigin');
    a.src = url;
    a.play().catch(err => this.onPlayRejected(err, token));
  }

  async startHls(url, token) {
    const a = this.audio;
    // iPhones and iPads play HLS themselves, and that keeps going in the background and when a
    // station is changed from the lock screen; elsewhere hls.js is used, so the meter can listen
    if (!this.useGraph && a.canPlayType('application/vnd.apple.mpegurl')) {
      a.removeAttribute('crossorigin');
      a.src = url;
      a.play().catch(err => this.onPlayRejected(err, token));
      return;
    }
    let Hls = null;
    try { Hls = await loadHls(); } catch {}
    if (token !== this.token) return;
    if (Hls && Hls.isSupported()) {
      const hls = new Hls({
        enableWorker: true,
        lowLatencyMode: false,
        backBufferLength: 30,
        manifestLoadingMaxRetry: 2,
        levelLoadingMaxRetry: 3,
        fragLoadingMaxRetry: 4,
      });
      this.hls = hls;
      hls.on(Hls.Events.ERROR, (_, data) => {
        if (data.fatal && token === this.token) this.fail(token, data.details);
      });
      hls.on(Hls.Events.MANIFEST_PARSED, () => {
        if (token === this.token) a.play().catch(err => this.onPlayRejected(err, token));
      });
      a.removeAttribute('crossorigin');
      hls.loadSource(url);
      hls.attachMedia(a);
    } else if (a.canPlayType('application/vnd.apple.mpegurl')) {
      if (this.useGraph && /^https?:/i.test(url)) a.crossOrigin = 'anonymous';
      a.src = url;
      a.play().catch(err => this.onPlayRejected(err, token));
    } else {
      this.fail(token, 'hls-unsupported');
    }
  }

  onPlayRejected(err, token) {
    if (token !== this.token) return;
    if (err?.name === 'AbortError') return;
    if (err?.name === 'NotAllowedError') {
      this.token++;
      this.clearTimers();
      this.teardown();
      this.setState('paused');
      this.emit('autoplay-blocked');
      return;
    }
    this.fail(token, err?.name || 'play-rejected');
  }

  onPlaying() {
    if (this.state !== 'loading') return;
    if (!this.established) this.rememberRoute();
    this.established = true;
    this.retries = 0;
    this.clearTimers();
    this.setState('playing');
  }

  onWaiting() {
    if (this.state !== 'playing') return;
    const token = this.token;
    this.setState('loading', { buffering: true });
    this.established = true;
    clearTimeout(this.stallTimer);
    this.stallTimer = setTimeout(() => {
      if (token === this.token && this.state === 'loading') this.fail(token, 'stalled');
    }, 12000);
  }

  onMediaError() {
    if (!this.audio.getAttribute('src') || this.hls) return; // hls.js reports its own errors
    if (this.state === 'paused' || this.state === 'idle') return;
    this.fail(this.token, 'media-error-' + (this.audio.error?.code ?? '?'));
  }

  fail(token, reason) {
    if (token !== this.token || this.state === 'paused' || this.state === 'idle') return;
    this.clearTimers();
    console.info('[player]', this.station?.name, 'route', this.routeIndex, 'failed:', reason);
    if (this.established && this.retries < 4) {
      // the signal dropped mid-listen: reconnect on the same route
      this.retries++;
      this.emit('reconnecting');
      this.setState('loading', { buffering: true });
      const delay = 800 * 2 ** (this.retries - 1);
      this.retryTimer = setTimeout(() => { if (token === this.token) this.start(); }, delay);
      return;
    }
    if (!this.established && this.routeIndex < this.routes.length - 1) {
      this.routeIndex++;
      this.start();
      return;
    }
    this.token++;
    this.teardown();
    this.setState('error');
    this.emit('failed', { reason });
  }
}
