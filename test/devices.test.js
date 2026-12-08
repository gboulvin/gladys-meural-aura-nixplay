import { test } from 'node:test';
import assert from 'node:assert/strict';
import { DEVICE_POLL_FREQUENCIES } from '@gladysassistant/integration-sdk';
import { createFakeGladys } from '@gladysassistant/integration-sdk/testing';
import { DISPLAY_CHANGED_TRIGGER, FrameManager, testConnection } from '../src/devices/index.js';
import { config, createFakeCloud } from './helpers.js';

test('discovery publishes one valid device per frame, keyed on the cloud id', async () => {
  const gladys = createFakeGladys();
  const { manager } = createFakeCloud([
    { id: '1', name: 'Salon', awake: true },
    { id: '2', name: 'Bureau', awake: false },
  ]);
  const devices = await manager.buildDiscoveredDevices(gladys);
  assert.equal(devices.length, 2);
  assert.equal(devices[0].external_id, gladys.externalIds('frame', '1').device);
  // The fake refuses what the host API would refuse.
  await gladys.publishDiscoveredDevices(devices);
  assert.equal(gladys.fake.discoveredDevices.length, 2);
});

test('every feature carries the columns Gladys needs', async () => {
  const gladys = createFakeGladys();
  const { manager } = createFakeCloud();
  for (const device of await manager.buildDiscoveredDevices(gladys)) {
    assert.equal(device.poll_frequency, DEVICE_POLL_FREQUENCIES.EVERY_MINUTES);
    for (const f of device.features) {
      assert.ok(f.name);
      assert.ok(Number.isFinite(f.min) && Number.isFinite(f.max) && f.min <= f.max);
      assert.equal(typeof f.read_only, 'boolean');
      assert.equal(typeof f.has_feedback, 'boolean');
    }
  }
});

test('without credentials nothing is discovered and nothing is read', async () => {
  const manager = new FrameManager();
  manager.configure({ email: '', password: '' });
  assert.deepEqual(await manager.buildDiscoveredDevices(createFakeGladys()), []);
});

test('refresh publishes states and fires the trigger only on a change', async () => {
  const gladys = createFakeGladys();
  const { cloud, manager } = createFakeCloud();
  await manager.buildDiscoveredDevices(gladys); // first observation, silent
  await manager.refresh(gladys);
  assert.equal(gladys.fake.sceneEvents.length, 0, 'no change, no event');

  cloud.frames[0].awake = false;
  await manager.refresh(gladys);
  assert.equal(gladys.fake.sceneEvents.length, 1);
  const [event] = gladys.fake.sceneEvents;
  assert.equal(event.key, DISPLAY_CHANGED_TRIGGER);
  assert.deepEqual(event.data, {
    device: gladys.externalIds('frame', '1').device,
    state: 'sleeping',
    name: 'Salon',
  });
  assert.equal(gladys.fake.lastState(gladys.externalIds('frame', '1').feature('display')), 0);
});

test('a command updates the state without firing the trigger on the next read', async () => {
  const gladys = createFakeGladys();
  const { cloud, manager } = createFakeCloud();
  await manager.buildDiscoveredDevices(gladys);
  cloud.frames[0].awake = false; // the cloud reflects our command
  await manager.setAwake(gladys, gladys.externalIds('frame', '1').device, false);
  assert.deepEqual(cloud.commands, [{ id: '1', awake: false }]);
  await manager.refresh(gladys);
  assert.equal(gladys.fake.sceneEvents.length, 0);
});

test('a command on an unknown frame fails', async () => {
  const { manager } = createFakeCloud();
  await assert.rejects(manager.setAwake(createFakeGladys(), 'ext:nope', true), /Unknown frame/);
});

test('the poller reads at the interval of the config', async (t) => {
  t.mock.timers.enable({ apis: ['Date'] });
  const gladys = createFakeGladys();
  const { manager } = createFakeCloud();
  assert.equal(await manager.poll(gladys, config), true);
  t.mock.timers.tick(DEVICE_POLL_FREQUENCIES.EVERY_MINUTES);
  assert.equal(await manager.poll(gladys, config), false);
  t.mock.timers.tick(4 * DEVICE_POLL_FREQUENCIES.EVERY_MINUTES);
  assert.equal(await manager.poll(gladys, config), true);
});

test('a failed read is reported and retried at the next poll', async (t) => {
  t.mock.timers.enable({ apis: ['Date'] });
  const gladys = createFakeGladys();
  const { cloud, manager } = createFakeCloud();
  cloud.fail = true;
  await assert.rejects(manager.poll(gladys, config), /cloud down/);
  assert.equal(manager.connected, false);
  cloud.fail = false;
  assert.equal(await manager.poll(gladys, config), true);
  assert.equal(manager.connected, true);
});

test('testConnection answers in four languages', async () => {
  const ok = await testConnection(config, () => ({ listFrames: async () => [{}, {}] }));
  assert.match(ok.en, /2 frame/);
  const ko = await testConnection(config, () => ({
    listFrames: async () => {
      throw new Error('bad');
    },
  }));
  assert.match(ko.en, /failed/);
  const empty = await testConnection({ email: '', password: '' });
  for (const lang of ['en', 'fr', 'de', 'es']) assert.ok(empty[lang]);
});
