import React, { useEffect, useState } from 'react';
import { ActivityIndicator, Animated, StyleSheet, View } from 'react-native';
import { router } from 'expo-router';
import { RevalueMark } from '@/components/RevalueLogo';
import { MobileShell } from '@/components/Layout';
import { Colors, Shadows } from '@/theme/tokens';
import { useAppStore } from '@/store/useAppStore';

export default function SplashScreen() {
  const currentUserId = useAppStore((s) => s.currentUserId);

  const [fadeAnim] = useState(() => new Animated.Value(0));
  const [scaleAnim] = useState(() => new Animated.Value(0.9));

  useEffect(() => {
    Animated.parallel([
      Animated.timing(fadeAnim, {
        toValue: 1,
        duration: 450,
        useNativeDriver: true,
      }),
      Animated.spring(scaleAnim, {
        toValue: 1,
        friction: 7,
        useNativeDriver: true,
      }),
    ]).start();

    const timer = setTimeout(() => {
      if (currentUserId) {
        router.replace('/(tabs)/home');
      } else {
        router.replace('/onboarding');
      }
    }, 1150);

    return () => clearTimeout(timer);
  }, [currentUserId, fadeAnim, scaleAnim]);

  return (
    <MobileShell showDemoBanner={false} edges={['top', 'bottom']}>
      <View style={styles.container}>
        <View style={styles.ringOuter} />

        <Animated.View
          style={{
            opacity: fadeAnim,
            transform: [{ scale: scaleAnim }],
            alignItems: 'center',
            justifyContent: 'center',
          }}
        >
          <View style={styles.logoCircle}>
            <RevalueMark size={92} />
          </View>
        </Animated.View>

        <View style={styles.loaderWrap}>
          <ActivityIndicator size="small" color={Colors.primary} />
        </View>
      </View>
    </MobileShell>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: Colors.background,
    overflow: 'hidden',
    position: 'relative',
  },
  ringOuter: {
    position: 'absolute',
    width: 240,
    height: 240,
    borderRadius: 120,
    backgroundColor: Colors.lightGreen,
    opacity: 0.75,
  },
  logoCircle: {
    width: 156,
    height: 156,
    borderRadius: 78,
    backgroundColor: Colors.surface,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: Colors.border,
    ...Shadows.elevated,
  },
  loaderWrap: {
    position: 'absolute',
    bottom: 48,
  },
});
