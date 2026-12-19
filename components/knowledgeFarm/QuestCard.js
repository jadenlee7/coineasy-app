import React from 'react';
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';

import FarmImage from './FarmImage';
import { COINEASY_BRAND } from '../../utils/coineasyBrand.mjs';
import { KNOWLEDGE_FARM_ASSETS } from '../../utils/knowledgeFarmAssets';

export default function QuestCard({ quest, onClaim }) {
  const reward = [
    quest.rewardSeeds ? `Seeds ${quest.rewardSeeds}` : null,
    quest.rewardXp ? `XP ${quest.rewardXp}` : null,
  ].filter(Boolean).join(' · ');

  return (
    <View style={styles.card}>
      <View style={styles.top}>
        <FarmImage
          size={44}
          source={quest.celebration
            ? KNOWLEDGE_FARM_ASSETS.node_chest
            : quest.cadence === 'weekly'
              ? KNOWLEDGE_FARM_ASSETS.league_trophy_gold
              : KNOWLEDGE_FARM_ASSETS.crop_stage_2_sprout}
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
            <Text style={styles.claimText}>{quest.ready ? '보상 받기' : '진행 중'}</Text>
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
    backgroundColor: COINEASY_BRAND.primary,
    borderRadius: 14,
    paddingHorizontal: 14,
    paddingVertical: 8,
  },
  claimDisabled: { backgroundColor: '#E7D3C2' },
  claimText: { color: COINEASY_BRAND.white, fontFamily: 'GmarketBold', fontSize: 12 },
  claimed: {
    backgroundColor: COINEASY_BRAND.creamDeep,
    borderRadius: 14,
    paddingHorizontal: 14,
    paddingVertical: 8,
  },
  claimedText: { color: COINEASY_BRAND.ink, fontFamily: 'GmarketBold', fontSize: 12 },
});
