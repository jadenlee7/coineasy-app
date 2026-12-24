import React from 'react';
import { Image } from 'expo-image';

export default function FarmImage({ source, size = 48, style, accessibilityLabel }) {
  return (
    <Image
      accessibilityLabel={accessibilityLabel}
      contentFit="contain"
      source={source}
      style={[{ height: size, width: size }, style]}
    />
  );
}
