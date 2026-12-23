import React from 'react';
import { ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import * as Haptics from 'expo-haptics';
import { Ionicons } from '@expo/vector-icons';

import FarmIcon from '../components/knowledgeFarm/FarmIcon';
import HeartRow from '../components/knowledgeFarm/HeartRow';
import useKnowledgeFarm from '../hooks/useKnowledgeFarm';
import { COINEASY_BRAND } from '../utils/coineasyBrand.mjs';
import { buildUniversityPath } from '../utils/universityPath.mjs';

function nodeMeta(node) {
  if (node.type === 'chest') return `${node.seeds} 씨앗`;
  return `Day ${node.day} · ${node.xp} XP · ${node.seeds} 씨앗`;
}

export default function UniversityPath({ navigation }) {
  const { farm, claimChest } = useKnowledgeFarm();
  const nodes = buildUniversityPath(farm.completedLessonIds, farm.claimedChestIds);
  const featuredId = (
    nodes.find((node) => node.status === 'active' && node.type === 'lesson')
    || nodes.find((node) => node.status === 'active')
  )?.id;

  async function onNodePress(node) {
    Haptics.selectionAsync();
    if (node.status === 'locked') return;
    if (node.type === 'chest') {
      if (node.status === 'active') await claimChest(node.id);
      return;
    }
    navigation.navigate('UniversityQuiz', {
      lessonId: node.id,
      returnToFarm: false,
    });
  }

  return (
    <SafeAreaView edges={['top']} style={styles.screen}>
      <View style={styles.header}>
        <Text style={styles.kicker}>COINEASY WEB3 UNIVERSITY</Text>
        <Text style={styles.title}>학습 길</Text>
        <View style={styles.stats}>
          <View style={styles.statChip}>
            <FarmIcon name="flame" size={18} />
            <Text style={styles.stat}>연속 {farm.streak}일</Text>
          </View>
          <HeartRow hearts={farm.hearts} size={18} />
          <View style={styles.statChip}>
            <FarmIcon name="flash" size={18} />
            <Text style={styles.stat}>{farm.xp} XP</Text>
          </View>
          <View style={styles.statChip}>
            <FarmIcon name="leaf" size={18} />
            <Text style={styles.stat}>씨앗 {farm.seeds}</Text>
          </View>
        </View>
      </View>
      <ScrollView contentContainerStyle={styles.path}>
        {nodes.map((node) => {
          const featured = node.id === featuredId;
          const completed = node.status === 'completed';
          const locked = node.status === 'locked';
          const claimableChest = node.type === 'chest' && node.status === 'active';
          const actionLabel = node.type === 'chest' ? '상자 열기' : '학습하기';
          const stepLabel = completed
            ? '완료'
            : claimableChest
              ? '상자 열기'
              : '잠김';

          if (featured) {
            return (
              <View key={node.id} style={styles.activeCard}>
                <View style={styles.activeTop}>
                  <FarmIcon
                    backgroundColor="#FFE8D4"
                    name={node.type === 'chest' ? 'gift-outline' : 'school-outline'}
                    size={26}
                  />
                  <View style={styles.activeCopy}>
                    <Text style={styles.activeKicker}>
                      {node.type === 'chest' ? '지금 열 상자' : '지금 배울 강의'}
                    </Text>
                    <Text style={styles.activeTitle}>{node.title}</Text>
                    <Text style={styles.activeMeta}>{nodeMeta(node)}</Text>
                  </View>
                </View>
                <TouchableOpacity
                  accessibilityLabel={`${node.title} ${actionLabel}`}
                  accessibilityRole="button"
                  onPress={() => onNodePress(node)}
                  style={styles.learnButton}
                >
                  <Text style={styles.learnButtonText}>{actionLabel}</Text>
                </TouchableOpacity>
              </View>
            );
          }

          return (
            <TouchableOpacity
              accessibilityLabel={`${node.title} ${stepLabel}`}
              accessibilityRole="button"
              activeOpacity={locked ? 1 : 0.85}
              disabled={locked}
              key={node.id}
              onPress={() => onNodePress(node)}
              style={[styles.stepRow, locked && styles.lockedRow]}
            >
              <View style={[
                styles.stepIcon,
                completed ? styles.stepIconDone : claimableChest ? styles.stepIconReady : styles.stepIconLocked,
              ]}
              >
                <Ionicons
                  color={completed ? COINEASY_BRAND.success : claimableChest ? COINEASY_BRAND.primary : '#B7ADA4'}
                  name={completed ? 'checkmark' : claimableChest ? 'gift-outline' : 'lock-closed'}
                  size={completed || claimableChest ? 16 : 14}
                />
              </View>
              <View style={styles.stepCopy}>
                <Text style={[styles.stepTitle, locked && styles.lockedText, claimableChest && styles.readyText]}>
                  {node.title}
                </Text>
                <Text style={[styles.stepMeta, locked && styles.lockedText, claimableChest && styles.readyText]}>
                  {stepLabel} · {nodeMeta(node)}
                </Text>
              </View>
            </TouchableOpacity>
          );
        })}
        <TouchableOpacity
          onPress={() => navigation.navigate('DailyRun')}
          style={styles.dailyRun}
        >
          <Text style={styles.dailyRunText}>오늘의 Daily Run 열기</Text>
        </TouchableOpacity>
        <TouchableOpacity
          onPress={() => navigation.navigate('Trophies')}
          style={styles.legacy}
        >
          <Text style={styles.legacyText}>기존 코스와 트로피 보기</Text>
        </TouchableOpacity>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  screen: { backgroundColor: COINEASY_BRAND.cream, flex: 1 },
  header: { paddingHorizontal: 20, paddingTop: 8 },
  kicker: { color: COINEASY_BRAND.muted, fontFamily: 'GmarketBold', fontSize: 11 },
  title: { color: COINEASY_BRAND.ink, fontFamily: 'GmarketBold', fontSize: 30, marginTop: 4 },
  stats: { alignItems: 'center', flexDirection: 'row', flexWrap: 'wrap', gap: 10, marginTop: 10 },
  statChip: { alignItems: 'center', flexDirection: 'row', gap: 4 },
  stat: { color: COINEASY_BRAND.ink, fontFamily: 'GmarketBold', fontSize: 13 },
  path: { paddingBottom: 40, paddingHorizontal: 20, paddingTop: 18 },
  activeCard: {
    backgroundColor: COINEASY_BRAND.surface,
    borderColor: COINEASY_BRAND.primary,
    borderRadius: 22,
    borderWidth: 2,
    marginBottom: 16,
    padding: 16,
  },
  activeTop: { alignItems: 'center', flexDirection: 'row', gap: 12 },
  activeCopy: { flex: 1 },
  activeKicker: { color: COINEASY_BRAND.primary, fontFamily: 'GmarketBold', fontSize: 12 },
  activeTitle: { color: COINEASY_BRAND.ink, fontFamily: 'GmarketBold', fontSize: 20, marginTop: 4 },
  activeMeta: { color: COINEASY_BRAND.muted, fontFamily: 'GmarketMedium', fontSize: 13, marginTop: 4 },
  learnButton: {
    alignItems: 'center',
    backgroundColor: COINEASY_BRAND.primary,
    borderRadius: 16,
    marginTop: 14,
    paddingVertical: 13,
  },
  learnButtonText: { color: '#FFF', fontFamily: 'GmarketBold', fontSize: 15 },
  stepRow: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: 10,
    marginBottom: 10,
    paddingVertical: 6,
  },
  lockedRow: { opacity: 0.48 },
  stepIcon: {
    alignItems: 'center',
    borderRadius: 14,
    height: 28,
    justifyContent: 'center',
    width: 28,
  },
  stepIconDone: { backgroundColor: '#E5F6EC' },
  stepIconReady: { backgroundColor: '#FFE8D4' },
  stepIconLocked: { backgroundColor: '#EFE8E1' },
  stepCopy: { flex: 1 },
  stepTitle: { color: '#8A8178', fontFamily: 'GmarketBold', fontSize: 14 },
  stepMeta: { color: '#A3988E', fontFamily: 'GmarketMedium', fontSize: 12, marginTop: 2 },
  lockedText: { color: '#B7ADA4' },
  readyText: { color: COINEASY_BRAND.ink },
  dailyRun: {
    alignItems: 'center',
    backgroundColor: 'transparent',
    borderColor: COINEASY_BRAND.line,
    borderRadius: 16,
    borderWidth: 1,
    marginTop: 8,
    paddingVertical: 14,
  },
  dailyRunText: { color: COINEASY_BRAND.muted, fontFamily: 'GmarketBold', fontSize: 14 },
  legacy: { alignItems: 'center', marginTop: 12, paddingVertical: 10 },
  legacyText: { color: COINEASY_BRAND.muted, fontFamily: 'GmarketMedium', fontSize: 13 },
});
