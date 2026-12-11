// The avatar control API: with ?ctl=ws://host:port the page connects to the stream
// core as a WebSocket client and applies its messages (stage/schemas/avatar).
// Built to lib/control/control.js (global AvatarControl). app.js calls:
//   start(url)          once, at start-up
//   target(tgt, dt)     every frame, on the targets before smoothing -> TargetFlags
//   frame(e)            every frame, on the smoothed parameters (the mouth goes here)
//   alpha(L, e)         per layer when drawing: control layers' opacity, and how much
//                       of a base layer to hide under an expression
// With no message of any kind for 3 s the page goes back to its own idle behaviour.
import defaultEmotions from '../emotions.json';
import type { AvatarMessage } from './messages.gen';
import { controlInfo, type ControlInfo } from './layers';
import type { Frame, Layer, TargetFlags } from './upstream';
import { EMOTIONS, validate, type EmotionName, type VisemeShape } from './validate';

const STALE_MS = 3000, MOUTH_STALE_MS = 250, IDLE_FADE_MS = 400, PARAM_FADE_MS = 150, VISEME_FADE_MS = 60;
const MOUTH_ATTACK_MS = 30, MOUTH_RELEASE_MS = 80, MAX_BYTES = 4096, EXPR_MIN = 0.35, LOOK_HEAD = 0.3;
const PARAM_KEYS = new Set(['angleX', 'angleY', 'angleZ', 'eyeX', 'eyeY', 'brow', 'mouthForm', 'eyeOpenL', 'eyeOpenR', 'irisScale', 'body']);

interface EmotionDef { layers?: string[]; blush?: number; glow?: number; blink?: boolean; params?: Record<string, number> }
type EmotionMap = Record<EmotionName, EmotionDef>;

/** A value that moves linearly to its target over a given time. */
class Fader {
  cur = 0; target = 0; private rate = Infinity;
  set(target: number, ms: number) { this.target = target; this.rate = ms > 0 ? Math.abs(target - this.cur) / ms : Infinity; }
  step(dtMs: number) {
    const d = this.target - this.cur, s = this.rate * dtMs;
    this.cur = !Number.isFinite(s) || Math.abs(d) <= s ? this.target : this.cur + Math.sign(d) * s;
  }
}

// ---------- emotions ----------
function checkEmotions(x: unknown): EmotionMap | null {
  if (!x || typeof x !== 'object') return null;
  const src = x as Record<string, unknown>, out = {} as EmotionMap;
  const level = (v: unknown) => v === undefined || (typeof v === 'number' && v >= 0 && v <= 1);
  for (const name of EMOTIONS) {
    const d = (src[name] ?? {}) as Record<string, unknown>;
    if (typeof d !== 'object' || !level(d.blush) || !level(d.glow) || (d.blink !== undefined && typeof d.blink !== 'boolean')) return null;
    if (d.layers !== undefined && !(Array.isArray(d.layers) && d.layers.every((l) => typeof l === 'string'))) return null;
    const params = (d.params ?? {}) as Record<string, unknown>;
    if (typeof params !== 'object' || !Object.entries(params).every(([k, v]) => PARAM_KEYS.has(k) && typeof v === 'number' && Number.isFinite(v))) return null;
    out[name] = { layers: (d.layers as string[] | undefined)?.map((l) => l.toLowerCase()), blush: d.blush as number | undefined,
      glow: d.glow as number | undefined, blink: d.blink as boolean | undefined, params: params as Record<string, number> };
  }
  return out;
}
let emotions: EmotionMap = checkEmotions(defaultEmotions)!;

// ---------- state ----------
const faders = new Map<string, Fader>();
const fader = (key: string) => { let f = faders.get(key); if (!f) faders.set(key, (f = new Fader())); return f; };
let url: string | null = null, socket: WebSocket | null = null, connected = false, attempts = 0, error: string | null = null;
let active = false, lastMessageAt = -Infinity, lastMouthAt = -Infinity;
let emotion: EmotionName = 'neutral', intensity = 0, blinkAllowed = true;
let mouthTarget = 0, mouth = 0, viseme: VisemeShape = 'a', look: { x: number; y: number } | null = null, blinkPending = false;
let lastFrameAt = -1;
const agg = { eyes: 0, brows: 0, mouth: 0, viseme: 0, blush: 0, glow: 0 };   // per frame, for alpha()
const seen = { eyeOpenL: 1, eyeOpenR: 1, mouthOpen: 0 };
const stats = { received: 0, ignored: 0, invalid: 0 };

const exprLayers = () => new Set(Object.values(emotions).flatMap((d) => d.layers ?? []));
const paramKeys = () => new Set(Object.values(emotions).flatMap((d) => Object.keys(d.params ?? {})));

function setEmotion(name: EmotionName, level: number, ms: number) {
  const d = emotions[name] ?? {}, show = level >= EXPR_MIN;
  emotion = name; intensity = level; blinkAllowed = d.blink !== false;
  for (const l of exprLayers()) fader('layer:' + l).set(show && d.layers?.includes(l) ? 1 : 0, ms);
  fader('blush').set((d.blush ?? 0) * level, ms);
  fader('glow:emotion').set((d.glow ?? 0) * level, ms);
  for (const k of paramKeys()) fader('param:' + k).set((d.params?.[k] ?? 0) * level, ms);
}
function setViseme(shape: VisemeShape) {
  viseme = shape;
  for (const s of ['i', 'u', 'e', 'o']) fader('viseme:' + s).set(shape === s ? 1 : 0, VISEME_FADE_MS);
}
function goIdle() {
  active = false;
  setEmotion('neutral', 1, IDLE_FADE_MS);
  fader('glow:param').set(0, IDLE_FADE_MS);
  setViseme('a'); look = null; mouthTarget = 0;
}

function apply(msg: AvatarMessage, now: number) {
  stats.received++; lastMessageAt = now; active = true;
  switch (msg.type) {
    case 'avatar.emotion': setEmotion(msg.name, msg.intensity ?? 1, msg.ms ?? 250); break;
    case 'avatar.mouth': mouthTarget = msg.level; lastMouthAt = now; break;
    case 'avatar.viseme': setViseme(msg.shape); break;
    case 'avatar.look': look = { x: msg.x, y: msg.y }; break;
    case 'avatar.blink': blinkPending = true; break;
    case 'avatar.param': fader('glow:param').set(msg.value, PARAM_FADE_MS); break;
    case 'avatar.ping': break;
  }
}
/** Parse, check and apply one incoming message. */
function receive(raw: unknown) {
  if (typeof raw !== 'string' || raw.length > MAX_BYTES) { stats.invalid++; return; }
  let data: unknown;
  try { data = JSON.parse(raw); } catch { stats.invalid++; return; }
  const r = validate(data);
  if (r.ok) apply(r.msg, performance.now());
  else if (r.reason === 'unknown') stats.ignored++;
  else stats.invalid++;
}

// ---------- connection ----------
function connect() {
  if (!url) return;
  try { socket = new WebSocket(url); } catch (e) { error = String(e); retry(); return; }
  socket.onopen = () => { connected = true; attempts = 0; error = null; };
  socket.onmessage = (ev) => receive(ev.data);
  socket.onclose = () => { connected = false; socket = null; retry(); };
  socket.onerror = () => { error = 'connection failed'; };
}
function retry() {
  const delay = Math.min(8000, 500 * 2 ** attempts++) * (0.8 + Math.random() * 0.4);
  setTimeout(connect, delay);
}
async function loadEmotions() {
  if (typeof location === 'undefined' || !location.protocol.startsWith('http')) return;
  try {
    const r = await fetch('lib/control/emotions.json', { cache: 'no-store' });
    const map = r.ok ? checkEmotions(await r.json()) : null;
    if (map) { emotions = map; if (active) setEmotion(emotion, intensity, 0); }
    else if (r.ok) console.warn('lib/control/emotions.json is not valid; using the built-in emotions');
  } catch { /* keep the built-in copy */ }
}

/** Start the client for a ?ctl= value. Returns false (and does nothing) for a missing or bad URL. */
function start(ctl: string | null): boolean {
  if (!ctl) return false;
  let u: URL;
  try { u = new URL(ctl); } catch { error = 'bad ctl URL'; console.warn('ctl: not a URL:', ctl); return false; }
  if (u.protocol !== 'ws:' && u.protocol !== 'wss:') { error = 'ctl must be ws:// or wss://'; console.warn('ctl:', error); return false; }
  url = u.href;
  loadEmotions();
  connect();
  return true;
}

// ---------- per frame ----------
const smooth = (t: number) => { t = Math.max(0, Math.min(1, t)); return t * t * (3 - 2 * t); };
// The same thresholds as app.js fadeAlpha() for the open eyes and the open mouth.
const eyeOpenFade = (e: Frame) => smooth((Math.min(e.eyeOpenL, e.eyeOpenR) - (0.10 + e.eyeEase * 0.45)) / 0.15);
const mouthOpenFade = (e: Frame) => smooth((e.mouthOpen - (0.05 + e.mouthEase * 0.35)) / 0.12);

function target(tgt: Frame, dt: number): TargetFlags {
  const now = performance.now(), dtMs = dt * 1000;
  lastFrameAt = now;
  if (active && now - lastMessageAt > STALE_MS) goIdle();
  for (const f of faders.values()) f.step(dtMs);

  const want = active && now - lastMouthAt <= MOUTH_STALE_MS ? mouthTarget : 0;
  mouth += (want - mouth) * (1 - Math.exp(-dtMs / (want > mouth ? MOUTH_ATTACK_MS : MOUTH_RELEASE_MS)));

  for (const k of paramKeys()) if (k in tgt) tgt[k] += fader('param:' + k).cur;
  if (active && look) {
    tgt.eyeX = look.x; tgt.eyeY = -look.y;   // the rig's eyeY points down
    tgt.angleX += look.x * LOOK_HEAD; tgt.angleY += look.y * LOOK_HEAD;
  }
  agg.eyes = agg.brows = agg.mouth = agg.viseme = 0;
  for (const [key, f] of faders) {
    if (key.startsWith('layer:')) {
      const info = controlInfo(key.slice(6));
      if (info?.kind === 'expr') agg[info.part] = Math.max(agg[info.part], f.cur);
    } else if (key.startsWith('viseme:')) agg.viseme = Math.max(agg.viseme, f.cur);
  }
  agg.blush = fader('blush').cur;
  agg.glow = Math.max(fader('glow:emotion').cur, fader('glow:param').cur);
  const flags = { noTalk: active, noRand: active && look !== null, noBlink: !blinkAllowed && agg.eyes > 0.5, blinkNow: blinkPending };
  blinkPending = false;
  return flags;
}

function frame(e: Frame) {
  e.mouthOpen = Math.max(e.mouthOpen, mouth);
  seen.eyeOpenL = e.eyeOpenL; seen.eyeOpenR = e.eyeOpenR; seen.mouthOpen = e.mouthOpen;
}

function alpha(L: Layer & { ctl?: ControlInfo }, e: Frame): number {
  const info = L.ctl;
  if (info) {
    switch (info.kind) {
      case 'expr': {
        let a = fader('layer:' + info.name).cur;
        if (info.part === 'eyes' && blinkAllowed) a *= eyeOpenFade(e);   // a blink shows the normal closed eye
        if (info.part === 'mouth') a *= 1 - mouthOpenFade(e);           // talking shows mouth_open
        return a;
      }
      case 'blush': return agg.blush;
      case 'glow': return agg.glow;
      case 'viseme': return fader('viseme:' + info.shape).cur * mouthOpenFade(e);
    }
  }
  switch (L.bn) {
    case 'eyewhite': case 'irides': case 'eyelash': return 1 - agg.eyes;
    case 'eyebrow': return 1 - agg.brows;
    case 'mouth_close': return 1 - agg.mouth;
    case 'mouth_open': return 1 - agg.viseme;
  }
  return 1;
}

function status() {
  const now = performance.now();
  return {
    url, connected, active, error, emotion, intensity, viseme, look: look && { ...look },
    mouth: +mouth.toFixed(3), blush: +agg.blush.toFixed(3), glow: +agg.glow.toFixed(3),
    expr: { eyes: +agg.eyes.toFixed(3), brows: +agg.brows.toFixed(3), mouth: +agg.mouth.toFixed(3) },
    lastMessageAgoMs: Number.isFinite(lastMessageAt) ? Math.round(now - lastMessageAt) : null,
    running: lastFrameAt >= 0 && now - lastFrameAt < 1000,
    frame: { ...seen }, stats: { ...stats },
  };
}

/** For trying things from the console or the editor without a server: AvatarControl.debug.send({...}). */
const debug = {
  send(msg: unknown) { receive(JSON.stringify(msg)); return status(); },
  emotions: () => [...EMOTIONS],
};

(globalThis as Record<string, unknown>).AvatarControl = { start, target, frame, alpha, status, validate, debug };
