import React from 'react';
import { ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import * as Haptics from 'expo-haptics';

import FarmImage from '../components/knowledgeFarm/FarmImage';
import HeartRow from '../components/knowledgeFarm/HeartRow';
import useKnowledgeFarm from '../hooks/useKnowledgeFarm';
import { COINEASY_BRAND } from '../utils/coineasyBrand.mjs';
import { KNOWLEDGE_FARM_ASSETS, pathNodeAsset, streakFlameAsset } from '../utils/knowledgeFarmAssets';
import { buildUniversityPath } from '../utils/universityPath.mjs';

export default function UniversityPath({ navigation }) {
  const { farm, claimChest } = useKnowledgeFarm();
  const nodes = buildUniversityPath(farm.completedLessonIds, farm.claimedChestIds);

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
            <FarmImage size={28} source={streakFlameAsset(farm.streak)} />
            <Text style={styles.stat}>{farm.streak}일</Text>
          </View>
          <HeartRow hearts={farm.hearts} size={20} />
          <View style={styles.statChip}>
            <FarmImage size={28} source={KNOWLEDGE_FARM_ASSETS.league_trophy_gold} />
            <Text style={styles.stat}>{farm.xp} XP</Text>
          </View>
          <View style={styles.statChip}>
            <FarmImage size={28} source={KNOWLEDGE_FARM_ASSETS.crop_stage_1_seed} />
            <Text style={styles.stat}>{farm.seeds}</Text>
          </View>
        </View>
      </View>
      <ScrollView contentContainerStyle={styles.path}>
        {nodes.map((node, index) => (
          <View key={node.id} style={[styles.nodeRow, index % 2 === 1 && styles.nodeRowAlt]}>
            {index > 0 ? <View style={styles.connector} /> : null}
            <TouchableOpacity
              accessibilityLabel={`${node.title} ${node.status}`}
              accessibilityRole="button"
              activeOpacity={0.85}
              disabled={node.status === 'locked'}
              onPress={() => onNodePress(node)}
              style={styles.node}
            >
              <FarmImage size={72} source={pathNodeAsset(node)} />
            </TouchableOpacity>
            <View style={styles.nodeCopy}>
              <Text style={styles.nodeTitle}>{node.title}</Text>
              <Text style={styles.nodeMeta}>
                {node.type === 'chest'
                  ? `${node.seeds} Seeds`
                  : `Day ${node.day} · ${node.xp} XP · ${node.seeds} Seeds`}
              </Text>
              <Text style={styles.nodeStatus}>
                {node.status === 'completed' ? '완료' : node.status === 'active' ? '지금 학습' : '잠김'}
              </Text>
            </View>
          </View>
        ))}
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
  nodeRow: { alignItems: 'center', flexDirection: 'row', marginBottom: 18 },
  nodeRowAlt: { flexDirection: 'row-reverse' },
  connector: {
    backgroundColor: COINEASY_BRAND.line,
    height: 18,
    left: 34,
    position: 'absolute',
    top: -18,
    width: 4,
  },
  node: {
    alignItems: 'center',
    height: 72,
    justifyContent: 'center',
    width: 72,
  },
  nodeCopy: { flex: 1, paddingHorizontal: 14 },
  nodeTitle: { color: COINEASY_BRAND.ink, fontFamily: 'GmarketBold', fontSize: 15 },
  nodeMeta: { color: COINEASY_BRAND.muted, fontFamily: 'GmarketMedium', fontSize: 12, marginTop: 3 },
  nodeStatus: { color: COINEASY_BRAND.muted, fontFamily: 'GmarketBold', fontSize: 11, marginTop: 3 },
  dailyRun: {
    alignItems: 'center',
    backgroundColor: COINEASY_BRAND.primary,
    borderRadius: 16,
    marginTop: 8,
    paddingVertical: 14,
  },
  dailyRunText: { color: '#FFF', fontFamily: 'GmarketBold', fontSize: 14 },
  legacy: { alignItems: 'center', marginTop: 12, paddingVertical: 10 },
  legacyText: { color: COINEASY_BRAND.muted, fontFamily: 'GmarketMedium', fontSize: 13 },
});
