import React from 'react';
import { StyleSheet, View } from 'react-native';
import { Image } from 'expo-image';

import { KNOWLEDGE_FARM_ASSETS } from '../../utils/knowledgeFarmAssets';

export default function BrandMark({ height = 28 }) {
  return (
    <View style={styles.row}>
      <Image
        accessibilityLabel="CoinEasy"
        contentFit="contain"
        source={KNOWLEDGE_FARM_ASSETS.coineasy_logo}
        style={{ height, width: Math.round(height * 4.46) }}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  row: { alignItems: 'flex-start', justifyContent: 'center' },
});
