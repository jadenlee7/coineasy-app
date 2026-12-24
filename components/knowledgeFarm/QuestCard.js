import React from 'react';
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';

import FarmIcon from './FarmIcon';
import { COINEASY_BRAND } from '../../utils/coineasyBrand.mjs';

function questIcon(quest) {
  if (quest.celebration) return 'gift-outline';
  if (quest.cadence === 'weekly') return 'calendar-outline';
  if (quest.id === 'daily-lesson') return 'school-outline';
  if (quest.id === 'daily-plant') return 'leaf-outline';
  return 'sunny-outline';
}

export default function QuestCard({ quest, onClaim }) {
  const reward = [
    quest.rewardSeeds ? `씨앗 ${quest.rewardSeeds}` : null,
    quest.rewardXp ? `XP ${quest.rewardXp}` : null,
  ].filter(Boolean).join(' · ');

  return (
    <View style={styles.card}>
      <View style={styles.top}>
        <FarmIcon
          backgroundColor={COINEASY_BRAND.creamDeep}
          name={questIcon(quest)}
          size={22}
        />
        <View style={styles.copy}>
          <Text style={styles.kicker}>{quest.cadence === 'weekly' ? '이번 주' : '오늘'}</Text>
          <Text style={styles.title}>{quest.title}</Text>
          <Text style={styles.detail}>{quest.detail}</Text>
        </View>
      </View>
      <View style={styles.track}>
        <View style={[styles.fill, { width: `${Math.round(quest.ratio * 100)}%` }]} />
      </View>
      <View style={styles.bottom}>
        <Text style={styles.progress}>{quest.progress}/{quest.target} · {reward}</Text>
        {quest.claimed ? (
          <View style={styles.claimed}>
            <Text style={styles.claimedText}>받음</Text>
          </View>
        ) : (
          <TouchableOpacity
            disabled={!quest.ready}
            onPress={() => onClaim?.(quest)}
            style={[styles.claim, !quest.ready && styles.claimDisabled]}
          >
            <Text style={[styles.claimText, !quest.ready && styles.claimTextDisabled]}>
              {quest.ready ? '보상 받기' : '진행 중'}
            </Text>
          </TouchableOpacity>
        )}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: COINEASY_BRAND.surface,
    borderColor: COINEASY_BRAND.line,
    borderRadius: 20,
    borderWidth: 1,
    marginBottom: 12,
    padding: 16,
  },
  top: { alignItems: 'center', flexDirection: 'row', gap: 12 },
  copy: { flex: 1 },
  kicker: { color: COINEASY_BRAND.muted, fontFamily: 'GmarketBold', fontSize: 11 },
  title: { color: COINEASY_BRAND.ink, fontFamily: 'GmarketBold', fontSize: 16, marginTop: 2 },
  detail: { color: COINEASY_BRAND.muted, fontFamily: 'GmarketMedium', fontSize: 12, lineHeight: 18, marginTop: 4 },
  track: {
    backgroundColor: COINEASY_BRAND.creamDeep,
    borderRadius: 99,
    height: 8,
    marginTop: 14,
    overflow: 'hidden',
  },
  fill: { backgroundColor: COINEASY_BRAND.primary, height: 8 },
  bottom: { alignItems: 'center', flexDirection: 'row', justifyContent: 'space-between', marginTop: 12 },
  progress: { color: COINEASY_BRAND.ink, flex: 1, fontFamily: 'GmarketMedium', fontSize: 12 },
  claim: {
    backgroundColor: COINEASY_BRAND.creamDeep,
    borderColor: COINEASY_BRAND.line,
    borderRadius: 14,
    borderWidth: 1,
    paddingHorizontal: 14,
    paddingVertical: 8,
  },
  claimDisabled: { backgroundColor: 'transparent' },
  claimText: { color: COINEASY_BRAND.ink, fontFamily: 'GmarketBold', fontSize: 12 },
  claimTextDisabled: { color: COINEASY_BRAND.muted },
  claimed: {
    backgroundColor: 'transparent',
    borderRadius: 14,
    paddingHorizontal: 14,
    paddingVertical: 8,
  },
  claimedText: { color: COINEASY_BRAND.muted, fontFamily: 'GmarketBold', fontSize: 12 },
});
