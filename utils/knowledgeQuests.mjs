import { dailyRunDateKey } from './dailyRunProgress.mjs';

export const QUEST_CATALOG = Object.freeze([
  Object.freeze({
    id: 'daily-checkin',
    cadence: 'daily',
    title: '오늘 농장 들르기',
    detail: '앱을 열고 출석하면 Seeds 1개를 받아요.',
    target: 1,
    rewardSeeds: 1,
    rewardXp: 0,
    celebration: false,
  }),
  Object.freeze({
    id: 'daily-lesson',
    cadence: 'daily',
    title: '짧은 레슨 1개 끝내기',
    detail: '퀴즈 하나를 마치면 Knowledge XP 30을 받아요.',
    target: 1,
    rewardSeeds: 0,
    rewardXp: 30,
    celebration: false,
  }),
  Object.freeze({
    id: 'daily-plant',
    cadence: 'daily',
    title: '작물 심거나 물 주기',
    detail: '빈 밭에 심으면 Seeds 1개를 받아요.',
    target: 1,
    rewardSeeds: 1,
    rewardXp: 0,
    celebration: false,
  }),
  Object.freeze({
    id: 'weekly-streak',
    cadence: 'weekly',
    title: '3일 연속 출석',
    detail: '사흘 연속 배우면 수확 상자를 열어요.',
    target: 3,
    rewardSeeds: 3,
    rewardXp: 20,
    celebration: true,
  }),
  Object.freeze({
    id: 'weekly-lessons',
    cadence: 'weekly',
    title: '이번 주 레슨 3개',
    detail: '이번 주에 레슨 세 개를 마치면 XP 40을 받아요.',
    target: 3,
    rewardSeeds: 1,
    rewardXp: 40,
    celebration: false,
  }),
]);

const QUEST_IDS = new Set(QUEST_CATALOG.map((quest) => quest.id));

export function weekKey(value = new Date()) {
  const date = value instanceof Date ? value : new Date(value);
  const utc = new Date(Date.UTC(date.getFullYear(), date.getMonth(), date.getDate()));
  const day = utc.getUTCDay() || 7;
  utc.setUTCDate(utc.getUTCDate() - day + 1);
  return utc.toISOString().slice(0, 10);
}

export function createEmptyQuestState(now = new Date()) {
  return Object.freeze({
    dateKey: dailyRunDateKey(now),
    weekKey: weekKey(now),
    progress: Object.freeze({}),
    claimedIds: Object.freeze([]),
  });
}

export function normalizeQuestState(value, now = new Date()) {
  const dateKey = dailyRunDateKey(now);
  const currentWeek = weekKey(now);
  const source = value && typeof value === 'object' ? value : {};
  const sameDay = source.dateKey === dateKey;
  const sameWeek = source.weekKey === currentWeek;
  const progress = {};
  const claimedIds = [];

  for (const quest of QUEST_CATALOG) {
    const keep = quest.cadence === 'daily' ? sameDay : sameWeek;
    if (!keep) continue;
    const amount = Number(source.progress?.[quest.id]);
    if (Number.isFinite(amount) && amount > 0) {
      progress[quest.id] = Math.min(quest.target, Math.trunc(amount));
    }
    if (Array.isArray(source.claimedIds) && source.claimedIds.includes(quest.id)) {
      claimedIds.push(quest.id);
    }
  }

  return Object.freeze({
    dateKey,
    weekKey: currentWeek,
    progress: Object.freeze(progress),
    claimedIds: Object.freeze(claimedIds.filter((id) => QUEST_IDS.has(id))),
  });
}

export function questProgressValue(quest, farm, questState) {
  if (quest.id === 'weekly-streak') {
    return Math.min(quest.target, Math.max(farm?.streak || 0, questState.progress[quest.id] || 0));
  }
  return Math.min(quest.target, questState.progress[quest.id] || 0);
}

export function listQuests(farm, now = new Date()) {
  const questState = normalizeQuestState(farm?.quests, now);
  return QUEST_CATALOG.map((quest) => {
    const progress = questProgressValue(quest, farm, questState);
    const claimed = questState.claimedIds.includes(quest.id);
    const ready = !claimed && progress >= quest.target;
    return Object.freeze({
      ...quest,
      progress,
      claimed,
      ready,
      ratio: quest.target ? progress / quest.target : 0,
    });
  });
}

function withQuestState(farm, questState, now) {
  return Object.freeze({
    ...farm,
    quests: questState,
    updatedAt: now.toISOString(),
  });
}

export function recordQuestEvent(farm, event, now = new Date()) {
  const questState = normalizeQuestState(farm?.quests, now);
  const progress = { ...questState.progress };
  if (event === 'checkin') progress['daily-checkin'] = 1;
  if (event === 'lesson') {
    progress['daily-lesson'] = Math.min(1, (progress['daily-lesson'] || 0) + 1);
    progress['weekly-lessons'] = Math.min(3, (progress['weekly-lessons'] || 0) + 1);
  }
  if (event === 'plant') progress['daily-plant'] = 1;
  if (event === 'streak') progress['weekly-streak'] = Math.min(3, farm?.streak || 0);
  return withQuestState(farm, normalizeQuestState({
    ...questState,
    progress,
  }, now), now);
}

export function claimQuest(farm, questId, now = new Date()) {
  const quests = listQuests(farm, now);
  const quest = quests.find((item) => item.id === questId);
  if (!quest) return Object.freeze({ ok: false, reason: 'unknown_quest', state: farm });
  if (quest.claimed) return Object.freeze({ ok: false, reason: 'already_claimed', state: farm });
  if (!quest.ready) return Object.freeze({ ok: false, reason: 'not_ready', state: farm });

  const questState = normalizeQuestState(farm.quests, now);
  const next = withQuestState({
    ...farm,
    seeds: (farm.seeds || 0) + quest.rewardSeeds,
    xp: (farm.xp || 0) + quest.rewardXp,
  }, normalizeQuestState({
    ...questState,
    claimedIds: [...questState.claimedIds, questId],
  }, now), now);

  return Object.freeze({
    ok: true,
    reason: 'claimed',
    quest,
    celebration: quest.celebration,
    awardedSeeds: quest.rewardSeeds,
    awardedXp: quest.rewardXp,
    state: next,
  });
}

export function createQuestPreviewFarmState(now = new Date()) {
  const dateKey = dailyRunDateKey(now);
  return Object.freeze({
    version: 1,
    seeds: 4,
    xp: 50,
    streak: 2,
    hearts: 4,
    heartsDate: dateKey,
    lastLessonDate: dateKey,
    completedLessonIds: Object.freeze(['day-1-wallet', 'day-2-explorer']),
    claimedChestIds: Object.freeze([]),
    plots: Object.freeze([
      Object.freeze({ id: 'plot-1', kind: 'crop', cropId: 'wallet-sprout', buildingId: null, stage: 3, plantedAt: now.toISOString() }),
      Object.freeze({ id: 'plot-2', kind: 'crop', cropId: 'scan-herb', buildingId: null, stage: 2, plantedAt: now.toISOString() }),
      Object.freeze({ id: 'plot-3', kind: 'building', cropId: null, buildingId: 'library', stage: 3, plantedAt: now.toISOString() }),
      Object.freeze({ id: 'plot-4', kind: 'crop', cropId: 'shield-bush', buildingId: null, stage: 1, plantedAt: now.toISOString() }),
      Object.freeze({ id: 'plot-5', kind: 'empty', cropId: null, buildingId: null, stage: 0, plantedAt: null }),
      Object.freeze({ id: 'plot-6', kind: 'building', cropId: null, buildingId: 'greenhouse', stage: 3, plantedAt: now.toISOString() }),
    ]),
    quests: Object.freeze({
      dateKey,
      weekKey: weekKey(now),
      progress: Object.freeze({
        'daily-checkin': 1,
        'daily-lesson': 0,
        'daily-plant': 1,
        'weekly-streak': 2,
        'weekly-lessons': 2,
      }),
      claimedIds: Object.freeze([]),
    }),
    updatedAt: now.toISOString(),
  });
}
