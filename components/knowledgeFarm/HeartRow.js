import React from 'react';
import { StyleSheet, Text, View } from 'react-native';

import FarmImage from './FarmImage';
import { KNOWLEDGE_FARM_ASSETS } from '../../utils/knowledgeFarmAssets';
import { COINEASY_BRAND } from '../../utils/coineasyBrand.mjs';

export default function HeartRow({ hearts = 0, max = 5, size = 22 }) {
  return (
    <View accessibilityLabel={`${hearts} of ${max} hearts`} style={styles.row}>
      {Array.from({ length: max }, (_, index) => (
        <FarmImage
          key={`heart-${index}`}
          size={size}
          source={index < hearts ? KNOWLEDGE_FARM_ASSETS.heart_full : KNOWLEDGE_FARM_ASSETS.heart_empty}
        />
      ))}
      <Text style={styles.label}>{hearts}/{max}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  row: { alignItems: 'center', flexDirection: 'row', gap: 2 },
  label: { color: COINEASY_BRAND.ink, fontFamily: 'GmarketBold', fontSize: 12, marginLeft: 4 },
});
