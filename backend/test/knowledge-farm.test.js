import assert from 'node:assert/strict';
import test from 'node:test';

import {
  createEmptyFarmState,
  mergeFarmStates,
  normalizeFarmState,
} from '../src/lib/knowledge-farm.js';
import {
  buildInkRelayerIntent,
  publicInkStatus,
} from '../src/lib/ink-gasless.js';
import { farmRouter } from '../src/routes/farm.js';
import { inkRouter } from '../src/routes/ink.js';

test('farm router exposes authenticated read and write endpoints', () => {
  const paths = farmRouter.stack
    .filter((layer) => layer.route)
    .map((layer) => `${Object.keys(layer.route.methods).join(',').toUpperCase()} ${layer.route.path}`);
  assert.deepEqual(paths, ['GET /', 'PUT /']);
});

test('ink router keeps status public and mutations gated by auth', () => {
  const paths = inkRouter.stack
    .filter((layer) => layer.route)
    .map((layer) => `${Object.keys(layer.route.methods).join(',').toUpperCase()} ${layer.route.path}`);
  assert.deepEqual(paths, ['GET /status', 'POST /check-in', 'POST /badges']);
});

test('farm state normalization drops unknown plots and keeps off-chain counters', () => {
  const farm = normalizeFarmState({
    seeds: 4,
    xp: 10,
    completedLessonIds: ['day-1-wallet', 'not-a-lesson'],
    plots: [{ kind: 'crop', cropId: 'wallet-sprout', stage: 9 }],
  });
  assert.equal(farm.seeds, 4);
  assert.equal(farm.xp, 20);
  assert.deepEqual(farm.completedLessonIds, ['day-1-wallet']);
  assert.equal(farm.plots[0].stage, 3);
  assert.equal(farm.plots.length, 6);
});

test('farm merge never decreases XP or completed lessons', () => {
  const local = normalizeFarmState({
    ...createEmptyFarmState(),
    xp: 20,
    completedLessonIds: ['day-1-wallet'],
    updatedAt: '2026-12-19T01:00:00.000Z',
  });
  const remote = createEmptyFarmState();
  const merged = mergeFarmStates(local, remote);
  assert.equal(merged.xp, 20);
  assert.deepEqual(merged.completedLessonIds, ['day-1-wallet']);
});

test('Ink relayer stays disabled by default and never claims a broadcast', () => {
  const disabled = buildInkRelayerIntent({
    kind: 'check-in',
    userId: 'user_1',
    env: {},
  });
  assert.equal(disabled.accepted, false);
  assert.equal(disabled.reason, 'disabled');
  assert.equal(publicInkStatus({
    enabled: false,
    chainId: 763373,
    relayerConfigured: false,
    checkinContract: null,
    forwarderContract: null,
    pattern: 'ERC-2771',
    contractName: 'CoinEasyInkCheckin',
    checkInMethod: 'checkInFor',
  }).knowledgeRewardsOnChain, false);

  const enabled = buildInkRelayerIntent({
    kind: 'check-in',
    userId: 'user_1',
    userAddress: '0xabc',
    dateKey: '2026-12-19',
    env: { INK_GASLESS_ENABLED: 'true' },
  });
  assert.equal(enabled.accepted, true);
  assert.equal(enabled.broadcast, false);
  assert.equal(enabled.intent.method, 'checkInFor');
  assert.equal(enabled.intent.pattern, 'ERC-2771');
});
