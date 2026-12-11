// Which PSD layers the control API drives, and how the rig should treat them.
// Built to lib/control/layers.js (global AvatarLayers). The PSD worker loads it with
// importScripts so Rigger.buildRig keeps these layers although they are hidden in
// the PSD; app.js calls adaptRig() on every rig before it is drawn.
import type { Rig, RigPart } from './upstream';

export type ExprPart = 'eyes' | 'brows' | 'mouth';
export type ControlInfo =
  | { kind: 'expr'; name: string; emotion: string; part: ExprPart }
  | { kind: 'blush'; name: 'blush' }
  | { kind: 'glow'; name: 'glow' }
  | { kind: 'viseme'; name: string; shape: 'i' | 'u' | 'e' | 'o' };

const norm = (n: string) => String(n ?? '').normalize('NFKC').trim().toLowerCase();

/** What a layer is for, from its PSD name; null for an ordinary layer. */
export function controlInfo(layerName: string): ControlInfo | null {
  const n = norm(layerName);
  let m = /^expr_([a-z]+)_(eyes|brows|mouth)$/.exec(n);
  if (m) return { kind: 'expr', name: n, emotion: m[1], part: m[2] as ExprPart };
  if (n === 'blush') return { kind: 'blush', name: 'blush' };
  if (n === 'glow') return { kind: 'glow', name: 'glow' };
  m = /^mouth_([iueo])$/.exec(n);
  if (m) return { kind: 'viseme', name: n, shape: m[1] as 'i' | 'u' | 'e' | 'o' };
  return null;
}

export const isControlLayer = (layerName: string): boolean => controlInfo(layerName) !== null;

// Depth and group per kind: expression parts sit with the eyes, brows and mouth they
// replace (rigger.js SLOTS; brows at the eyes' depth, as their boxes overlap); glow
// covers the whole figure and is drawn additively.
const PLACE: Record<string, Pick<RigPart, 'depth' | 'group'>> = {
  eyes: { depth: 1.12, group: 'head' }, brows: { depth: 1.12, group: 'head' }, mouth: { depth: 1.08, group: 'head' },
  viseme: { depth: 1.08, group: 'head' }, blush: { depth: 1.02, group: 'head' }, glow: { depth: 1.0, group: 'body' },
};

/** Mark the control layers in a rig built by Rigger.buildRig (in place) and return it. */
export function adaptRig(rig: Rig): Rig {
  const ours = new Set<string>();
  for (const part of rig.layers) {
    const info = controlInfo(part.source || part.name);
    if (!info) continue;
    Object.assign(part, PLACE[info.kind === 'expr' ? info.part : info.kind]);
    part.ctl = info;
    part.fade = 'ctl';
    part.unknown = false;
    if (info.kind === 'glow') part.blend = 'add';
    ours.add(part.source || part.name);
  }
  // rigger warns about names it does not know; these ones are expected
  rig.warnings = rig.warnings.filter((w) => ![...ours].some((n) => w.includes(`"${n}"`)));
  return rig;
}

(globalThis as Record<string, unknown>).AvatarLayers = { controlInfo, isControlLayer, adaptRig };
