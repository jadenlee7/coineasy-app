export const KNOWLEDGE_FARM_ASSETS = Object.freeze({
  node_locked: require('../assets/knowledge-farm/node_locked.png'),
  node_active: require('../assets/knowledge-farm/node_active.png'),
  node_done: require('../assets/knowledge-farm/node_done.png'),
  node_chest: require('../assets/knowledge-farm/node_chest.png'),
  heart_full: require('../assets/knowledge-farm/heart_full.png'),
  heart_empty: require('../assets/knowledge-farm/heart_empty.png'),
  streak_flame_7d: require('../assets/knowledge-farm/streak_flame_7d.png'),
  streak_flame_30d: require('../assets/knowledge-farm/streak_flame_30d.png'),
  league_trophy_gold: require('../assets/knowledge-farm/league_trophy_gold.png'),
  crop_stage_1_seed: require('../assets/knowledge-farm/crop_stage_1_seed.png'),
  crop_stage_2_sprout: require('../assets/knowledge-farm/crop_stage_2_sprout.png'),
  crop_stage_3_bloom: require('../assets/knowledge-farm/crop_stage_3_bloom.png'),
  crop_stage_4_harvest_orange: require('../assets/knowledge-farm/crop_stage_4_harvest_orange.png'),
  building_library: require('../assets/knowledge-farm/building_library.png'),
  building_greenhouse: require('../assets/knowledge-farm/building_greenhouse.png'),
  building_observatory: require('../assets/knowledge-farm/building_observatory.png'),
  building_market: require('../assets/knowledge-farm/building_market.png'),
  app_icon_1024: require('../assets/knowledge-farm/app_icon_1024.png'),
  adaptive_icon_foreground: require('../assets/knowledge-farm/adaptive_icon_foreground.png'),
  coineasy_logo: require('../assets/knowledge-farm/brand/coineasy-logo.png'),
  coineasy_symbol: require('../assets/knowledge-farm/brand/coineasy-symbol.png'),
  celebration_harvest_webp: require('../assets/knowledge-farm/celebration_harvest.webp'),
  celebration_harvest_sprite: require('../assets/knowledge-farm/celebration_harvest_sprite_8x6.png'),
  celebration_harvest_mp4: require('../assets/knowledge-farm/celebration_harvest.mp4'),
});

export const CROP_STAGE_ASSETS = Object.freeze([
  KNOWLEDGE_FARM_ASSETS.crop_stage_1_seed,
  KNOWLEDGE_FARM_ASSETS.crop_stage_2_sprout,
  KNOWLEDGE_FARM_ASSETS.crop_stage_3_bloom,
  KNOWLEDGE_FARM_ASSETS.crop_stage_4_harvest_orange,
]);

export const BUILDING_ASSETS = Object.freeze({
  library: KNOWLEDGE_FARM_ASSETS.building_library,
  greenhouse: KNOWLEDGE_FARM_ASSETS.building_greenhouse,
  observatory: KNOWLEDGE_FARM_ASSETS.building_observatory,
  market: KNOWLEDGE_FARM_ASSETS.building_market,
});

export const EXPLORE_ASSETS = Object.freeze({
  university: KNOWLEDGE_FARM_ASSETS.building_library,
  village: KNOWLEDGE_FARM_ASSETS.building_greenhouse,
  insights: KNOWLEDGE_FARM_ASSETS.building_observatory,
  'narrative-tv': KNOWLEDGE_FARM_ASSETS.building_market,
  easytree: KNOWLEDGE_FARM_ASSETS.crop_stage_4_harvest_orange,
  passport: KNOWLEDGE_FARM_ASSETS.league_trophy_gold,
  world: KNOWLEDGE_FARM_ASSETS.node_active,
});

export function cropStageAsset(stage) {
  const index = Math.max(0, Math.min(3, Number(stage) || 0));
  return CROP_STAGE_ASSETS[index];
}

export function buildingAsset(buildingId) {
  return BUILDING_ASSETS[buildingId] || KNOWLEDGE_FARM_ASSETS.building_library;
}

export function pathNodeAsset(node) {
  if (node?.type === 'chest') return KNOWLEDGE_FARM_ASSETS.node_chest;
  if (node?.status === 'completed') return KNOWLEDGE_FARM_ASSETS.node_done;
  if (node?.status === 'active') return KNOWLEDGE_FARM_ASSETS.node_active;
  return KNOWLEDGE_FARM_ASSETS.node_locked;
}

export function streakFlameAsset(streak) {
  return Number(streak) >= 30
    ? KNOWLEDGE_FARM_ASSETS.streak_flame_30d
    : KNOWLEDGE_FARM_ASSETS.streak_flame_7d;
}
