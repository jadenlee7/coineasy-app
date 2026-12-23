import React from 'react';
import { StyleSheet, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';

import { COINEASY_BRAND } from '../../utils/coineasyBrand.mjs';

export default function FarmIcon({
  name,
  size = 24,
  color = COINEASY_BRAND.primary,
  backgroundColor,
  accessibilityLabel,
}) {
  const glyph = (
    <Ionicons
      accessibilityLabel={accessibilityLabel}
      color={color}
      name={name}
      size={size}
    />
  );

  if (!backgroundColor) return glyph;

  const box = Math.round(size + 16);
  return (
    <View
      style={[
        styles.badge,
        {
          backgroundColor,
          borderRadius: box / 2,
          height: box,
          width: box,
        },
      ]}
    >
      {glyph}
    </View>
  );
}

const styles = StyleSheet.create({
  badge: {
    alignItems: 'center',
    justifyContent: 'center',
  },
});
