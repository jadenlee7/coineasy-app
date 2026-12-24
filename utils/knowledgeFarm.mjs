import { DAILY_RUN_CURRICULUM } from '../data/dailyRunCurriculum.mjs';
import { dailyRunDateKey } from './dailyRunProgress.mjs';
import { createEmptyQuestState, normalizeQuestState, recordQuestEvent } from './knowledgeQuests.mjs';

export const KNOWLEDGE_FARM_VERSION = 1;
export const FARM_PLOT_COUNT = 6;
export const STARTER_SEEDS = 1;
export const MAX_HEARTS = 5;
export const PLANT_SEED_COST = 1;
export const BUILD_SEED_COST = 3;
export const BUILD_XP_COST = 40;
export const GROWTH_STAGE_MS = 45_000;
export const LESSON_SEED_REWARD = 2;
export const CHEST_SEED_REWARD = 3;

export const CROP_CATALOG = Object.freeze([
  Object.freeze({ id: 'wallet-sprout', name: '지갑 새싹', lessonId: 'day-1-wallet' }),
  Object.freeze({ id: 'scan-herb', name: '탐색 허브', lessonId: 'day-2-explorer' }),
  Object.freeze({ id: 'shield-bush', name: '보안 덤불', lessonId: 'day-3-scam' }),
  Object.freeze({ id: 'gas-bloom', name: '가스 꽃', lessonId: 'day-4-gas' }),
  Object.freeze({ id: 'stable-vine', name: '안정 덩굴', lessonId: 'day-5-stablecoin' }),
  Object.freeze({ id: 'quote-tree', name: '견적 나무', lessonId: 'day-6-quote' }),
  Object.freeze({ id: 'guide-orange', name: '가이드 오렌지', lessonId: 'day-7-teach' }),
]);

export const BUILDING_CATALOG = Object.freeze([
  Object.freeze({ id: 'library', name: '도서관', asset: 'building_library', xpRequired: 40 }),
  Object.freeze({ id: 'greenhouse', name: '온실', asset: 'building_greenhouse', xpRequired: 80 }),
  Object.freeze({ id: 'observatory', name: '천문대', asset: 'building_observatory', xpRequired: 120 }),
  Object.freeze({ id: 'market', name: '시장', asset: 'building_market', xpRequired: 160 }),
]);

const LEGACY_BUILDING_IDS = Object.freeze({
  'study-hut': 'library',
  'seed-well': 'greenhouse',
  'village-hall': 'observatory',
});

const CROP_IDS = new Set(CROP_CATALOG.map((crop) => crop.id));
const BUILDING_IDS = new Set(BUILDING_CATALOG.map((building) => building.id));
const LESSON_IDS = new Set(DAILY_RUN_CURRICULUM.map((lesson) => lesson.id));

function clampInt(value, min, max, fallback) {
  const parsed = Number(value);
  if (!Number.isFinite(parsed)) return fallback;
  return Math.max(min, Math.min(max, Math.trunc(parsed)));
}

function emptyPlot(index) {
  return Object.freeze({
    id: `plot-${index + 1}`,
    kind: 'empty',
    cropId: null,
    buildingId: null,
    stage: 0,
    plantedAt: null,
  });
}

export function createEmptyFarmState(now = new Date()) {
  const dateKey = dailyRunDateKey(now);
  return Object.freeze({
    version: KNOWLEDGE_FARM_VERSION,
    seeds: STARTER_SEEDS,
    xp: 0,
    streak: 0,
    hearts: MAX_HEARTS,
    heartsDate: dateKey,
    lastLessonDate: null,
    completedLessonIds: Object.freeze([]),
    claimedChestIds: Object.freeze([]),
    plots: Object.freeze(Array.from({ length: FARM_PLOT_COUNT }, (_, index) => emptyPlot(index))),
    quests: createEmptyQuestState(now),
    updatedAt: now.toISOString(),
  });
}

function normalizePlot(value, index) {
  const fallback = emptyPlot(index);
  if (!value || typeof value !== 'object') return fallback;
  const kind = value.kind === 'crop' || value.kind === 'building' ? value.kind : 'empty';
  if (kind === 'crop' && CROP_IDS.has(value.cropId)) {
    return Object.freeze({
      id: fallback.id,
      kind: 'crop',
      cropId: value.cropId,
      buildingId: null,
      stage: clampInt(value.stage, 0, 3, 0),
      plantedAt: typeof value.plantedAt === 'string' ? value.plantedAt : null,
    });
  }
  const buildingId = LEGACY_BUILDING_IDS[value.buildingId] || value.buildingId;
  if (kind === 'building' && BUILDING_IDS.has(buildingId)) {
    return Object.freeze({
      id: fallback.id,
      kind: 'building',
      cropId: null,
      buildingId,
      stage: 3,
      plantedAt: typeof value.plantedAt === 'string' ? value.plantedAt : null,
    });
  }
  return fallback;
}

function uniqueKnownIds(value, allowed) {
  if (!Array.isArray(value)) return [];
  return [...new Set(value.filter((id) => typeof id === 'string' && allowed.has(id)))];
}

export function normalizeFarmState(value, now = new Date()) {
  const empty = createEmptyFarmState(now);
  if (!value || typeof value !== 'object' || Array.isArray(value)) return empty;

  const dateKey = dailyRunDateKey(now);
  const heartsDate = typeof value.heartsDate === 'string' ? value.heartsDate : dateKey;
  const hearts = heartsDate === dateKey
    ? clampInt(value.hearts, 0, MAX_HEARTS, MAX_HEARTS)
    : MAX_HEARTS;
  const completedLessonIds = uniqueKnownIds(value.completedLessonIds, LESSON_IDS);
  const derivedXp = DAILY_RUN_CURRICULUM.reduce((total, lesson) => (
    completedLessonIds.includes(lesson.id) ? total + lesson.xp : total
  ), 0);
  const plots = Array.from({ length: FARM_PLOT_COUNT }, (_, index) => (
    normalizePlot(Array.isArray(value.plots) ? value.plots[index] : null, index)
  ));

  return Object.freeze({
    version: KNOWLEDGE_FARM_VERSION,
    seeds: clampInt(value.seeds, 0, 9_999, STARTER_SEEDS),
    xp: Math.max(clampInt(value.xp, 0, 99_999, 0), derivedXp),
    streak: clampInt(value.streak, 0, 3_650, 0),
    hearts,
    heartsDate: dateKey,
    lastLessonDate: typeof value.lastLessonDate === 'string' ? value.lastLessonDate : null,
    completedLessonIds: Object.freeze(completedLessonIds),
    claimedChestIds: Object.freeze(uniqueKnownIds(value.claimedChestIds, new Set(['chest-day-3', 'chest-day-7']))),
    plots: Object.freeze(plots),
    quests: normalizeQuestState(value.quests, now),
    updatedAt: typeof value.updatedAt === 'string' ? value.updatedAt : now.toISOString(),
  });
}

export function applyFarmGrowth(value, now = new Date()) {
  const state = normalizeFarmState(value, now);
  const nowMs = now.getTime();
  const plots = state.plots.map((plot) => {
    if (plot.kind !== 'crop' || !plot.plantedAt || plot.stage >= 3) return plot;
    const plantedMs = Date.parse(plot.plantedAt);
    if (!Number.isFinite(plantedMs) || nowMs < plantedMs) return plot;
    const grown = Math.min(3, Math.floor((nowMs - plantedMs) / GROWTH_STAGE_MS));
    if (grown <= plot.stage) return plot;
    return Object.freeze({ ...plot, stage: grown });
  });
  return Object.freeze({ ...state, plots: Object.freeze(plots) });
}

export function nextCropForFarm(state) {
  const used = new Set(
    state.plots.filter((plot) => plot.kind === 'crop').map((plot) => plot.cropId),
  );
  return CROP_CATALOG.find((crop) => !used.has(crop.id)) || CROP_CATALOG[0];
}

export function nextBuildingForFarm(state) {
  const used = new Set(
    state.plots.filter((plot) => plot.kind === 'building').map((plot) => plot.buildingId),
  );
  return BUILDING_CATALOG.find((building) => (
    !used.has(building.id) && state.xp >= building.xpRequired
  )) || BUILDING_CATALOG.find((building) => !used.has(building.id)) || null;
}

export function plantOnPlot(value, plotId, now = new Date()) {
  const state = applyFarmGrowth(value, now);
  const plot = state.plots.find((item) => item.id === plotId);
  if (!plot) return Object.freeze({ ok: false, reason: 'unknown_plot', state });
  if (plot.kind !== 'empty') return Object.freeze({ ok: false, reason: 'plot_occupied', state });
  if (state.seeds < PLANT_SEED_COST) {
    return Object.freeze({ ok: false, reason: 'need_seeds', state });
  }
  const crop = nextCropForFarm(state);
  const plots = state.plots.map((item) => (
    item.id === plotId
      ? Object.freeze({
        id: item.id,
        kind: 'crop',
        cropId: crop.id,
        buildingId: null,
        stage: 0,
        plantedAt: now.toISOString(),
      })
      : item
  ));
  return Object.freeze({
    ok: true,
    reason: 'planted',
    crop,
    state: recordQuestEvent(Object.freeze({
      ...state,
      seeds: state.seeds - PLANT_SEED_COST,
      plots: Object.freeze(plots),
      updatedAt: now.toISOString(),
    }), 'plant', now),
  });
}

export function buildOnPlot(value, plotId, now = new Date()) {
  const state = applyFarmGrowth(value, now);
  const plot = state.plots.find((item) => item.id === plotId);
  if (!plot) return Object.freeze({ ok: false, reason: 'unknown_plot', state });
  if (plot.kind !== 'empty') return Object.freeze({ ok: false, reason: 'plot_occupied', state });
  const building = nextBuildingForFarm(state);
  if (!building) return Object.freeze({ ok: false, reason: 'no_building', state });
  if (state.xp < building.xpRequired) {
    return Object.freeze({ ok: false, reason: 'need_xp', state, building });
  }
  if (state.seeds < BUILD_SEED_COST) {
    return Object.freeze({ ok: false, reason: 'need_seeds', state, building });
  }
  const plots = state.plots.map((item) => (
    item.id === plotId
      ? Object.freeze({
        id: item.id,
        kind: 'building',
        cropId: null,
        buildingId: building.id,
        stage: 3,
        plantedAt: now.toISOString(),
      })
      : item
  ));
  return Object.freeze({
    ok: true,
    reason: 'built',
    building,
    state: Object.freeze({
      ...state,
      seeds: state.seeds - BUILD_SEED_COST,
      plots: Object.freeze(plots),
      updatedAt: now.toISOString(),
    }),
  });
}

export function harvestPlot(value, plotId, now = new Date()) {
  const state = applyFarmGrowth(value, now);
  const plot = state.plots.find((item) => item.id === plotId);
  if (!plot || plot.kind !== 'crop' || plot.stage < 3) {
    return Object.freeze({ ok: false, reason: 'not_ready', state });
  }
  const plots = state.plots.map((item) => (
    item.id === plotId ? emptyPlot(Number(item.id.replace('plot-', '')) - 1) : item
  ));
  return Object.freeze({
    ok: true,
    reason: 'harvested',
    state: Object.freeze({
      ...state,
      seeds: state.seeds + 1,
      plots: Object.freeze(plots),
      updatedAt: now.toISOString(),
    }),
  });
}

function nextStreak(lastLessonDate, dateKey, currentStreak) {
  if (!lastLessonDate) return 1;
  if (lastLessonDate === dateKey) return Math.max(1, currentStreak);
  const previous = Date.parse(`${lastLessonDate}T12:00:00Z`);
  const next = Date.parse(`${dateKey}T12:00:00Z`);
  if (!Number.isFinite(previous) || !Number.isFinite(next)) return 1;
  return Math.round((next - previous) / 86_400_000) === 1 ? currentStreak + 1 : 1;
}

export function completeFarmLesson(value, lessonId, now = new Date()) {
  const state = applyFarmGrowth(value, now);
  const lesson = DAILY_RUN_CURRICULUM.find((item) => item.id === lessonId);
  if (!lesson) return Object.freeze({ ok: false, reason: 'unknown_lesson', state });
  if (state.hearts <= 0) return Object.freeze({ ok: false, reason: 'no_hearts', state });
  if (state.completedLessonIds.includes(lessonId)) {
    return Object.freeze({ ok: false, reason: 'already_completed', state });
  }

  const dateKey = dailyRunDateKey(now);
  const plots = state.plots.map((plot) => {
    if (plot.kind !== 'crop' || plot.stage >= 3) return plot;
    return Object.freeze({ ...plot, stage: Math.min(3, plot.stage + 1) });
  });

  return Object.freeze({
    ok: true,
    reason: 'completed',
    lesson,
    awardedXp: lesson.xp,
    awardedSeeds: LESSON_SEED_REWARD,
    state: recordQuestEvent(recordQuestEvent(Object.freeze({
      ...state,
      seeds: state.seeds + LESSON_SEED_REWARD,
      xp: state.xp + lesson.xp,
      streak: nextStreak(state.lastLessonDate, dateKey, state.streak),
      lastLessonDate: dateKey,
      completedLessonIds: Object.freeze([...state.completedLessonIds, lessonId]),
      plots: Object.freeze(plots),
      updatedAt: now.toISOString(),
    }), 'lesson', now), 'streak', now),
  });
}

export function loseFarmHeart(value, now = new Date()) {
  const state = normalizeFarmState(value, now);
  return Object.freeze({
    ...state,
    hearts: Math.max(0, state.hearts - 1),
    updatedAt: now.toISOString(),
  });
}

export function claimFarmChest(value, chestId, now = new Date()) {
  const state = applyFarmGrowth(value, now);
  const required = chestId === 'chest-day-3' ? 3 : chestId === 'chest-day-7' ? 7 : 0;
  if (!required) return Object.freeze({ ok: false, reason: 'unknown_chest', state });
  if (state.completedLessonIds.length < required) {
    return Object.freeze({ ok: false, reason: 'chest_locked', state });
  }
  if (state.claimedChestIds.includes(chestId)) {
    return Object.freeze({ ok: false, reason: 'already_claimed', state });
  }
  return Object.freeze({
    ok: true,
    reason: 'claimed',
    awardedSeeds: CHEST_SEED_REWARD,
    state: Object.freeze({
      ...state,
      seeds: state.seeds + CHEST_SEED_REWARD,
      claimedChestIds: Object.freeze([...state.claimedChestIds, chestId]),
      updatedAt: now.toISOString(),
    }),
  });
}

export function mergeFarmStates(localValue, remoteValue, now = new Date()) {
  const local = applyFarmGrowth(localValue, now);
  const remote = applyFarmGrowth(remoteValue, now);
  const completedLessonIds = [...new Set([
    ...local.completedLessonIds,
    ...remote.completedLessonIds,
  ])];
  const claimedChestIds = [...new Set([
    ...local.claimedChestIds,
    ...remote.claimedChestIds,
  ])];
  const newer = Date.parse(local.updatedAt) >= Date.parse(remote.updatedAt) ? local : remote;
  return normalizeFarmState({
    ...newer,
    xp: Math.max(local.xp, remote.xp),
    streak: Math.max(local.streak, remote.streak),
    hearts: Math.min(local.hearts, remote.hearts),
    completedLessonIds,
    claimedChestIds,
    lastLessonDate: [local.lastLessonDate, remote.lastLessonDate].filter(Boolean).sort().at(-1) || null,
    quests: {
      dateKey: newer.quests?.dateKey,
      weekKey: newer.quests?.weekKey,
      progress: {
        ...(remote.quests?.progress || {}),
        ...(local.quests?.progress || {}),
      },
      claimedIds: [...new Set([
        ...(local.quests?.claimedIds || []),
        ...(remote.quests?.claimedIds || []),
      ])],
    },
  }, now);
}

export function farmNeedsLearning(state, action = 'plant') {
  if (action === 'build') {
    const building = nextBuildingForFarm(state);
    return !building || state.seeds < BUILD_SEED_COST || state.xp < (building?.xpRequired || BUILD_XP_COST);
  }
  return state.seeds < PLANT_SEED_COST;
}
