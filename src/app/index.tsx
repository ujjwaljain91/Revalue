import React, { useEffect, useState } from 'react';
import { ActivityIndicator, Animated, StyleSheet, Text, View } from 'react-native';
import { router } from 'expo-router';
import { RevalueLogo } from '@/components/RevalueLogo';
import { MobileShell } from '@/components/Layout';
import { Colors, FontFamily, Radius, Shadows, Spacing } from '@/theme/tokens';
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
        <View style={styles.ringInner} />

        <Animated.View
          style={{
            opacity: fadeAnim,
            transform: [{ scale: scaleAnim }],
            alignItems: 'center',
          }}
        >
          <View style={styles.logoCard}>
            <RevalueLogo size={64} wordmarkSize={32} showWordmark showTagline />
          </View>

          <View style={styles.pill}>
            <Text style={styles.pillText}>Student Community Marketplace</Text>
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
    padding: Spacing.xxl,
    overflow: 'hidden',
    position: 'relative',
  },
  ringOuter: {
    position: 'absolute',
    width: 380,
    height: 380,
    borderRadius: 190,
    backgroundColor: Colors.lightGreen,
    opacity: 0.7,
  },
  ringInner: {
    position: 'absolute',
    width: 260,
    height: 260,
    borderRadius: 130,
    backgroundColor: Colors.lightBlue,
    opacity: 0.55,
  },
  logoCard: {
    backgroundColor: Colors.surface,
    paddingHorizontal: Spacing.xxl,
    paddingVertical: Spacing.xl,
    borderRadius: Radius.xl,
    borderWidth: 1,
    borderColor: Colors.border,
    ...Shadows.elevated,
  },
  pill: {
    marginTop: Spacing.lg,
    backgroundColor: Colors.deepTeal,
    paddingHorizontal: 14,
    paddingVertical: 6,
    borderRadius: Radius.pill,
  },
  pillText: {
    fontFamily: FontFamily.bodySemiBold,
    fontSize: 12,
    color: Colors.white,
  },
  loaderWrap: {
    position: 'absolute',
    bottom: 48,
  },
});
