import { test } from 'node:test';
import assert from 'node:assert/strict';
import { validateWidgetContent } from '@gladysassistant/integration-sdk';
import { createFakeGladys } from '@gladysassistant/integration-sdk/testing';
import { FRAMES_STATUS_WIDGET, WIDGETS, refreshWidgets } from '../src/widgets.js';
import { normalizeConfig } from '../src/config.js';
import { config, createFakeCloud } from './helpers.js';

const widget = WIDGETS[FRAMES_STATUS_WIDGET];

async function setup() {
  const gladys = createFakeGladys();
  const { cloud, manager } = createFakeCloud([
    { id: '1', name: 'Salon', awake: true },
    { id: '2', name: 'Bureau', awake: false },
  ]);
  await manager.buildDiscoveredDevices(gladys);
  return { gladys, cloud, manager };
}

test('the content is rendered exactly as sent', async () => {
  const { gladys, manager } = await setup();
  const content = await widget.get(gladys, { config, frames: manager });
  assert.deepEqual(validateWidgetContent(content), []);
});

test('the live tiles reference published features', async () => {
  const { gladys, manager } = await setup();
  const published = new Set(
    (await manager.buildDiscoveredDevices(gladys)).flatMap((d) =>
      d.features.map((f) => f.external_id),
    ),
  );
  const tiles = (await widget.get(gladys, { config, frames: manager })).components.filter(
    (c) => c.device_feature,
  );
  assert.equal(tiles.length, 2);
  for (const tile of tiles) assert.ok(published.has(tile.device_feature));
});

test('without account the widget explains what to do, validly', async () => {
  const gladys = createFakeGladys();
  const { manager } = createFakeCloud([]);
  const content = await widget.get(gladys, { config: normalizeConfig(), frames: manager });
  assert.deepEqual(validateWidgetContent(content), []);
});

test('the refresh button reads the cloud and answers a short toast', async () => {
  const { gladys, manager } = await setup();
  const content = await widget.get(gladys, { config, frames: manager });
  const { action } = content.components.find((c) => c.type === 'button');
  const message = await widget.action(gladys, { actionKey: action.key, frames: manager });
  assert.match(message.en, /2 frame/);
  assert.ok(message.en.length <= 200);
});

test('an unknown widget action fails', async () => {
  const { gladys, manager } = await setup();
  await assert.rejects(
    widget.action(gladys, { actionKey: 'nope', frames: manager }),
    /Unknown widget action/,
  );
});

test('refreshWidgets nudges every widget', () => {
  const gladys = createFakeGladys();
  refreshWidgets(gladys);
  assert.deepEqual(gladys.fake.widgetRefreshes, Object.keys(WIDGETS));
});
