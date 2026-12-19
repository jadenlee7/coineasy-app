import React from 'react';
import { ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import * as Haptics from 'expo-haptics';

import FarmImage from '../components/knowledgeFarm/FarmImage';
import { COINEASY_BRAND } from '../utils/coineasyBrand.mjs';
import { EXPLORE_DESTINATIONS } from '../utils/exploreDestinations.mjs';
import { EXPLORE_ASSETS, KNOWLEDGE_FARM_ASSETS } from '../utils/knowledgeFarmAssets';
import { describeInkGaslessStatus } from '../utils/inkGasless.mjs';

export default function ExploreHub({ navigation }) {
  const ink = describeInkGaslessStatus();

  function openDestination(destination) {
    Haptics.selectionAsync();
    navigation.navigate('ExploreWebView', {
      destinationId: destination.id,
      title: destination.title,
      url: destination.url,
    });
  }

  return (
    <SafeAreaView edges={['top']} style={styles.screen}>
      <ScrollView contentContainerStyle={styles.content}>
        <Text style={styles.kicker}>COINEASY EXPLORE</Text>
        <Text style={styles.title}>한곳에서 바로 열기</Text>
        <Text style={styles.subtitle}>University, Village, Insights까지 앱 안에서 이어집니다.</Text>

        {EXPLORE_DESTINATIONS.map((destination) => (
          <TouchableOpacity
            accessibilityRole="button"
            activeOpacity={0.86}
            key={destination.id}
            onPress={() => openDestination(destination)}
            style={styles.card}
          >
            <FarmImage size={56} source={EXPLORE_ASSETS[destination.id]} />
            <View style={styles.copy}>
              <Text style={styles.cardTitle}>{destination.title}</Text>
              <Text style={styles.cardSubtitle}>{destination.subtitle}</Text>
            </View>
          </TouchableOpacity>
        ))}

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>앱 안의 다른 공간</Text>
          <TouchableOpacity onPress={() => navigation.navigate('CommunityFeed')} style={styles.inline}>
            <FarmImage size={36} source={KNOWLEDGE_FARM_ASSETS.building_market} />
            <Text style={styles.inlineText}>커뮤니티 피드</Text>
          </TouchableOpacity>
          <TouchableOpacity onPress={() => navigation.navigate('News')} style={styles.inline}>
            <FarmImage size={36} source={KNOWLEDGE_FARM_ASSETS.building_observatory} />
            <Text style={styles.inlineText}>뉴스</Text>
          </TouchableOpacity>
          <TouchableOpacity onPress={() => navigation.navigate('OrangeNavigation')} style={styles.inline}>
            <FarmImage size={36} source={KNOWLEDGE_FARM_ASSETS.league_trophy_gold} />
            <Text style={styles.inlineText}>Orange 기록</Text>
          </TouchableOpacity>
        </View>

        <Text style={styles.ink}>
          Ink 가스리스 체크인: {ink.enabled ? `${ink.chainName} 준비됨` : '기본 꺼짐 · Sepolia 준비'}
        </Text>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  screen: { backgroundColor: COINEASY_BRAND.cream, flex: 1 },
  content: { padding: 20, paddingBottom: 40 },
  kicker: { color: COINEASY_BRAND.muted, fontFamily: 'GmarketBold', fontSize: 11 },
  title: { color: COINEASY_BRAND.ink, fontFamily: 'GmarketBold', fontSize: 30, marginTop: 4 },
  subtitle: { color: COINEASY_BRAND.muted, fontFamily: 'GmarketMedium', fontSize: 13, marginBottom: 16, marginTop: 6 },
  card: {
    alignItems: 'center',
    backgroundColor: COINEASY_BRAND.surface,
    borderColor: COINEASY_BRAND.line,
    borderRadius: 18,
    borderWidth: 1,
    flexDirection: 'row',
    gap: 12,
    marginBottom: 10,
    padding: 14,
  },
  copy: { flex: 1 },
  cardTitle: { color: COINEASY_BRAND.ink, fontFamily: 'GmarketBold', fontSize: 16 },
  cardSubtitle: { color: COINEASY_BRAND.muted, fontFamily: 'GmarketMedium', fontSize: 12, marginTop: 3 },
  section: { marginTop: 12 },
  sectionTitle: { color: COINEASY_BRAND.ink, fontFamily: 'GmarketBold', fontSize: 15, marginBottom: 8 },
  inline: {
    alignItems: 'center',
    backgroundColor: COINEASY_BRAND.creamDeep,
    borderRadius: 14,
    flexDirection: 'row',
    gap: 10,
    marginBottom: 8,
    paddingHorizontal: 14,
    paddingVertical: 12,
  },
  inlineText: { color: COINEASY_BRAND.ink, fontFamily: 'GmarketBold', fontSize: 13 },
  ink: { color: COINEASY_BRAND.muted, fontFamily: 'GmarketMedium', fontSize: 12, marginTop: 10 },
});
