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

import useKnowledgeFarm from '../hooks/useKnowledgeFarm';
import { COINEASY_BRAND, KNOWLEDGE_REWARD_POLICY } from '../utils/coineasyBrand.mjs';
import {
  BUILDING_CATALOG,
  CROP_CATALOG,
  farmNeedsLearning,
  nextBuildingForFarm,
} from '../utils/knowledgeFarm.mjs';
import { nextUniversityLesson } from '../utils/universityPath.mjs';
import { describeInkGaslessStatus } from '../utils/inkGasless.mjs';

const STAGE_LABEL = ['씨앗', '새싹', '성장', '수확'];

function cropMeta(cropId) {
  return CROP_CATALOG.find((crop) => crop.id === cropId) || CROP_CATALOG[0];
}

function buildingMeta(buildingId) {
  return BUILDING_CATALOG.find((building) => building.id === buildingId) || BUILDING_CATALOG[0];
}

function HudPill({ label, value, emoji }) {
  return (
    <View style={styles.hudPill}>
      <Text style={styles.hudEmoji}>{emoji}</Text>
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
      <Text style={styles.mascotFace}>🍊</Text>
      <Text style={styles.mascotName}>코인이</Text>
    </Animated.View>
  );
}

export default function KnowledgeFarmHome({ navigation }) {
  const { farm, syncState, plant, build, harvest } = useKnowledgeFarm();
  const [prompt, setPrompt] = useState(null);
  const bounce = useRef(new Animated.Value(0)).current;
  const nextLesson = useMemo(
    () => nextUniversityLesson(farm.completedLessonIds),
    [farm.completedLessonIds],
  );
  const ink = describeInkGaslessStatus();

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
      await harvest(plot.id);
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
        <Text style={styles.kicker}>COINEASY · {COINEASY_BRAND.farmNameEn.toUpperCase()}</Text>
        <Text style={styles.title}>{COINEASY_BRAND.farmName}</Text>
        <Text style={styles.subtitle}>배우고, 심고, 다시 배우는 살아 있는 마을</Text>

        <View style={styles.hudRow}>
          <HudPill emoji="🔥" label="Daily Streak" value={`${farm.streak}일`} />
          <HudPill emoji="⭐" label="Knowledge XP" value={String(farm.xp)} />
          <HudPill emoji="🌰" label="Seeds" value={String(farm.seeds)} />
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
              return (
                <TouchableOpacity
                  accessibilityLabel={label}
                  accessibilityRole="button"
                  activeOpacity={0.85}
                  key={plot.id}
                  onPress={() => onPlotPress(plot)}
                  style={styles.plot}
                >
                  <Text style={styles.plotEmoji}>
                    {plot.kind === 'empty' ? '＋' : plot.kind === 'building' ? building.emoji : crop.emoji}
                  </Text>
                  <Text numberOfLines={1} style={styles.plotLabel}>{label}</Text>
                </TouchableOpacity>
              );
            })}
          </View>
        </View>

        <View style={styles.actionRow}>
          <TouchableOpacity onPress={onPlantMore} style={styles.primaryButton}>
            <Text style={styles.primaryButtonText}>Plant / Build More</Text>
          </TouchableOpacity>
          <TouchableOpacity onPress={onBuildMore} style={styles.secondaryButton}>
            <Text style={styles.secondaryButtonText}>건물 짓기</Text>
          </TouchableOpacity>
        </View>

        <TouchableOpacity
          onPress={() => navigation.navigate('UniversityPath')}
          style={styles.learnCard}
        >
          <Text style={styles.learnKicker}>WEB3 UNIVERSITY</Text>
          <Text style={styles.learnTitle}>
            {nextLesson ? `Day ${nextLesson.day} · ${nextLesson.title}` : '오늘의 학습 길을 모두 걸었어요'}
          </Text>
          <Text style={styles.learnBody}>
            하트 {farm.hearts}/5 · 퀴즈를 마치면 XP와 Seeds가 농장으로 돌아옵니다.
          </Text>
        </TouchableOpacity>

        <Text style={styles.policy}>{KNOWLEDGE_REWARD_POLICY.summary}</Text>
        <Text style={styles.sync}>
          {syncState === 'synced' ? '농장이 저장되었어요' : '오프라인에서도 농장이 바로 동작해요'}
          {ink.enabled ? ' · Ink 체크인 준비됨' : ''}
        </Text>
      </ScrollView>

      <Modal animationType="fade" transparent visible={Boolean(prompt)}>
        <View style={styles.modalBackdrop}>
          <View style={styles.modalCard}>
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
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  screen: { backgroundColor: COINEASY_BRAND.cream, flex: 1 },
  content: { paddingBottom: 36, paddingHorizontal: 18 },
  kicker: { color: COINEASY_BRAND.primary, fontFamily: 'GmarketBold', fontSize: 11, letterSpacing: 1, marginTop: 8 },
  title: { color: COINEASY_BRAND.ink, fontFamily: 'GmarketBold', fontSize: 32, marginTop: 4 },
  subtitle: { color: COINEASY_BRAND.muted, fontFamily: 'GmarketMedium', fontSize: 13, marginTop: 4 },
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
  hudEmoji: { fontSize: 16 },
  hudLabel: { color: COINEASY_BRAND.muted, fontFamily: 'GmarketMedium', fontSize: 9 },
  hudValue: { color: COINEASY_BRAND.ink, fontFamily: 'GmarketBold', fontSize: 14 },
  islandWrap: { height: 360, marginTop: 12, overflow: 'hidden', position: 'relative' },
  sky: { ...StyleSheet.absoluteFillObject, borderRadius: 28 },
  mascot: { alignItems: 'center', left: 18, position: 'absolute', top: 18 },
  mascotFace: { fontSize: 42 },
  mascotName: { color: COINEASY_BRAND.ink, fontFamily: 'GmarketBold', fontSize: 11 },
  plotGrid: {
    bottom: 28,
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
    paddingVertical: 10,
    width: '29%',
  },
  plotEmoji: { fontSize: 22 },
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
  learnKicker: { color: COINEASY_BRAND.accent, fontFamily: 'GmarketBold', fontSize: 11 },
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
    backgroundColor: COINEASY_BRAND.surface,
    borderRadius: 22,
    gap: 10,
    padding: 20,
    width: '100%',
  },
  modalTitle: { color: COINEASY_BRAND.ink, fontFamily: 'GmarketBold', fontSize: 18 },
  modalBody: { color: COINEASY_BRAND.muted, fontFamily: 'GmarketMedium', fontSize: 13, lineHeight: 20 },
});
