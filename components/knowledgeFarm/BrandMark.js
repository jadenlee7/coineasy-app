import React from 'react';
import { StyleSheet, Text, View } from 'react-native';

import FarmImage from './FarmImage';
import { KNOWLEDGE_FARM_ASSETS } from '../../utils/knowledgeFarmAssets';
import { COINEASY_BRAND } from '../../utils/coineasyBrand.mjs';

export default function BrandMark({ size = 28 }) {
  return (
    <View style={styles.row}>
      <FarmImage size={size} source={KNOWLEDGE_FARM_ASSETS.adaptive_icon_foreground} />
      <Text style={styles.wordmark}>CoinEasy</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  row: { alignItems: 'center', flexDirection: 'row', gap: 8 },
  wordmark: {
    color: COINEASY_BRAND.ink,
    fontFamily: 'GmarketBold',
    fontSize: 18,
  },
});
