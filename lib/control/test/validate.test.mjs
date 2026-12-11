// The hand-written message checks (src/validate.ts, built into control.js) must
// agree with the JSON Schemas on every example in stage/schemas/avatar/examples.json.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import { createRequire } from 'node:module';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import Ajv2020 from 'ajv/dist/2020.js';

const here = dirname(fileURLToPath(import.meta.url));
const require = createRequire(import.meta.url);
const schemaDir = join(here, '../../../../../schemas/avatar');
require('../control.js');   // sets globalThis.AvatarControl
const { validate } = globalThis.AvatarControl;

const ajv = new Ajv2020({ strict: true });
for (const f of readdirSync(schemaDir).filter((f) => f.endsWith('.schema.json'))) ajv.addSchema(JSON.parse(readFileSync(join(schemaDir, f), 'utf8')));
const message = ajv.getSchema('https://schemas.invalid/avatar/avatar.message.schema.json');
const examples = JSON.parse(readFileSync(join(schemaDir, 'examples.json'), 'utf8'));

test('good examples pass the schema and the page', () => {
  for (const msgs of Object.values(examples.good)) for (const m of msgs) {
    assert.ok(message(m), `schema rejects ${JSON.stringify(m)}`);
    assert.deepEqual(validate(m), { ok: true, msg: m });
  }
});

test('bad examples fail the schema and the page', () => {
  for (const { message: m, why } of examples.bad) {
    assert.ok(!message(m), `schema accepts (${why})`);
    const r = validate(m);
    assert.equal(r.ok, false, `page accepts (${why}): ${JSON.stringify(m)}`);
    assert.equal(r.reason, m.type === 'avatar.dance' ? 'unknown' : 'invalid', why);
  }
});

test('non-objects are invalid', () => {
  for (const m of [null, 1, 'x', [], {}]) assert.deepEqual(validate(m), { ok: false, reason: 'invalid' });
});
