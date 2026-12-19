import assert from 'node:assert/strict';
import test from 'node:test';

import { createEmptyFarmState, plantOnPlot } from '../utils/knowledgeFarm.mjs';
import {
  claimQuest,
  createQuestPreviewFarmState,
  listQuests,
  recordQuestEvent,
} from '../utils/knowledgeQuests.mjs';

test('preview farm shows ready-to-claim and in-progress quests', () => {
  const quests = listQuests(createQuestPreviewFarmState(new Date('2026-12-19T09:00:00Z')));
  assert.equal(quests.find((quest) => quest.id === 'daily-checkin').ready, true);
  assert.equal(quests.find((quest) => quest.id === 'daily-plant').ready, true);
  assert.equal(quests.find((quest) => quest.id === 'daily-lesson').ready, false);
  assert.equal(quests.find((quest) => quest.id === 'weekly-streak').progress, 2);
});

test('claiming a ready quest awards seeds and flips to claimed', () => {
  const preview = createQuestPreviewFarmState(new Date('2026-12-19T09:00:00Z'));
  const claimed = claimQuest(preview, 'daily-checkin', new Date('2026-12-19T09:00:00Z'));
  assert.equal(claimed.ok, true);
  assert.equal(claimed.state.seeds, preview.seeds + 1);
  assert.equal(listQuests(claimed.state).find((quest) => quest.id === 'daily-checkin').claimed, true);
});

test('planting a crop advances the daily plant quest', () => {
  const start = recordQuestEvent(createEmptyFarmState(new Date('2026-12-19T09:00:00Z')), 'checkin');
  const planted = plantOnPlot(start, 'plot-1', new Date('2026-12-19T09:00:00Z'));
  assert.equal(planted.ok, true);
  assert.equal(listQuests(planted.state).find((quest) => quest.id === 'daily-plant').ready, true);
});

test('weekly streak chest claim is marked for celebration', () => {
  const preview = {
    ...createQuestPreviewFarmState(new Date('2026-12-19T09:00:00Z')),
    streak: 3,
  };
  const claimed = claimQuest(preview, 'weekly-streak', new Date('2026-12-19T09:00:00Z'));
  assert.equal(claimed.ok, true);
  assert.equal(claimed.celebration, true);
});
