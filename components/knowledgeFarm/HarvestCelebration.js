import React, { useEffect, useState } from 'react';
import { Image as RNImage, StyleSheet, View } from 'react-native';
import { Image } from 'expo-image';

import { KNOWLEDGE_FARM_ASSETS } from '../../utils/knowledgeFarmAssets';

const FRAME_COUNT = 48;
const COLS = 8;
const ROWS = 6;
const FPS = 24;

function SpriteCelebration({ size }) {
  const [frame, setFrame] = useState(0);

  useEffect(() => {
    const timer = setInterval(() => {
      setFrame((current) => (current + 1) % FRAME_COUNT);
    }, 1000 / FPS);
    return () => clearInterval(timer);
  }, []);

  const col = frame % COLS;
  const row = Math.floor(frame / COLS);

  return (
    <View style={[styles.clip, { height: size, width: size }]}>
      <RNImage
        source={KNOWLEDGE_FARM_ASSETS.celebration_harvest_sprite}
        style={{
          height: size * ROWS,
          transform: [{ translateX: -col * size }, { translateY: -row * size }],
          width: size * COLS,
        }}
      />
    </View>
  );
}

export default function HarvestCelebration({ size = 196 }) {
  const [useSprite, setUseSprite] = useState(false);

  if (useSprite) return <SpriteCelebration size={size} />;

  return (
    <Image
      accessibilityLabel="Harvest celebration"
      autoplay
      contentFit="contain"
      onError={() => setUseSprite(true)}
      source={KNOWLEDGE_FARM_ASSETS.celebration_harvest_webp}
      style={{ height: size, width: size }}
    />
  );
}

const styles = StyleSheet.create({
  clip: { overflow: 'hidden' },
});
