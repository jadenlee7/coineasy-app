import assert from 'node:assert/strict';
import test from 'node:test';

import {
  applyFarmGrowth,
  buildOnPlot,
  completeFarmLesson,
  createEmptyFarmState,
  farmNeedsLearning,
  harvestPlot,
  mergeFarmStates,
  plantOnPlot,
} from '../utils/knowledgeFarm.mjs';
import { buildUniversityPath, nextUniversityLesson } from '../utils/universityPath.mjs';
import { isAllowedExploreUrl, EXPLORE_DESTINATIONS } from '../utils/exploreDestinations.mjs';
import {
  buildInkCheckInRequest,
  describeInkGaslessStatus,
  isInkGaslessEnabled,
} from '../utils/inkGasless.mjs';
import { COINEASY_BRAND, KNOWLEDGE_REWARD_POLICY } from '../utils/coineasyBrand.mjs';

test('farm starts locally with one seed and empty plots', () => {
  const farm = createEmptyFarmState(new Date('2026-12-19T00:00:00Z'));
  assert.equal(farm.seeds, 1);
  assert.equal(farm.plots.length, 6);
  assert.equal(farm.plots.every((plot) => plot.kind === 'empty'), true);
});

test('planting spends a seed and missing seeds request a lesson', () => {
  const start = createEmptyFarmState(new Date('2026-12-19T00:00:00Z'));
  const planted = plantOnPlot(start, 'plot-1', new Date('2026-12-19T00:00:00Z'));
  assert.equal(planted.ok, true);
  assert.equal(planted.state.seeds, 0);
  assert.equal(planted.state.plots[0].kind, 'crop');
  assert.equal(farmNeedsLearning(planted.state, 'plant'), true);
  const blocked = plantOnPlot(planted.state, 'plot-2', new Date('2026-12-19T00:00:00Z'));
  assert.equal(blocked.ok, false);
  assert.equal(blocked.reason, 'need_seeds');
});

test('completing a lesson awards off-chain XP and seeds and grows crops', () => {
  const planted = plantOnPlot(
    createEmptyFarmState(new Date('2026-12-19T00:00:00Z')),
    'plot-1',
    new Date('2026-12-19T00:00:00Z'),
  );
  const completed = completeFarmLesson(
    planted.state,
    'day-1-wallet',
    new Date('2026-12-19T00:00:10Z'),
  );
  assert.equal(completed.ok, true);
  assert.equal(completed.state.xp, 20);
  assert.equal(completed.state.seeds, 2);
  assert.equal(completed.state.plots[0].stage, 1);
  assert.equal(completed.state.streak, 1);
});

test('time growth and harvest restore a seed', () => {
  const planted = plantOnPlot(
    createEmptyFarmState(new Date('2026-12-19T00:00:00Z')),
    'plot-1',
    new Date('2026-12-19T00:00:00Z'),
  );
  const grown = applyFarmGrowth(planted.state, new Date('2026-12-19T00:03:00Z'));
  assert.equal(grown.plots[0].stage, 3);
  const harvested = harvestPlot(grown, 'plot-1', new Date('2026-12-19T00:03:00Z'));
  assert.equal(harvested.ok, true);
  assert.equal(harvested.state.seeds, 1);
  assert.equal(harvested.state.plots[0].kind, 'empty');
});

test('university path exposes locked, active, completed, and chest nodes', () => {
  const path = buildUniversityPath(['day-1-wallet'], []);
  assert.equal(path[0].status, 'completed');
  assert.equal(path[1].status, 'active');
  assert.equal(path.some((node) => node.type === 'chest' && node.id === 'chest-day-3'), true);
  assert.equal(nextUniversityLesson(['day-1-wallet']).id, 'day-2-explorer');
});

test('day-3 chest stays active after the lesson unlocks the next day', () => {
  const path = buildUniversityPath(
    ['day-1-wallet', 'day-2-explorer', 'day-3-scam'],
    [],
  );
  const chest = path.find((node) => node.id === 'chest-day-3');
  const nextLesson = path.find((node) => node.id === 'day-4-gas');
  assert.equal(chest.status, 'active');
  assert.equal(nextLesson.status, 'active');
});

test('explore destinations stay on CoinEasy HTTPS hosts', () => {
  assert.equal(EXPLORE_DESTINATIONS.length, 7);
  assert.equal(isAllowedExploreUrl('https://learn.coineasy.xyz/university/'), true);
  assert.equal(isAllowedExploreUrl('https://insights.coineasy.xyz/'), true);
  assert.equal(isAllowedExploreUrl('https://example.com/'), false);
});

test('Ink gasless stays off by default and check-in is store-safe', () => {
  assert.equal(isInkGaslessEnabled({}), false);
  const status = describeInkGaslessStatus({ enabled: false });
  assert.equal(status.defaultOff, true);
  assert.equal(status.knowledgeRewardsOnChain, false);
  const request = buildInkCheckInRequest({ userAddress: '0xabc', dateKey: '2026-12-19' });
  assert.equal(request.method, 'checkInFor');
  assert.equal(request.pattern, 'ERC-2771');
  assert.equal(request.awardsOnChainValue, false);
});

test('brand tokens use CoinEasy orange and keep rewards non-redeemable', () => {
  assert.equal(COINEASY_BRAND.primary, '#FF6A00');
  assert.equal(COINEASY_BRAND.accent, '#FF8A1F');
  assert.equal(KNOWLEDGE_REWARD_POLICY.purchasable, false);
  assert.equal(KNOWLEDGE_REWARD_POLICY.transferable, false);
  assert.equal(KNOWLEDGE_REWARD_POLICY.redeemable, false);
});

test('farm merge keeps the richer offline and remote progress', () => {
  const local = completeFarmLesson(
    createEmptyFarmState(new Date('2026-12-19T00:00:00Z')),
    'day-1-wallet',
    new Date('2026-12-19T01:00:00Z'),
  ).state;
  const remote = createEmptyFarmState(new Date('2026-12-19T00:00:00Z'));
  const merged = mergeFarmStates(local, remote, new Date('2026-12-19T02:00:00Z'));
  assert.equal(merged.completedLessonIds.includes('day-1-wallet'), true);
  assert.equal(merged.xp >= 20, true);
});

test('building requires XP and seeds from learning', () => {
  const farm = createEmptyFarmState(new Date('2026-12-19T00:00:00Z'));
  const blocked = buildOnPlot(farm, 'plot-1', new Date('2026-12-19T00:00:00Z'));
  assert.equal(blocked.ok, false);
});
