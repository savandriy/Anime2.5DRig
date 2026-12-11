// Types for the parts of upstream Anime2.5DRig (lib/rigger.js, lib/app.js) the
// control code touches. Upstream stays plain JavaScript; these describe its shapes.
import type { ControlInfo } from './layers';

/** One part of a rig, as Rigger.buildRig() returns it (rigger.js makePart). */
export interface RigPart {
  name: string;
  /** The PSD layer's own name; `name` is normalised (e.g. "blush" becomes "facedetail"). */
  source: string;
  x: number; y: number; w: number; h: number; z: number;
  depth: number;
  group: 'head' | 'body';
  phys: string | null;
  opacity: number;
  /** How the rig fades the part in and out; 'ctl' parts are faded by AvatarControl. */
  fade: string | null;
  side: 'L' | 'R' | null;
  unknown?: boolean;
  /** Ours: 'add' draws the part with additive blending (renderer.js). */
  blend?: 'add';
  /** Ours: set by adaptRig() on the layers the control API drives. */
  ctl?: ControlInfo;
}

export interface Rig {
  canvas: { w: number; h: number };
  layers: RigPart[];
  anchors: unknown;
  warnings: string[];
}

/** A drawable layer in app.js: a rig part plus editor state. */
export interface Layer extends RigPart {
  id: string;
  /** Base slot name (Rigger.baseName of `name` without the _l/_r side). */
  bn: string;
  visible: boolean;
}

/** The animation parameters of one frame (app.js P / tgt / e): angleX, eyeOpenL, mouthOpen... */
export type Frame = Record<string, number>;

/** What animate() should do this frame, returned by AvatarControl.target(). */
export interface TargetFlags {
  /** Control is driving the mouth: no random lip flap. */
  noTalk: boolean;
  /** Control is driving the gaze: no random head and eye motion. */
  noRand: boolean;
  /** The current emotion has its own (closed) eyes: no auto blink. */
  noBlink: boolean;
  /** Start a blink now. */
  blinkNow: boolean;
}
