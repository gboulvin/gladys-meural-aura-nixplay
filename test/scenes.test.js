import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { createFakeGladys } from '@gladysassistant/integration-sdk/testing';
import { DISPLAY_CHANGED_TRIGGER } from '../src/devices/index.js';
import { SCENE_ACTIONS } from '../src/scenes.js';
import { createFakeCloud } from './helpers.js';

const manifest = JSON.parse(
  await readFile(new URL('../gladys-assistant-integration.json', import.meta.url), 'utf8'),
);
const keysOf = (list) => (list ?? []).map((entry) => entry.key);
const declared = (key) => manifest.scene_actions.find((a) => a.key === key);

test('set_display sends the command and returns declared outputs', async () => {
  const gladys = createFakeGladys();
  const { cloud, manager } = createFakeCloud();
  await manager.buildDiscoveredDevices(gladys);
  const outputs = await SCENE_ACTIONS.set_display(gladys, {
    fields: { device: gladys.externalIds('frame', '1').device, state: 'sleeping' },
    frames: manager,
  });
  assert.deepEqual(cloud.commands, [{ id: '1', awake: false }]);
  assert.deepEqual(outputs, { state: 'sleeping' });
  for (const key of Object.keys(outputs)) {
    assert.ok(keysOf(declared('set_display').outputs).includes(key));
  }
  assert.equal(gladys.fake.sceneEvents.length, 0, 'an action never fires an event');
});

test('set_display fails on an unknown frame', async () => {
  const { manager } = createFakeCloud();
  await assert.rejects(
    SCENE_ACTIONS.set_display(createFakeGladys(), {
      fields: { device: 'ext:nope', state: 'awake' },
      frames: manager,
    }),
    /Unknown frame/,
  );
});

test('refresh_frames counts the frames', async () => {
  const gladys = createFakeGladys();
  const { manager } = createFakeCloud([
    { id: '1', name: 'A', awake: true },
    { id: '2', name: 'B', awake: false },
  ]);
  const outputs = await SCENE_ACTIONS.refresh_frames(gladys, { frames: manager });
  assert.deepEqual(outputs, { frames: 2, awake: 1 });
  for (const key of Object.keys(outputs)) {
    assert.ok(keysOf(declared('refresh_frames').outputs).includes(key));
  }
});

test('frame_display_changed data only carries declared keys', async () => {
  const gladys = createFakeGladys();
  const { cloud, manager } = createFakeCloud();
  await manager.buildDiscoveredDevices(gladys);
  cloud.frames[0].awake = false;
  await manager.refresh(gladys);
  const trigger = manifest.scene_triggers.find((t) => t.key === DISPLAY_CHANGED_TRIGGER);
  const allowed = [...keysOf(trigger.fields), ...keysOf(trigger.variables)];
  const [{ data }] = gladys.fake.sceneEvents;
  for (const [key, value] of Object.entries(data)) {
    assert.ok(allowed.includes(key), `data.${key} would be dropped`);
    assert.equal(typeof value, 'string');
  }
  const states = trigger.fields.find((f) => f.key === 'state').options.map((o) => o.value);
  assert.ok(states.includes(data.state));
});
