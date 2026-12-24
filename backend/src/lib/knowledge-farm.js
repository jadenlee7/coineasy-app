const FARM_PLOT_COUNT = 6;
const STARTER_SEEDS = 1;
const MAX_HEARTS = 5;
const LESSON_XP = Object.freeze({
  'day-1-wallet': 20,
  'day-2-explorer': 20,
  'day-3-scam': 25,
  'day-4-gas': 25,
  'day-5-stablecoin': 25,
  'day-6-quote': 30,
  'day-7-teach': 35,
});
const LESSON_IDS = new Set(Object.keys(LESSON_XP));
const CROP_IDS = new Set([
  'wallet-sprout',
  'scan-herb',
  'shield-bush',
  'gas-bloom',
  'stable-vine',
  'quote-tree',
  'guide-orange',
]);
const BUILDING_IDS = new Set(['library', 'greenhouse', 'observatory', 'market']);
const LEGACY_BUILDING_IDS = Object.freeze({
  'study-hut': 'library',
  'seed-well': 'greenhouse',
  'village-hall': 'observatory',
});
const CHEST_IDS = new Set(['chest-day-3', 'chest-day-7']);

function clampInt(value, min, max, fallback) {
  const parsed = Number(value);
  if (!Number.isFinite(parsed)) return fallback;
  return Math.max(min, Math.min(max, Math.trunc(parsed)));
}

function emptyPlot(index) {
  return {
    id: `plot-${index + 1}`,
    kind: 'empty',
    cropId: null,
    buildingId: null,
    stage: 0,
    plantedAt: null,
  };
}

export function createEmptyFarmState(now = new Date()) {
  return {
    version: 1,
    seeds: STARTER_SEEDS,
    xp: 0,
    streak: 0,
    hearts: MAX_HEARTS,
    heartsDate: now.toISOString().slice(0, 10),
    lastLessonDate: null,
    completedLessonIds: [],
    claimedChestIds: [],
    plots: Array.from({ length: FARM_PLOT_COUNT }, (_, index) => emptyPlot(index)),
    updatedAt: now.toISOString(),
  };
}

function normalizePlot(value, index) {
  const fallback = emptyPlot(index);
  if (!value || typeof value !== 'object') return fallback;
  if (value.kind === 'crop' && CROP_IDS.has(value.cropId)) {
    return {
      id: fallback.id,
      kind: 'crop',
      cropId: value.cropId,
      buildingId: null,
      stage: clampInt(value.stage, 0, 3, 0),
      plantedAt: typeof value.plantedAt === 'string' ? value.plantedAt : null,
    };
  }
  const buildingId = LEGACY_BUILDING_IDS[value.buildingId] || value.buildingId;
  if (value.kind === 'building' && BUILDING_IDS.has(buildingId)) {
    return {
      id: fallback.id,
      kind: 'building',
      cropId: null,
      buildingId,
      stage: 3,
      plantedAt: typeof value.plantedAt === 'string' ? value.plantedAt : null,
    };
  }
  return fallback;
}

export function normalizeFarmState(value, now = new Date()) {
  const empty = createEmptyFarmState(now);
  if (!value || typeof value !== 'object' || Array.isArray(value)) return empty;
  const completedLessonIds = Array.isArray(value.completedLessonIds)
    ? [...new Set(value.completedLessonIds.filter((id) => LESSON_IDS.has(id)))]
    : [];
  const derivedXp = completedLessonIds.reduce((total, id) => total + LESSON_XP[id], 0);
  return {
    version: 1,
    seeds: clampInt(value.seeds, 0, 9_999, STARTER_SEEDS),
    xp: Math.max(clampInt(value.xp, 0, 99_999, 0), derivedXp),
    streak: clampInt(value.streak, 0, 3_650, 0),
    hearts: clampInt(value.hearts, 0, MAX_HEARTS, MAX_HEARTS),
    heartsDate: typeof value.heartsDate === 'string' ? value.heartsDate : empty.heartsDate,
    lastLessonDate: typeof value.lastLessonDate === 'string' ? value.lastLessonDate : null,
    completedLessonIds,
    claimedChestIds: Array.isArray(value.claimedChestIds)
      ? [...new Set(value.claimedChestIds.filter((id) => CHEST_IDS.has(id)))]
      : [],
    plots: Array.from({ length: FARM_PLOT_COUNT }, (_, index) => (
      normalizePlot(Array.isArray(value.plots) ? value.plots[index] : null, index)
    )),
    updatedAt: typeof value.updatedAt === 'string' ? value.updatedAt : now.toISOString(),
  };
}

export function mergeFarmStates(localValue, remoteValue, now = new Date()) {
  const local = normalizeFarmState(localValue, now);
  const remote = normalizeFarmState(remoteValue, now);
  const newer = Date.parse(local.updatedAt) >= Date.parse(remote.updatedAt) ? local : remote;
  return normalizeFarmState({
    ...newer,
    xp: Math.max(local.xp, remote.xp),
    streak: Math.max(local.streak, remote.streak),
    hearts: Math.min(local.hearts, remote.hearts),
    completedLessonIds: [...new Set([...local.completedLessonIds, ...remote.completedLessonIds])],
    claimedChestIds: [...new Set([...local.claimedChestIds, ...remote.claimedChestIds])],
    lastLessonDate: [local.lastLessonDate, remote.lastLessonDate].filter(Boolean).sort().at(-1) || null,
  }, now);
}

export const KNOWLEDGE_REWARD_POLICY = Object.freeze({
  offChain: true,
  purchasable: false,
  transferable: false,
  redeemable: false,
});
