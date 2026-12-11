// Runtime checks for incoming control messages, matching stage/schemas/avatar
// (test/validate.test.mjs runs the schema examples through both).
import type { AvatarEmotionMessage, AvatarMessage, AvatarMessageType, AvatarVisemeMessage } from './messages.gen';

export type EmotionName = AvatarEmotionMessage['name'];
export type VisemeShape = AvatarVisemeMessage['shape'];

export const EMOTIONS = ['neutral', 'deadpan', 'amused', 'teasing', 'annoyed', 'soft', 'excited',
  'flustered', 'thinking', 'sad', 'surprised', 'entity'] as const satisfies readonly EmotionName[];
export const VISEMES = ['a', 'i', 'u', 'e', 'o', 'closed'] as const satisfies readonly VisemeShape[];
// Compile-time check that the lists above cover the generated types.
export const listsComplete: [Exclude<EmotionName, (typeof EMOTIONS)[number]>, Exclude<VisemeShape, (typeof VISEMES)[number]>] extends [never, never] ? true : never = true;

const KNOWN: readonly AvatarMessageType[] = ['avatar.emotion', 'avatar.mouth', 'avatar.viseme', 'avatar.look', 'avatar.blink', 'avatar.param', 'avatar.ping'];

export type Checked =
  | { ok: true; msg: AvatarMessage }
  | { ok: false; reason: 'unknown' | 'invalid' };

const inRange = (v: unknown, lo: number, hi: number): v is number => typeof v === 'number' && Number.isFinite(v) && v >= lo && v <= hi;
const oneOf = <T extends string>(v: unknown, list: readonly T[]): v is T => typeof v === 'string' && (list as readonly string[]).includes(v);
/** Only these keys (the schemas set additionalProperties: false), and all of `required`. */
function keys(o: Record<string, unknown>, required: string[], optional: string[] = []): boolean {
  const all = ['v', 'type', ...required, ...optional];
  return Object.keys(o).every((k) => all.includes(k)) && required.every((k) => k in o);
}

export function validate(x: unknown): Checked {
  if (!x || typeof x !== 'object' || Array.isArray(x)) return { ok: false, reason: 'invalid' };
  const o = x as Record<string, unknown>;
  if (typeof o.type !== 'string') return { ok: false, reason: 'invalid' };
  if (!oneOf(o.type, KNOWN)) return { ok: false, reason: 'unknown' };
  if (o.v !== 1) return { ok: false, reason: 'invalid' };
  let good = false;
  switch (o.type) {
    case 'avatar.emotion':
      good = keys(o, ['name'], ['intensity', 'ms']) && oneOf(o.name, EMOTIONS) &&
        (o.intensity === undefined || inRange(o.intensity, 0, 1)) &&
        (o.ms === undefined || (Number.isInteger(o.ms) && inRange(o.ms, 0, 10000)));
      break;
    case 'avatar.mouth': good = keys(o, ['level']) && inRange(o.level, 0, 1); break;
    case 'avatar.viseme': good = keys(o, ['shape']) && oneOf(o.shape, VISEMES); break;
    case 'avatar.look': good = keys(o, ['x', 'y']) && inRange(o.x, -1, 1) && inRange(o.y, -1, 1); break;
    case 'avatar.param': good = keys(o, ['id', 'value']) && o.id === 'glow' && inRange(o.value, 0, 1); break;
    case 'avatar.blink': case 'avatar.ping': good = keys(o, []); break;
  }
  return good ? { ok: true, msg: o as unknown as AvatarMessage } : { ok: false, reason: 'invalid' };
}
