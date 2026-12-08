import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createMeuralClient, normalizeFrame } from '../src/meural.js';

const json = (body, status = 200) => ({ ok: status < 400, status, json: async () => body });

test('normalizeFrame maps the cloud payload', () => {
  assert.deepEqual(normalizeFrame({ id: 7, alias: 'Salon', status: 'sleeping' }), {
    id: '7',
    name: 'Salon',
    awake: false,
  });
  assert.equal(normalizeFrame({ id: 8, name: 'X', status: 'awake' }).awake, true);
  assert.equal(normalizeFrame({ id: 9 }).name, 'Meural 9');
});

test('listFrames logs in once, then reuses the token', async () => {
  const calls = [];
  const fetchImpl = async (url, init) => {
    calls.push({ url, init });
    return url.endsWith('/authenticate') ? json({ token: 't0k' }) : json({ data: [{ id: 1 }] });
  };
  const client = createMeuralClient({ email: 'a@b.c', password: 'pw', fetchImpl });
  await client.listFrames();
  await client.listFrames();
  assert.equal(calls.filter((c) => c.url.endsWith('/authenticate')).length, 1);
  assert.equal(calls.at(-1).init.headers.Authorization, 'Token t0k');
});

test('an expired token triggers one new login', async () => {
  let listCalls = 0;
  const fetchImpl = async (url) => {
    if (url.endsWith('/authenticate')) return json({ token: 'fresh' });
    listCalls += 1;
    return listCalls === 1 ? json({}, 401) : json({ data: [] });
  };
  const client = createMeuralClient({ email: 'a', password: 'b', fetchImpl });
  assert.deepEqual(await client.listFrames(), []);
  assert.equal(listCalls, 2);
});

test('a refused login throws', async () => {
  const client = createMeuralClient({
    email: 'a',
    password: 'b',
    fetchImpl: async () => json({}, 401),
  });
  await assert.rejects(client.listFrames(), /Meural HTTP 401/);
});

test('setAwake posts to the frame', async () => {
  const urls = [];
  const fetchImpl = async (url, init) => {
    urls.push(`${init.method} ${url}`);
    return url.endsWith('/authenticate') ? json({ token: 't' }) : json({});
  };
  const client = createMeuralClient({ email: 'a', password: 'b', fetchImpl });
  await client.setAwake('42', false);
  assert.match(urls.at(-1), /^POST .*\/devices\/42\/suspend$/);
});
