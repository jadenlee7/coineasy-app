import assert from 'node:assert/strict';
import test from 'node:test';

import { createEmptyFarmState, plantOnPlot } from '../utils/knowledgeFarm.mjs';
import {
  claimQuest,
  createQuestPreviewFarmState,
  listQuests,
  recordQuestEvent,
} from '../utils/knowledgeQuests.mjs';

const QUEST_NOW = new Date('2026-12-19T09:00:00Z');

test('preview farm shows ready-to-claim and in-progress quests', () => {
  const quests = listQuests(createQuestPreviewFarmState(QUEST_NOW), QUEST_NOW);
  assert.equal(quests.find((quest) => quest.id === 'daily-checkin').ready, true);
  assert.equal(quests.find((quest) => quest.id === 'daily-plant').ready, true);
  assert.equal(quests.find((quest) => quest.id === 'daily-lesson').ready, false);
  assert.equal(quests.find((quest) => quest.id === 'weekly-streak').progress, 2);
});

test('claiming a ready quest awards seeds and flips to claimed', () => {
  const preview = createQuestPreviewFarmState(QUEST_NOW);
  const claimed = claimQuest(preview, 'daily-checkin', QUEST_NOW);
  assert.equal(claimed.ok, true);
  assert.equal(claimed.state.seeds, preview.seeds + 1);
  assert.equal(listQuests(claimed.state, QUEST_NOW).find((quest) => quest.id === 'daily-checkin').claimed, true);
});

test('planting a crop advances the daily plant quest', () => {
  const start = recordQuestEvent(createEmptyFarmState(QUEST_NOW), 'checkin', QUEST_NOW);
  const planted = plantOnPlot(start, 'plot-1', QUEST_NOW);
  assert.equal(planted.ok, true);
  assert.equal(listQuests(planted.state, QUEST_NOW).find((quest) => quest.id === 'daily-plant').ready, true);
});

test('weekly streak chest claim is marked for celebration', () => {
  const preview = {
    ...createQuestPreviewFarmState(QUEST_NOW),
    streak: 3,
  };
  const claimed = claimQuest(preview, 'weekly-streak', QUEST_NOW);
  assert.equal(claimed.ok, true);
  assert.equal(claimed.celebration, true);
});
