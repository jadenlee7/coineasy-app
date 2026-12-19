import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  Animated,
  Modal,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { LinearGradient } from 'expo-linear-gradient';
import * as Haptics from 'expo-haptics';
import Svg, { Circle, Ellipse, Path, Rect } from 'react-native-svg';

import BrandMark from '../components/knowledgeFarm/BrandMark';
import FarmImage from '../components/knowledgeFarm/FarmImage';
import HarvestCelebration from '../components/knowledgeFarm/HarvestCelebration';
import HeartRow from '../components/knowledgeFarm/HeartRow';
import QuestCard from '../components/knowledgeFarm/QuestCard';
import useKnowledgeFarm from '../hooks/useKnowledgeFarm';
import { COINEASY_BRAND, KNOWLEDGE_REWARD_POLICY } from '../utils/coineasyBrand.mjs';
import { listQuests } from '../utils/knowledgeQuests.mjs';
import {
  BUILDING_CATALOG,
  CROP_CATALOG,
  farmNeedsLearning,
  nextBuildingForFarm,
} from '../utils/knowledgeFarm.mjs';
import {
  KNOWLEDGE_FARM_ASSETS,
  buildingAsset,
  cropStageAsset,
  streakFlameAsset,
} from '../utils/knowledgeFarmAssets';
import { nextUniversityLesson } from '../utils/universityPath.mjs';
import { describeInkGaslessStatus } from '../utils/inkGasless.mjs';

const STAGE_LABEL = ['씨앗', '새싹', '꽃', '수확'];

function cropMeta(cropId) {
  return CROP_CATALOG.find((crop) => crop.id === cropId) || CROP_CATALOG[0];
}

function buildingMeta(buildingId) {
  return BUILDING_CATALOG.find((building) => building.id === buildingId) || BUILDING_CATALOG[0];
}

function HudPill({ label, value, source }) {
  return (
    <View style={styles.hudPill}>
      <FarmImage size={28} source={source} />
      <View>
        <Text style={styles.hudLabel}>{label}</Text>
        <Text style={styles.hudValue}>{value}</Text>
      </View>
    </View>
  );
}

function FarmIsland() {
  return (
    <Svg height="100%" viewBox="0 0 360 280" width="100%">
      <Ellipse cx="180" cy="168" fill="#7BC67A" rx="158" ry="78" />
      <Ellipse cx="180" cy="156" fill="#8ED48A" rx="146" ry="68" />
      <Path d="M40 168 C90 210, 270 210, 320 168 C300 230, 70 236, 40 168 Z" fill="#5EAE62" />
      <Circle cx="62" cy="92" fill="#FFE0B8" r="18" />
      <Circle cx="300" cy="78" fill="#FFD3A1" r="12" />
      <Rect fill="#C9844A" height="18" rx="4" width="28" x="166" y="198" />
    </Svg>
  );
}

function Mascot({ bounce }) {
  return (
    <Animated.View style={[styles.mascot, { transform: [{ translateY: bounce }] }]}>
      <FarmImage size={64} source={KNOWLEDGE_FARM_ASSETS.crop_stage_4_harvest_orange} />
      <Text style={styles.mascotName}>코인이</Text>
    </Animated.View>
  );
}

export default function KnowledgeFarmHome({ navigation }) {
  const { farm, syncState, plant, build, harvest, checkIn, claimQuest } = useKnowledgeFarm();
  const [prompt, setPrompt] = useState(null);
  const [celebration, setCelebration] = useState(false);
  const quests = useMemo(() => listQuests(farm).slice(0, 3), [farm]);
  const bounce = useRef(new Animated.Value(0)).current;
  const nextLesson = useMemo(
    () => nextUniversityLesson(farm.completedLessonIds),
    [farm.completedLessonIds],
  );
  const ink = describeInkGaslessStatus();

  useEffect(() => {
    checkIn();
  }, []);

  useEffect(() => {
    const loop = Animated.loop(
      Animated.sequence([
        Animated.timing(bounce, { toValue: -8, duration: 900, useNativeDriver: true }),
        Animated.timing(bounce, { toValue: 0, duration: 900, useNativeDriver: true }),
      ]),
    );
    loop.start();
    return () => loop.stop();
  }, [bounce]);

  function openLearn(reason) {
    setPrompt(null);
    navigation.navigate('UniversityQuiz', {
      lessonId: nextLesson?.id,
      returnToFarm: true,
      reason,
    });
  }

  async function onPlotPress(plot) {
    Haptics.selectionAsync();
    if (plot.kind === 'crop' && plot.stage >= 3) {
      const result = await harvest(plot.id);
      if (result?.ok) setCelebration(true);
      return;
    }
    if (plot.kind !== 'empty') return;
    if (farmNeedsLearning(farm, 'plant')) {
      setPrompt({
        title: '씨앗이 더 필요해요',
        body: 'Web3 University 퀴즈를 풀면 Knowledge XP와 Seeds를 받고 농장으로 돌아옵니다.',
        action: 'plant',
      });
      return;
    }
    await plant(plot.id);
  }

  async function onPlantMore() {
    Haptics.selectionAsync();
    const empty = farm.plots.find((plot) => plot.kind === 'empty');
    if (!empty) {
      setPrompt({
        title: '빈 밭이 없어요',
        body: '다 자란 작물을 수확하면 다시 심을 수 있어요.',
        action: 'info',
      });
      return;
    }
    await onPlotPress(empty);
  }

  async function onBuildMore() {
    Haptics.selectionAsync();
    const empty = farm.plots.find((plot) => plot.kind === 'empty');
    const building = nextBuildingForFarm(farm);
    if (!empty) {
      setPrompt({
        title: '빈 밭이 없어요',
        body: '건물을 올리려면 빈 칸이 필요해요.',
        action: 'info',
      });
      return;
    }
    if (farmNeedsLearning(farm, 'build')) {
      setPrompt({
        title: '건물에는 XP와 Seeds가 필요해요',
        body: `${building?.name || '건물'}을 지으려면 학습을 이어가 주세요.`,
        action: 'build',
      });
      return;
    }
    await build(empty.id);
  }

  return (
    <SafeAreaView edges={['top']} style={styles.screen}>
      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        <BrandMark />
        <Text style={styles.title}>{COINEASY_BRAND.farmName}</Text>
        <Text style={styles.subtitle}>오늘 할 일을 끝내고, 바로 심어 보세요.</Text>

        <View style={styles.hudRow}>
          <HudPill label="Daily Streak" source={streakFlameAsset(farm.streak)} value={`${farm.streak}일`} />
          <HudPill label="Knowledge XP" source={KNOWLEDGE_FARM_ASSETS.league_trophy_gold} value={String(farm.xp)} />
          <HudPill label="Seeds" source={KNOWLEDGE_FARM_ASSETS.crop_stage_1_seed} value={String(farm.seeds)} />
        </View>
        <View style={styles.heartHud}>
          <HeartRow hearts={farm.hearts} />
        </View>

        <View style={styles.islandWrap}>
          <LinearGradient colors={['#FFE7CC', '#FFF8F0']} style={styles.sky} />
          <FarmIsland />
          <Mascot bounce={bounce} />
          <View style={styles.plotGrid}>
            {farm.plots.map((plot) => {
              const crop = plot.kind === 'crop' ? cropMeta(plot.cropId) : null;
              const building = plot.kind === 'building' ? buildingMeta(plot.buildingId) : null;
              const label = plot.kind === 'empty'
                ? '빈 밭'
                : plot.kind === 'building'
                  ? building.name
                  : `${crop.name} · ${STAGE_LABEL[plot.stage]}`;
              const source = plot.kind === 'building'
                ? buildingAsset(plot.buildingId)
                : plot.kind === 'crop'
                  ? cropStageAsset(plot.stage)
                  : KNOWLEDGE_FARM_ASSETS.crop_stage_1_seed;
              return (
                <TouchableOpacity
                  accessibilityLabel={label}
                  accessibilityRole="button"
                  activeOpacity={0.85}
                  key={plot.id}
                  onPress={() => onPlotPress(plot)}
                  style={styles.plot}
                >
                  <FarmImage
                    size={plot.kind === 'empty' ? 36 : 52}
                    source={source}
                    style={plot.kind === 'empty' ? styles.emptyPlotImage : null}
                  />
                  <Text numberOfLines={1} style={styles.plotLabel}>{label}</Text>
                </TouchableOpacity>
              );
            })}
          </View>
        </View>

        <View style={styles.actionRow}>
          <TouchableOpacity onPress={onPlantMore} style={styles.primaryButton}>
            <Text style={styles.primaryButtonText}>심거나 더 짓기</Text>
          </TouchableOpacity>
          <TouchableOpacity onPress={onBuildMore} style={styles.secondaryButton}>
            <Text style={styles.secondaryButtonText}>건물 짓기</Text>
          </TouchableOpacity>
        </View>

        <View style={styles.questHeader}>
          <Text style={styles.questTitle}>오늘의 퀘스트</Text>
          <TouchableOpacity onPress={() => navigation.navigate('KnowledgeQuests')}>
            <Text style={styles.questLink}>모두 보기</Text>
          </TouchableOpacity>
        </View>
        {quests.map((quest) => (
          <QuestCard
            key={quest.id}
            onClaim={async (item) => {
              const result = await claimQuest(item.id);
              if (result?.celebration) setCelebration(true);
            }}
            quest={quest}
          />
        ))}

        <TouchableOpacity
          onPress={() => navigation.navigate('UniversityPath')}
          style={styles.learnCard}
        >
          <View style={styles.learnRow}>
            <FarmImage size={54} source={KNOWLEDGE_FARM_ASSETS.node_active} />
            <View style={styles.learnCopy}>
              <Text style={styles.learnKicker}>WEB3 UNIVERSITY</Text>
              <Text style={styles.learnTitle}>
                {nextLesson ? `Day ${nextLesson.day} · ${nextLesson.title}` : '오늘의 학습 길을 모두 걸었어요'}
              </Text>
              <Text style={styles.learnBody}>
                퀴즈를 마치면 XP와 Seeds가 농장으로 돌아옵니다.
              </Text>
            </View>
          </View>
        </TouchableOpacity>

        <Text style={styles.sync}>
          {syncState === 'synced' ? '농장이 저장되었어요' : '오프라인에서도 농장이 바로 동작해요'}
          {ink.enabled ? ' · Ink 체크인 준비됨' : ''}
        </Text>
        <Text style={styles.policy}>{KNOWLEDGE_REWARD_POLICY.summary}</Text>
      </ScrollView>

      <Modal animationType="fade" transparent visible={Boolean(prompt)}>
        <View style={styles.modalBackdrop}>
          <View style={styles.modalCard}>
            <FarmImage
              size={72}
              source={prompt?.action === 'build'
                ? KNOWLEDGE_FARM_ASSETS.building_library
                : KNOWLEDGE_FARM_ASSETS.crop_stage_1_seed}
            />
            <Text style={styles.modalTitle}>{prompt?.title}</Text>
            <Text style={styles.modalBody}>{prompt?.body}</Text>
            {prompt?.action === 'info' ? (
              <TouchableOpacity onPress={() => setPrompt(null)} style={styles.primaryButton}>
                <Text style={styles.primaryButtonText}>확인</Text>
              </TouchableOpacity>
            ) : (
              <>
                <TouchableOpacity onPress={() => openLearn(prompt?.action)} style={styles.primaryButton}>
                  <Text style={styles.primaryButtonText}>퀴즈 풀러 가기</Text>
                </TouchableOpacity>
                <TouchableOpacity onPress={() => setPrompt(null)} style={styles.secondaryButton}>
                  <Text style={styles.secondaryButtonText}>나중에</Text>
                </TouchableOpacity>
              </>
            )}
          </View>
        </View>
      </Modal>

      <Modal animationType="fade" transparent visible={celebration}>
        <View style={styles.modalBackdrop}>
          <View style={styles.modalCard}>
            <HarvestCelebration size={210} />
            <Text style={styles.modalTitle}>수확 축하해요</Text>
            <Text style={styles.modalBody}>오렌지 나무가 자랐어요. Seeds 하나를 다시 심을 수 있어요.</Text>
            <TouchableOpacity onPress={() => setCelebration(false)} style={styles.primaryButton}>
              <Text style={styles.primaryButtonText}>농장으로 돌아가기</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  screen: { backgroundColor: COINEASY_BRAND.cream, flex: 1 },
  content: { paddingBottom: 36, paddingHorizontal: 18, paddingTop: 8 },
  title: { color: COINEASY_BRAND.ink, fontFamily: 'GmarketBold', fontSize: 32, marginTop: 12 },
  subtitle: { color: COINEASY_BRAND.muted, fontFamily: 'GmarketMedium', fontSize: 13, marginTop: 4 },
  questHeader: { alignItems: 'center', flexDirection: 'row', justifyContent: 'space-between', marginBottom: 10, marginTop: 18 },
  questTitle: { color: COINEASY_BRAND.ink, fontFamily: 'GmarketBold', fontSize: 18 },
  questLink: { color: COINEASY_BRAND.muted, fontFamily: 'GmarketBold', fontSize: 13 },
  hudRow: { flexDirection: 'row', gap: 8, marginTop: 16 },
  hudPill: {
    alignItems: 'center',
    backgroundColor: COINEASY_BRAND.surface,
    borderColor: COINEASY_BRAND.line,
    borderRadius: 16,
    borderWidth: 1,
    flex: 1,
    flexDirection: 'row',
    gap: 6,
    paddingHorizontal: 8,
    paddingVertical: 10,
  },
  hudLabel: { color: COINEASY_BRAND.muted, fontFamily: 'GmarketMedium', fontSize: 9 },
  hudValue: { color: COINEASY_BRAND.ink, fontFamily: 'GmarketBold', fontSize: 14 },
  heartHud: {
    alignItems: 'center',
    backgroundColor: COINEASY_BRAND.surface,
    borderColor: COINEASY_BRAND.line,
    borderRadius: 16,
    borderWidth: 1,
    marginTop: 8,
    paddingVertical: 8,
  },
  islandWrap: { height: 390, marginTop: 12, overflow: 'hidden', position: 'relative' },
  sky: { ...StyleSheet.absoluteFillObject, borderRadius: 28 },
  mascot: { alignItems: 'center', left: 18, position: 'absolute', top: 12 },
  mascotName: { color: COINEASY_BRAND.ink, fontFamily: 'GmarketBold', fontSize: 11 },
  plotGrid: {
    bottom: 22,
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'center',
    left: 18,
    position: 'absolute',
    right: 18,
    rowGap: 10,
  },
  plot: {
    alignItems: 'center',
    backgroundColor: 'rgba(255,254,252,0.92)',
    borderColor: '#E7C7A4',
    borderRadius: 16,
    borderWidth: 1,
    marginHorizontal: 5,
    paddingVertical: 8,
    width: '29%',
  },
  emptyPlotImage: { opacity: 0.38 },
  plotLabel: { color: COINEASY_BRAND.ink, fontFamily: 'GmarketMedium', fontSize: 10, marginTop: 4 },
  actionRow: { flexDirection: 'row', gap: 10, marginTop: 8 },
  primaryButton: {
    alignItems: 'center',
    backgroundColor: COINEASY_BRAND.primary,
    borderRadius: 16,
    flex: 1,
    paddingVertical: 14,
  },
  primaryButtonText: { color: '#FFF', fontFamily: 'GmarketBold', fontSize: 14 },
  secondaryButton: {
    alignItems: 'center',
    backgroundColor: COINEASY_BRAND.creamDeep,
    borderRadius: 16,
    flex: 1,
    paddingVertical: 14,
  },
  secondaryButtonText: { color: COINEASY_BRAND.ink, fontFamily: 'GmarketBold', fontSize: 14 },
  learnCard: {
    backgroundColor: COINEASY_BRAND.surface,
    borderColor: COINEASY_BRAND.line,
    borderRadius: 20,
    borderWidth: 1,
    marginTop: 14,
    padding: 16,
  },
  learnRow: { alignItems: 'center', flexDirection: 'row', gap: 12 },
  learnCopy: { flex: 1 },
  learnKicker: { color: COINEASY_BRAND.muted, fontFamily: 'GmarketBold', fontSize: 11 },
  learnTitle: { color: COINEASY_BRAND.ink, fontFamily: 'GmarketBold', fontSize: 16, marginTop: 6 },
  learnBody: { color: COINEASY_BRAND.muted, fontFamily: 'GmarketMedium', fontSize: 12, marginTop: 6 },
  policy: { color: COINEASY_BRAND.muted, fontFamily: 'GmarketMedium', fontSize: 11, lineHeight: 16, marginTop: 14 },
  sync: { color: COINEASY_BRAND.muted, fontFamily: 'GmarketMedium', fontSize: 11, marginTop: 6 },
  modalBackdrop: {
    alignItems: 'center',
    backgroundColor: 'rgba(23,18,15,0.45)',
    flex: 1,
    justifyContent: 'center',
    padding: 24,
  },
  modalCard: {
    alignItems: 'center',
    backgroundColor: COINEASY_BRAND.surface,
    borderRadius: 22,
    gap: 10,
    padding: 20,
    width: '100%',
  },
  modalTitle: { color: COINEASY_BRAND.ink, fontFamily: 'GmarketBold', fontSize: 18, textAlign: 'center' },
  modalBody: { color: COINEASY_BRAND.muted, fontFamily: 'GmarketMedium', fontSize: 13, lineHeight: 20, textAlign: 'center' },
});
