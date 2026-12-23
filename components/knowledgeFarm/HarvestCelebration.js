import React, { useEffect, useMemo, useRef } from 'react';
import { Animated, Easing, StyleSheet, View } from 'react-native';

import FarmImage from './FarmImage';
import { KNOWLEDGE_FARM_ASSETS } from '../../utils/knowledgeFarmAssets';

const CONFETTI_COLORS = ['#FF6A00', '#FF8A1F', '#1F9D62', '#FFD166', '#F07167', '#4D96FF'];

function ConfettiPiece({ color, delay, drift, left, size, spin }) {
  const progress = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    progress.setValue(0);
    const animation = Animated.timing(progress, {
      delay,
      duration: 1100,
      easing: Easing.out(Easing.quad),
      toValue: 1,
      useNativeDriver: true,
    });
    animation.start();
    return () => animation.stop();
  }, [delay, progress]);

  const translateY = progress.interpolate({
    inputRange: [0, 1],
    outputRange: [-8, size * 0.72],
  });
  const translateX = progress.interpolate({
    inputRange: [0, 1],
    outputRange: [0, drift],
  });
  const rotate = progress.interpolate({
    inputRange: [0, 1],
    outputRange: ['0deg', `${spin}deg`],
  });
  const opacity = progress.interpolate({
    inputRange: [0, 0.12, 0.78, 1],
    outputRange: [0, 1, 1, 0],
  });

  return (
    <Animated.View
      pointerEvents="none"
      style={[
        styles.confetti,
        {
          backgroundColor: color,
          left,
          opacity,
          transform: [{ translateY }, { translateX }, { rotate }],
        },
      ]}
    />
  );
}

export default function HarvestCelebration({ size = 196 }) {
  const bounce = useRef(new Animated.Value(0)).current;
  const pieces = useMemo(
    () => Array.from({ length: 16 }, (_, index) => ({
      color: CONFETTI_COLORS[index % CONFETTI_COLORS.length],
      delay: (index * 36) % 240,
      drift: ((index % 5) - 2) * 14,
      key: `confetti-${index}`,
      left: 10 + ((index * 29) % Math.max(24, size - 28)),
      spin: 80 + ((index * 37) % 220),
    })),
    [size],
  );

  useEffect(() => {
    bounce.setValue(0);
    const animation = Animated.spring(bounce, {
      damping: 7,
      mass: 0.7,
      stiffness: 170,
      toValue: 1,
      useNativeDriver: true,
    });
    animation.start();
    return () => animation.stop();
  }, [bounce]);

  const scale = bounce.interpolate({
    inputRange: [0, 0.62, 1],
    outputRange: [0.7, 1.12, 1],
  });
  const translateY = bounce.interpolate({
    inputRange: [0, 0.62, 1],
    outputRange: [18, -12, 0],
  });

  return (
    <View
      accessibilityLabel="수확 축하"
      style={[styles.stage, { height: size, width: size }]}
    >
      {pieces.map((piece) => (
        <ConfettiPiece
          color={piece.color}
          delay={piece.delay}
          drift={piece.drift}
          key={piece.key}
          left={piece.left}
          size={size}
          spin={piece.spin}
        />
      ))}
      <Animated.View style={{ transform: [{ translateY }, { scale }] }}>
        <FarmImage
          accessibilityLabel="수확한 오렌지 나무"
          size={Math.round(size * 0.74)}
          source={KNOWLEDGE_FARM_ASSETS.crop_stage_4_harvest_orange}
        />
      </Animated.View>
    </View>
  );
}

const styles = StyleSheet.create({
  confetti: {
    borderRadius: 2,
    height: 10,
    position: 'absolute',
    top: 8,
    width: 6,
  },
  stage: {
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
  },
});
