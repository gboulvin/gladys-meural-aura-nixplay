import { test } from 'node:test';
import assert from 'node:assert/strict';
import { normalizeConfig, hasCredentials, DEFAULT_CONFIG } from '../src/config.js';

test('normalizeConfig returns the defaults when called with no argument', () => {
  assert.deepEqual(normalizeConfig(), DEFAULT_CONFIG);
});

test('normalizeConfig trims the e-mail and coerces the interval', () => {
  const config = normalizeConfig({
    email: ' me@example.com ',
    password: 'pw',
    poll_frequency: '600',
  });
  assert.equal(config.email, 'me@example.com');
  assert.equal(config.poll_frequency, 600);
});

test('normalizeConfig falls back on an invalid interval', () => {
  assert.equal(normalizeConfig({ poll_frequency: 'abc' }).poll_frequency, 300);
});

test('hasCredentials needs both the e-mail and the password', () => {
  assert.equal(hasCredentials(normalizeConfig()), false);
  assert.equal(hasCredentials(normalizeConfig({ email: 'a@b.c' })), false);
  assert.equal(hasCredentials(normalizeConfig({ email: 'a@b.c', password: 'x' })), true);
});
