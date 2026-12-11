/* Generated from lib/control/src by `npm run build` (lib/control). Do not edit. */
"use strict";
(() => {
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
})();
