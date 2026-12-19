import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import test from 'node:test';

const STILLS = [
  'node_locked',
  'node_active',
  'node_done',
  'node_chest',
  'heart_full',
  'heart_empty',
  'streak_flame_7d',
  'streak_flame_30d',
  'league_trophy_gold',
  'crop_stage_1_seed',
  'crop_stage_2_sprout',
  'crop_stage_3_bloom',
  'crop_stage_4_harvest_orange',
  'building_library',
  'building_greenhouse',
  'building_observatory',
  'building_market',
  'app_icon_1024',
  'adaptive_icon_foreground',
];

test('all 19 matte-clay stills and celebration assets are bundled', () => {
  for (const name of STILLS) {
    assert.equal(existsSync(new URL(`../assets/knowledge-farm/${name}.png`, import.meta.url)), true, name);
  }
  for (const name of STILLS.filter((item) => item !== 'app_icon_1024')) {
    assert.equal(
      existsSync(new URL(`../assets/knowledge-farm/webp/${name}.webp`, import.meta.url)),
      true,
      `${name}.webp`,
    );
  }
  assert.equal(existsSync(new URL('../assets/knowledge-farm/celebration_harvest.webp', import.meta.url)), true);
  assert.equal(existsSync(new URL('../assets/knowledge-farm/celebration_harvest.mp4', import.meta.url)), true);
  assert.equal(existsSync(new URL('../assets/knowledge-farm/celebration_harvest_sprite_8x6.png', import.meta.url)), true);
  assert.equal(existsSync(new URL('../assets/app_icon_1024.png', import.meta.url)), true);
  assert.equal(existsSync(new URL('../assets/adaptive_icon_foreground.png', import.meta.url)), true);
});

test('farm screens wire 3D assets instead of placeholder emoji nodes', () => {
  const farm = readFileSync(new URL('../screens/KnowledgeFarmHome.js', import.meta.url), 'utf8');
  const path = readFileSync(new URL('../screens/UniversityPath.js', import.meta.url), 'utf8');
  const quiz = readFileSync(new URL('../screens/UniversityQuiz.js', import.meta.url), 'utf8');
  const explore = readFileSync(new URL('../screens/ExploreHub.js', import.meta.url), 'utf8');
  const quests = readFileSync(new URL('../screens/KnowledgeQuests.js', import.meta.url), 'utf8');
  const assets = readFileSync(new URL('../utils/knowledgeFarmAssets.js', import.meta.url), 'utf8');
  const app = JSON.parse(readFileSync(new URL('../app.json', import.meta.url), 'utf8'));

  assert.match(assets, /crop_stage_1_seed/);
  assert.match(assets, /building_library/);
  assert.match(assets, /celebration_harvest\.webp/);
  assert.match(farm, /cropStageAsset/);
  assert.match(farm, /HarvestCelebration/);
  assert.match(farm, /HeartRow/);
  assert.match(path, /pathNodeAsset/);
  assert.match(quiz, /HarvestCelebration/);
  assert.match(explore, /EXPLORE_ASSETS/);
  assert.match(quests, /QuestCard/);
  assert.match(quests, /HarvestCelebration/);
  assert.doesNotMatch(farm, /plotEmoji|hudEmoji|🔥|⭐|🌰|🍊/);
  assert.doesNotMatch(path, /nodeEmoji|🔒|🔥|❤️/);
  assert.doesNotMatch(explore, /destination\.emoji/);
  assert.equal(app.expo.icon, './assets/app_icon_1024.png');
  assert.equal(app.expo.android.adaptiveIcon.foregroundImage, './assets/adaptive_icon_foreground.png');
  assert.equal(app.expo.android.adaptiveIcon.backgroundColor, '#FFF8F0');
});
