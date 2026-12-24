import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';

import { COINEASY_BRAND } from '../../utils/coineasyBrand.mjs';

export default function HeartRow({ hearts = 0, max = 5, size = 22 }) {
  return (
    <View accessibilityLabel={`${hearts} of ${max} hearts`} style={styles.row}>
      {Array.from({ length: max }, (_, index) => (
        <Ionicons
          color={index < hearts ? COINEASY_BRAND.danger : '#D9CBBF'}
          key={`heart-${index}`}
          name={index < hearts ? 'heart' : 'heart-outline'}
          size={size}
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
