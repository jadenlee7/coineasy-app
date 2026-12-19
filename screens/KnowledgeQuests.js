import React, { useMemo, useState } from 'react';
import { Modal, ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import * as Haptics from 'expo-haptics';

import BrandMark from '../components/knowledgeFarm/BrandMark';
import HarvestCelebration from '../components/knowledgeFarm/HarvestCelebration';
import QuestCard from '../components/knowledgeFarm/QuestCard';
import useKnowledgeFarm from '../hooks/useKnowledgeFarm';
import { COINEASY_BRAND, KNOWLEDGE_REWARD_POLICY } from '../utils/coineasyBrand.mjs';
import { listQuests } from '../utils/knowledgeQuests.mjs';

export default function KnowledgeQuests({ navigation }) {
  const { farm, checkIn, claimQuest } = useKnowledgeFarm();
  const quests = useMemo(() => listQuests(farm), [farm]);
  const [celebration, setCelebration] = useState(false);
  const readyCount = quests.filter((quest) => quest.ready).length;

  async function onClaim(quest) {
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    const result = await claimQuest(quest.id);
    if (result?.celebration) setCelebration(true);
  }

  return (
    <SafeAreaView edges={['top']} style={styles.screen}>
      <ScrollView contentContainerStyle={styles.content}>
        <TouchableOpacity onPress={() => navigation.goBack()}>
          <Text style={styles.back}>뒤로</Text>
        </TouchableOpacity>
        <BrandMark />
        <Text style={styles.title}>오늘의 퀘스트</Text>
        <Text style={styles.subtitle}>
          {readyCount > 0 ? `받을 보상이 ${readyCount}개 있어요.` : '작은 목표를 하나씩 채워 보세요.'}
        </Text>
        <View style={styles.summary}>
          <Text style={styles.summaryText}>Seeds {farm.seeds}</Text>
          <Text style={styles.summaryText}>XP {farm.xp}</Text>
          <Text style={styles.summaryText}>연속 {farm.streak}일</Text>
        </View>
        <TouchableOpacity onPress={() => checkIn()} style={styles.checkin}>
          <Text style={styles.checkinText}>오늘 출석하기</Text>
        </TouchableOpacity>
        {quests.map((quest) => (
          <QuestCard key={quest.id} onClaim={onClaim} quest={quest} />
        ))}
        <Text style={styles.footer}>{KNOWLEDGE_REWARD_POLICY.summary}</Text>
      </ScrollView>

      <Modal animationType="fade" transparent visible={celebration}>
        <View style={styles.modalBackdrop}>
          <View style={styles.modalCard}>
            <HarvestCelebration size={200} />
            <Text style={styles.modalTitle}>수확 상자를 열었어요</Text>
            <Text style={styles.modalBody}>연속 출석을 해냈어요. 농장에 돌아가 심어 보세요.</Text>
            <TouchableOpacity onPress={() => setCelebration(false)} style={styles.claim}>
              <Text style={styles.claimText}>확인</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  screen: { backgroundColor: COINEASY_BRAND.cream, flex: 1 },
  content: { padding: 20, paddingBottom: 40 },
  back: { color: COINEASY_BRAND.muted, fontFamily: 'GmarketBold', fontSize: 13, marginBottom: 12 },
  title: { color: COINEASY_BRAND.ink, fontFamily: 'GmarketBold', fontSize: 30, marginTop: 16 },
  subtitle: { color: COINEASY_BRAND.muted, fontFamily: 'GmarketMedium', fontSize: 14, marginTop: 6 },
  summary: { flexDirection: 'row', gap: 12, marginTop: 16 },
  summaryText: { color: COINEASY_BRAND.ink, fontFamily: 'GmarketBold', fontSize: 13 },
  checkin: {
    alignItems: 'center',
    backgroundColor: COINEASY_BRAND.primary,
    borderRadius: 16,
    marginBottom: 16,
    marginTop: 16,
    paddingVertical: 14,
  },
  checkinText: { color: COINEASY_BRAND.white, fontFamily: 'GmarketBold', fontSize: 14 },
  footer: { color: COINEASY_BRAND.muted, fontFamily: 'GmarketMedium', fontSize: 12, lineHeight: 18, marginTop: 8 },
  modalBackdrop: {
    alignItems: 'center',
    backgroundColor: 'rgba(26,23,20,0.4)',
    flex: 1,
    justifyContent: 'center',
    padding: 24,
  },
  modalCard: {
    alignItems: 'center',
    backgroundColor: COINEASY_BRAND.surface,
    borderRadius: 22,
    padding: 20,
    width: '100%',
  },
  modalTitle: { color: COINEASY_BRAND.ink, fontFamily: 'GmarketBold', fontSize: 18, marginTop: 8 },
  modalBody: { color: COINEASY_BRAND.muted, fontFamily: 'GmarketMedium', fontSize: 13, marginTop: 6, textAlign: 'center' },
  claim: {
    alignItems: 'center',
    backgroundColor: COINEASY_BRAND.primary,
    borderRadius: 16,
    marginTop: 16,
    paddingVertical: 12,
    width: '100%',
  },
  claimText: { color: COINEASY_BRAND.white, fontFamily: 'GmarketBold', fontSize: 14 },
});
