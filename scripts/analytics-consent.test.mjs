import { test, afterEach } from 'node:test';
import assert from 'node:assert/strict';
import { trackAnalytics } from '../app/lib/analytics.ts';

afterEach(() => { delete globalThis.window; });

test('interaction events require granted consent and never fail when storage is unavailable', () => {
  const calls = [];
  let consent = null;
  globalThis.window = { localStorage: { getItem: () => consent }, gtag: (...args) => calls.push(args) };
  trackAnalytics('guide_vehicle_selected');
  consent = 'denied';
  trackAnalytics('guide_vehicle_selected');
  assert.equal(calls.length, 0);
  consent = 'granted';
  trackAnalytics('guide_vehicle_selected', { vehicle_selected: true });
  assert.deepEqual(calls, [['event', 'guide_vehicle_selected', { vehicle_selected: true }]]);
  globalThis.window.localStorage.getItem = () => { throw new Error('storage blocked'); };
  assert.doesNotThrow(() => trackAnalytics('guide_vehicle_selected'));
  assert.equal(calls.length, 1);
});
