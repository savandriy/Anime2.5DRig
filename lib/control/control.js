/* Generated from lib/control/src by `npm run build` (lib/control). Do not edit. */
"use strict";
(() => {
  // emotions.json
  var emotions_default = {
    _comment: "Emotion -> look. layers: expr_* layers shown (switched in only when intensity >= 0.35). blush, glow: 0..1 levels. blink: false when the eyes are already closed. params: offsets added to the rig's parameters (angleX/Y/Z head turn and tilt, eyeX/Y gaze with Y down, brow, mouthForm, eyeOpenL/R, irisScale, body). Levels and offsets are scaled by intensity. Edit freely; the page loads this file at start (the copy built into control.js is the fallback).",
    neutral: {},
    deadpan: {
      layers: ["expr_deadpan_eyes", "expr_deadpan_brows"],
      params: { mouthForm: -0.2, angleY: -0.05 }
    },
    amused: {
      layers: ["expr_smile_eyes", "expr_smile_brows", "expr_smile_mouth"],
      blink: false,
      blush: 0.3,
      params: { angleZ: 0.18, angleY: 0.08 }
    },
    teasing: {
      layers: ["expr_teasing_eyes", "expr_teasing_brows", "expr_teasing_mouth"],
      params: { angleZ: -0.22, angleX: 0.15, eyeX: 0.25 }
    },
    annoyed: {
      layers: ["expr_annoyed_eyes", "expr_annoyed_brows", "expr_annoyed_mouth"],
      params: { angleY: -0.12, angleX: -0.1 }
    },
    soft: {
      blush: 0.4,
      params: { eyeOpenL: -0.25, eyeOpenR: -0.25, brow: 0.25, mouthForm: 0.5, angleZ: 0.12 }
    },
    excited: {
      layers: ["expr_surprised_brows", "expr_smile_mouth"],
      blush: 0.25,
      params: { brow: 0.6, angleY: 0.15, irisScale: 0.1 }
    },
    flustered: {
      layers: ["expr_sad_brows"],
      blush: 1,
      params: { eyeX: -0.5, eyeY: 0.3, angleX: -0.2, angleZ: 0.1, mouthForm: -0.3 }
    },
    thinking: {
      params: { eyeX: 0.55, eyeY: -0.6, angleX: 0.2, angleY: 0.15, angleZ: -0.15, brow: -0.2, mouthForm: -0.2 }
    },
    sad: {
      layers: ["expr_sad_eyes", "expr_sad_brows", "expr_sad_mouth"],
      params: { angleY: -0.15, angleZ: 0.08 }
    },
    surprised: {
      layers: ["expr_surprised_eyes", "expr_surprised_brows", "expr_surprised_mouth"],
      params: { angleY: 0.12 }
    },
    entity: {
      layers: ["expr_deadpan_eyes", "expr_deadpan_brows"],
      glow: 1,
      params: { angleZ: 0, angleY: 0.05 }
    }
  };

  // src/layers.ts
  var norm = (n) => String(n ?? "").normalize("NFKC").trim().toLowerCase();
  function controlInfo(layerName) {
    const n = norm(layerName);
    let m = /^expr_([a-z]+)_(eyes|brows|mouth)$/.exec(n);
    if (m) return { kind: "expr", name: n, emotion: m[1], part: m[2] };
    if (n === "blush") return { kind: "blush", name: "blush" };
    if (n === "glow") return { kind: "glow", name: "glow" };
    m = /^mouth_([iueo])$/.exec(n);
    if (m) return { kind: "viseme", name: n, shape: m[1] };
    return null;
  }
  var isControlLayer = (layerName) => controlInfo(layerName) !== null;
  var PLACE = {
    eyes: { depth: 1.12, group: "head" },
    brows: { depth: 1.12, group: "head" },
    mouth: { depth: 1.08, group: "head" },
    viseme: { depth: 1.08, group: "head" },
    blush: { depth: 1.02, group: "head" },
    glow: { depth: 1, group: "body" }
  };
  function adaptRig(rig) {
    const ours = /* @__PURE__ */ new Set();
    for (const part of rig.layers) {
      const info = controlInfo(part.source || part.name);
      if (!info) continue;
      Object.assign(part, PLACE[info.kind === "expr" ? info.part : info.kind]);
      part.ctl = info;
      part.fade = "ctl";
      part.unknown = false;
      if (info.kind === "glow") part.blend = "add";
      ours.add(part.source || part.name);
    }
    rig.warnings = rig.warnings.filter((w) => ![...ours].some((n) => w.includes(`"${n}"`)));
    return rig;
  }
  globalThis.AvatarLayers = { controlInfo, isControlLayer, adaptRig };

  // src/validate.ts
  var EMOTIONS = [
    "neutral",
    "deadpan",
    "amused",
    "teasing",
    "annoyed",
    "soft",
    "excited",
    "flustered",
    "thinking",
    "sad",
    "surprised",
    "entity"
  ];
  var VISEMES = ["a", "i", "u", "e", "o", "closed"];
  var KNOWN = ["avatar.emotion", "avatar.mouth", "avatar.viseme", "avatar.look", "avatar.blink", "avatar.param", "avatar.ping"];
  var inRange = (v, lo, hi) => typeof v === "number" && Number.isFinite(v) && v >= lo && v <= hi;
  var oneOf = (v, list) => typeof v === "string" && list.includes(v);
  function keys(o, required, optional = []) {
    const all = ["v", "type", ...required, ...optional];
    return Object.keys(o).every((k) => all.includes(k)) && required.every((k) => k in o);
  }
  function validate(x) {
    if (!x || typeof x !== "object" || Array.isArray(x)) return { ok: false, reason: "invalid" };
    const o = x;
    if (typeof o.type !== "string") return { ok: false, reason: "invalid" };
    if (!oneOf(o.type, KNOWN)) return { ok: false, reason: "unknown" };
    if (o.v !== 1) return { ok: false, reason: "invalid" };
    let good = false;
    switch (o.type) {
      case "avatar.emotion":
        good = keys(o, ["name"], ["intensity", "ms"]) && oneOf(o.name, EMOTIONS) && (o.intensity === void 0 || inRange(o.intensity, 0, 1)) && (o.ms === void 0 || Number.isInteger(o.ms) && inRange(o.ms, 0, 1e4));
        break;
      case "avatar.mouth":
        good = keys(o, ["level"]) && inRange(o.level, 0, 1);
        break;
      case "avatar.viseme":
        good = keys(o, ["shape"]) && oneOf(o.shape, VISEMES);
        break;
      case "avatar.look":
        good = keys(o, ["x", "y"]) && inRange(o.x, -1, 1) && inRange(o.y, -1, 1);
        break;
      case "avatar.param":
        good = keys(o, ["id", "value"]) && o.id === "glow" && inRange(o.value, 0, 1);
        break;
      case "avatar.blink":
      case "avatar.ping":
        good = keys(o, []);
        break;
    }
    return good ? { ok: true, msg: o } : { ok: false, reason: "invalid" };
  }

  // src/control.ts
  var STALE_MS = 3e3;
  var MOUTH_STALE_MS = 250;
  var IDLE_FADE_MS = 400;
  var PARAM_FADE_MS = 150;
  var VISEME_FADE_MS = 60;
  var MOUTH_ATTACK_MS = 30;
  var MOUTH_RELEASE_MS = 80;
  var MAX_BYTES = 4096;
  var EXPR_MIN = 0.35;
  var LOOK_HEAD = 0.3;
  var PARAM_KEYS = /* @__PURE__ */ new Set(["angleX", "angleY", "angleZ", "eyeX", "eyeY", "brow", "mouthForm", "eyeOpenL", "eyeOpenR", "irisScale", "body"]);
  var Fader = class {
    constructor() {
      this.cur = 0;
      this.target = 0;
      this.rate = Infinity;
    }
    set(target2, ms) {
      this.target = target2;
      this.rate = ms > 0 ? Math.abs(target2 - this.cur) / ms : Infinity;
    }
    step(dtMs) {
      const d = this.target - this.cur, s = this.rate * dtMs;
      this.cur = !Number.isFinite(s) || Math.abs(d) <= s ? this.target : this.cur + Math.sign(d) * s;
    }
  };
  function checkEmotions(x) {
    if (!x || typeof x !== "object") return null;
    const src = x, out = {};
    const level = (v) => v === void 0 || typeof v === "number" && v >= 0 && v <= 1;
    for (const name of EMOTIONS) {
      const d = src[name] ?? {};
      if (typeof d !== "object" || !level(d.blush) || !level(d.glow) || d.blink !== void 0 && typeof d.blink !== "boolean") return null;
      if (d.layers !== void 0 && !(Array.isArray(d.layers) && d.layers.every((l) => typeof l === "string"))) return null;
      const params = d.params ?? {};
      if (typeof params !== "object" || !Object.entries(params).every(([k, v]) => PARAM_KEYS.has(k) && typeof v === "number" && Number.isFinite(v))) return null;
      out[name] = {
        layers: d.layers?.map((l) => l.toLowerCase()),
        blush: d.blush,
        glow: d.glow,
        blink: d.blink,
        params
      };
    }
    return out;
  }
  var emotions = checkEmotions(emotions_default);
  var faders = /* @__PURE__ */ new Map();
  var fader = (key) => {
    let f = faders.get(key);
    if (!f) faders.set(key, f = new Fader());
    return f;
  };
  var url = null;
  var socket = null;
  var connected = false;
  var attempts = 0;
  var error = null;
  var active = false;
  var lastMessageAt = -Infinity;
  var lastMouthAt = -Infinity;
  var emotion = "neutral";
  var intensity = 0;
  var blinkAllowed = true;
  var mouthTarget = 0;
  var mouth = 0;
  var viseme = "a";
  var look = null;
  var blinkPending = false;
  var lastFrameAt = -1;
  var agg = { eyes: 0, brows: 0, mouth: 0, viseme: 0, blush: 0, glow: 0 };
  var seen = { eyeOpenL: 1, eyeOpenR: 1, mouthOpen: 0 };
  var stats = { received: 0, ignored: 0, invalid: 0 };
  var exprLayers = () => new Set(Object.values(emotions).flatMap((d) => d.layers ?? []));
  var paramKeys = () => new Set(Object.values(emotions).flatMap((d) => Object.keys(d.params ?? {})));
  function setEmotion(name, level, ms) {
    const d = emotions[name] ?? {}, show = level >= EXPR_MIN;
    emotion = name;
    intensity = level;
    blinkAllowed = d.blink !== false;
    for (const l of exprLayers()) fader("layer:" + l).set(show && d.layers?.includes(l) ? 1 : 0, ms);
    fader("blush").set((d.blush ?? 0) * level, ms);
    fader("glow:emotion").set((d.glow ?? 0) * level, ms);
    for (const k of paramKeys()) fader("param:" + k).set((d.params?.[k] ?? 0) * level, ms);
  }
  function setViseme(shape) {
    viseme = shape;
    for (const s of ["i", "u", "e", "o"]) fader("viseme:" + s).set(shape === s ? 1 : 0, VISEME_FADE_MS);
  }
  function goIdle() {
    active = false;
    setEmotion("neutral", 1, IDLE_FADE_MS);
    fader("glow:param").set(0, IDLE_FADE_MS);
    setViseme("a");
    look = null;
    mouthTarget = 0;
  }
  function apply(msg, now) {
    stats.received++;
    lastMessageAt = now;
    active = true;
    switch (msg.type) {
      case "avatar.emotion":
        setEmotion(msg.name, msg.intensity ?? 1, msg.ms ?? 250);
        break;
      case "avatar.mouth":
        mouthTarget = msg.level;
        lastMouthAt = now;
        break;
      case "avatar.viseme":
        setViseme(msg.shape);
        break;
      case "avatar.look":
        look = { x: msg.x, y: msg.y };
        break;
      case "avatar.blink":
        blinkPending = true;
        break;
      case "avatar.param":
        fader("glow:param").set(msg.value, PARAM_FADE_MS);
        break;
      case "avatar.ping":
        break;
    }
  }
  function receive(raw) {
    if (typeof raw !== "string" || raw.length > MAX_BYTES) {
      stats.invalid++;
      return;
    }
    let data;
    try {
      data = JSON.parse(raw);
    } catch {
      stats.invalid++;
      return;
    }
    const r = validate(data);
    if (r.ok) apply(r.msg, performance.now());
    else if (r.reason === "unknown") stats.ignored++;
    else stats.invalid++;
  }
  function connect() {
    if (!url) return;
    try {
      socket = new WebSocket(url);
    } catch (e) {
      error = String(e);
      retry();
      return;
    }
    socket.onopen = () => {
      connected = true;
      attempts = 0;
      error = null;
    };
    socket.onmessage = (ev) => receive(ev.data);
    socket.onclose = () => {
      connected = false;
      socket = null;
      retry();
    };
    socket.onerror = () => {
      error = "connection failed";
    };
  }
  function retry() {
    const delay = Math.min(8e3, 500 * 2 ** attempts++) * (0.8 + Math.random() * 0.4);
    setTimeout(connect, delay);
  }
  async function loadEmotions() {
    if (typeof location === "undefined" || !location.protocol.startsWith("http")) return;
    try {
      const r = await fetch("lib/control/emotions.json", { cache: "no-store" });
      const map = r.ok ? checkEmotions(await r.json()) : null;
      if (map) {
        emotions = map;
        if (active) setEmotion(emotion, intensity, 0);
      } else if (r.ok) console.warn("lib/control/emotions.json is not valid; using the built-in emotions");
    } catch {
    }
  }
  function start(ctl) {
    if (!ctl) return false;
    let u;
    try {
      u = new URL(ctl);
    } catch {
      error = "bad ctl URL";
      console.warn("ctl: not a URL:", ctl);
      return false;
    }
    if (u.protocol !== "ws:" && u.protocol !== "wss:") {
      error = "ctl must be ws:// or wss://";
      console.warn("ctl:", error);
      return false;
    }
    url = u.href;
    loadEmotions();
    connect();
    return true;
  }
  var smooth = (t) => {
    t = Math.max(0, Math.min(1, t));
    return t * t * (3 - 2 * t);
  };
  var eyeOpenFade = (e) => smooth((Math.min(e.eyeOpenL, e.eyeOpenR) - (0.1 + e.eyeEase * 0.45)) / 0.15);
  var mouthOpenFade = (e) => smooth((e.mouthOpen - (0.05 + e.mouthEase * 0.35)) / 0.12);
  function target(tgt, dt) {
    const now = performance.now(), dtMs = dt * 1e3;
    lastFrameAt = now;
    if (active && now - lastMessageAt > STALE_MS) goIdle();
    for (const f of faders.values()) f.step(dtMs);
    const want = active && now - lastMouthAt <= MOUTH_STALE_MS ? mouthTarget : 0;
    mouth += (want - mouth) * (1 - Math.exp(-dtMs / (want > mouth ? MOUTH_ATTACK_MS : MOUTH_RELEASE_MS)));
    for (const k of paramKeys()) if (k in tgt) tgt[k] += fader("param:" + k).cur;
    if (active && look) {
      tgt.eyeX = look.x;
      tgt.eyeY = -look.y;
      tgt.angleX += look.x * LOOK_HEAD;
      tgt.angleY += look.y * LOOK_HEAD;
    }
    agg.eyes = agg.brows = agg.mouth = agg.viseme = 0;
    for (const [key, f] of faders) {
      if (key.startsWith("layer:")) {
        const info = controlInfo(key.slice(6));
        if (info?.kind === "expr") agg[info.part] = Math.max(agg[info.part], f.cur);
      } else if (key.startsWith("viseme:")) agg.viseme = Math.max(agg.viseme, f.cur);
    }
    agg.blush = fader("blush").cur;
    agg.glow = Math.max(fader("glow:emotion").cur, fader("glow:param").cur);
    const flags = { noTalk: active, noRand: active && look !== null, noBlink: !blinkAllowed && agg.eyes > 0.5, blinkNow: blinkPending };
    blinkPending = false;
    return flags;
  }
  function frame(e) {
    e.mouthOpen = Math.max(e.mouthOpen, mouth);
    seen.eyeOpenL = e.eyeOpenL;
    seen.eyeOpenR = e.eyeOpenR;
    seen.mouthOpen = e.mouthOpen;
  }
  function alpha(L, e) {
    const info = L.ctl;
    if (info) {
      switch (info.kind) {
        case "expr": {
          let a = fader("layer:" + info.name).cur;
          if (info.part === "eyes" && blinkAllowed) a *= eyeOpenFade(e);
          if (info.part === "mouth") a *= 1 - mouthOpenFade(e);
          return a;
        }
        case "blush":
          return agg.blush;
        case "glow":
          return agg.glow;
        case "viseme":
          return fader("viseme:" + info.shape).cur * mouthOpenFade(e);
      }
    }
    switch (L.bn) {
      case "eyewhite":
      case "irides":
      case "eyelash":
        return 1 - agg.eyes;
      case "eyebrow":
        return 1 - agg.brows;
      case "mouth_close":
        return 1 - agg.mouth;
      case "mouth_open":
        return 1 - agg.viseme;
    }
    return 1;
  }
  function status() {
    const now = performance.now();
    return {
      url,
      connected,
      active,
      error,
      emotion,
      intensity,
      viseme,
      look: look && { ...look },
      mouth: +mouth.toFixed(3),
      blush: +agg.blush.toFixed(3),
      glow: +agg.glow.toFixed(3),
      expr: { eyes: +agg.eyes.toFixed(3), brows: +agg.brows.toFixed(3), mouth: +agg.mouth.toFixed(3) },
      lastMessageAgoMs: Number.isFinite(lastMessageAt) ? Math.round(now - lastMessageAt) : null,
      running: lastFrameAt >= 0 && now - lastFrameAt < 1e3,
      frame: { ...seen },
      stats: { ...stats }
    };
  }
  var debug = {
    send(msg) {
      receive(JSON.stringify(msg));
      return status();
    },
    emotions: () => [...EMOTIONS]
  };
  globalThis.AvatarControl = { start, target, frame, alpha, status, validate, debug };
})();
