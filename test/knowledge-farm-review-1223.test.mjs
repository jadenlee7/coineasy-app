import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import test from 'node:test';

import { KNOWLEDGE_REWARD_POLICY } from '../utils/coineasyBrand.mjs';
import { EXPLORE_DESTINATIONS } from '../utils/exploreDestinations.mjs';
import { QUEST_CATALOG } from '../utils/knowledgeQuests.mjs';

function read(rel) {
  return readFileSync(new URL(rel, import.meta.url), 'utf8');
}

test('19 crop/building/node stills stay bundled pending crop-stage review', () => {
  const stills = [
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
  ];
  for (const name of stills) {
    assert.equal(existsSync(new URL(`../assets/knowledge-farm/${name}.png`, import.meta.url)), true, name);
    assert.equal(existsSync(new URL(`../assets/knowledge-farm/webp/${name}.webp`, import.meta.url)), true, `${name}.webp`);
  }
  assert.equal(
    existsSync(new URL('../assets/knowledge-farm/review/crop_4stages_review_sheet.png', import.meta.url)),
    true,
  );
});

test('harvest celebration uses a still crop bounce instead of spinning sprites', () => {
  const celebration = read('../components/knowledgeFarm/HarvestCelebration.js');
  assert.match(celebration, /Animated\.spring/);
  assert.match(celebration, /crop_stage_4_harvest_orange/);
  assert.match(celebration, /ConfettiPiece/);
  assert.doesNotMatch(celebration, /celebration_harvest_webp|celebration_harvest_sprite|SpriteCelebration|autoplay/);
});

test('brand marks and splash use the official flat CoinEasy logo', () => {
  const brand = read('../components/knowledgeFarm/BrandMark.js');
  const login = read('../screens/Login.js');
  const assets = read('../utils/knowledgeFarmAssets.js');
  const app = JSON.parse(read('../app.json'));

  assert.match(assets, /brand\/coineasy-logo\.png/);
  assert.match(assets, /brand\/coineasy-symbol\.png/);
  assert.match(brand, /coineasy_logo/);
  assert.doesNotMatch(brand, /adaptive_icon_foreground/);
  assert.match(login, /brand\/coineasy-logo\.png/);
  assert.equal(app.expo.icon, './assets/app_icon_1024.png');
  assert.equal(app.expo.android.adaptiveIcon.foregroundImage, './assets/adaptive_icon_foreground.png');
  assert.equal(app.expo.android.adaptiveIcon.backgroundColor, '#FFF8F0');
  assert.equal(app.expo.splash.image, './assets/splash_coineasy.png');
  assert.equal(existsSync(new URL('../assets/splash_coineasy.png', import.meta.url)), true);
  assert.equal(existsSync(new URL('../assets/knowledge-farm/brand/coineasy-logo.png', import.meta.url)), true);
});

test('small Knowledge Farm icons use shadow-free vector glyphs', () => {
  const farm = read('../screens/KnowledgeFarmHome.js');
  const hearts = read('../components/knowledgeFarm/HeartRow.js');
  const quests = read('../components/knowledgeFarm/QuestCard.js');
  const explore = read('../screens/ExploreHub.js');
  const path = read('../screens/UniversityPath.js');

  assert.match(hearts, /Ionicons/);
  assert.doesNotMatch(hearts, /heart_full|heart_empty/);
  assert.match(farm, /FarmIcon/);
  assert.doesNotMatch(farm, /streakFlameAsset|league_trophy_gold|Mascot/);
  assert.match(quests, /FarmIcon/);
  assert.doesNotMatch(explore, /FarmImage|EXPLORE_ASSETS/);
  assert.match(path, /checkmark/);
  assert.doesNotMatch(farm, /shadowColor|elevation:/);
  assert.doesNotMatch(explore, /shadowColor|elevation:/);
});

test('farm home keeps one hero scene and one primary plant action', () => {
  const farm = read('../screens/KnowledgeFarmHome.js');
  assert.match(farm, /islandWrap/);
  assert.match(farm, /STAGE_LABEL = \['씨앗', '새싹', '작은 나무', '수확'\]/);
  assert.match(farm, />심기</);
  assert.match(farm, />건물 짓기</);
  assert.doesNotMatch(farm, /심거나 더 짓기/);
  assert.match(farm, /secondaryButton/);
  assert.match(farm, /borderColor: COINEASY_BRAND\.primary/);
});

test('Korean farm metrics stay unified and explore icons match meaning', () => {
  const farm = read('../screens/KnowledgeFarmHome.js');
  const path = read('../screens/UniversityPath.js');
  const quests = read('../screens/KnowledgeQuests.js');
  const uiCopy = [farm, path, quests, read('../components/knowledgeFarm/QuestCard.js')].join('\n');

  assert.equal(KNOWLEDGE_REWARD_POLICY.xpName, 'XP');
  assert.equal(KNOWLEDGE_REWARD_POLICY.seedsName, '씨앗');
  assert.equal(KNOWLEDGE_REWARD_POLICY.streakName, '연속');
  assert.match(farm, /label="연속"/);
  assert.match(farm, /label="XP"/);
  assert.match(farm, /label="씨앗"/);
  assert.doesNotMatch(uiCopy, /Daily Streak|Knowledge XP|\bSeeds\b|스트릭|경험치/);
  for (const quest of QUEST_CATALOG) {
    assert.doesNotMatch(`${quest.title} ${quest.detail}`, /Seeds|Knowledge XP|스트릭/);
  }

  const byId = Object.fromEntries(EXPLORE_DESTINATIONS.map((item) => [item.id, item.icon]));
  assert.equal(byId['narrative-tv'], 'tv-outline');
  assert.equal(byId.passport, 'id-card-outline');
  assert.equal(byId.university, 'school-outline');
  assert.equal(byId.world, 'globe-outline');
});

test('university path highlights only the active lesson card', () => {
  const path = read('../screens/UniversityPath.js');
  assert.match(path, /activeCard/);
  assert.match(path, /학습하기/);
  assert.match(path, /lockedRow/);
  assert.match(path, /checkmark/);
  assert.match(path, /claimableChest/);
  assert.match(path, /gift-outline/);
  assert.match(path, /상자 열기/);
  assert.doesNotMatch(path, /pathNodeAsset/);
  assert.doesNotMatch(path, /\{completed \? '완료' : '잠김'\}/);
});
