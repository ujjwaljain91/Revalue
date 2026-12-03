import React, { useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { router } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { MobileShell } from '@/components/Layout';
import { PrimaryButton } from '@/components/Buttons';
import { RevalueLogo } from '@/components/RevalueLogo';
import { Colors, FontFamily, Radius, Shadows, Spacing } from '@/theme/tokens';
import { useAppStore } from '@/store/useAppStore';

const SLIDES = [
  {
    key: 'discover',
    badge: 'Discover Value',
    headline: 'Find what you need.',
    description:
      'Discover affordable textbooks, electronics, cycles, and hostel essentials right inside your student community.',
    icon: 'search' as const,
    bg: Colors.lightGreen,
    color: Colors.primary,
    highlights: [
      { icon: 'book-outline' as const, label: 'Textbooks ₹180', tone: Colors.lightGreen, text: Colors.primaryDark },
      { icon: 'calculator-outline' as const, label: 'Borrow Gear', tone: Colors.lightBlue, text: Colors.secondaryDark },
      { icon: 'bulb-outline' as const, label: 'Free Items', tone: Colors.lightYellow, text: '#9C6300' },
    ],
  },
  {
    key: 'share',
    badge: 'Share More',
    headline: 'Your unused items have value.',
    description:
      'Sell, lend, swap or give away items that someone else on campus might need today.',
    icon: 'people' as const,
    bg: Colors.lightBlue,
    color: Colors.secondary,
    highlights: [
      { icon: 'pricetag-outline' as const, label: 'Sell', tone: Colors.lightGreen, text: Colors.primaryDark },
      { icon: 'time-outline' as const, label: 'Lend', tone: Colors.lightBlue, text: Colors.secondaryDark },
      { icon: 'repeat-outline' as const, label: 'Swap', tone: Colors.lightYellow, text: '#9C6300' },
    ],
  },
  {
    key: 'habit',
    badge: 'Keep Things Moving',
    headline: 'Make sharing a habit.',
    description:
      'Borrow instead of buying, reuse more, and build a trusted, sustainable campus community.',
    icon: 'sync' as const,
    bg: Colors.lightYellow,
    color: '#B87600',
    highlights: [
      { icon: 'shield-checkmark-outline' as const, label: 'Verified Peers', tone: Colors.lightGreen, text: Colors.primaryDark },
      { icon: 'location-outline' as const, label: 'Campus Meetups', tone: Colors.lightBlue, text: Colors.secondaryDark },
      { icon: 'leaf-outline' as const, label: 'Zero Waste', tone: Colors.lightYellow, text: '#9C6300' },
    ],
  },
];

export default function OnboardingScreen() {
  const [step, setStep] = useState(0);
  const completeOnboarding = useAppStore((s) => s.completeOnboarding);
  const slide = SLIDES[step];

  const finish = () => {
    completeOnboarding();
    router.replace('/(auth)/login');
  };

  return (
    <MobileShell showDemoBanner={false} edges={['top', 'bottom']}>
      <View style={styles.container}>
        <View style={styles.topBar}>
          <RevalueLogo size={32} wordmarkSize={18} />
          <Pressable onPress={finish} hitSlop={8} style={styles.skipBtn}>
            <Text style={styles.skipText}>Skip</Text>
          </Pressable>
        </View>

        <View style={styles.center}>
          <View style={[styles.outerHalo, { backgroundColor: slide.bg }]}>
            <View style={styles.innerMedallion}>
              <Ionicons name={slide.icon} size={64} color={slide.color} />
            </View>
          </View>

          <View style={styles.highlightsRow}>
            {slide.highlights.map((h) => (
              <View key={h.label} style={[styles.highlightChip, { backgroundColor: h.tone }]}>
                <Ionicons name={h.icon} size={13} color={h.text} />
                <Text style={[styles.highlightText, { color: h.text }]}>{h.label}</Text>
              </View>
            ))}
          </View>
        </View>

        <View style={styles.bottomCard}>
          <View style={[styles.pill, { backgroundColor: slide.bg }]}>
            <Text style={[styles.pillText, { color: slide.color }]}>
              {slide.badge}
            </Text>
          </View>
          <Text style={styles.headline}>{slide.headline}</Text>
          <Text style={styles.description}>{slide.description}</Text>

          <View style={styles.dotsRow}>
            {SLIDES.map((s, idx) => (
              <View
                key={s.key}
                style={[
                  styles.dot,
                  idx === step ? styles.dotActive : styles.dotInactive,
                ]}
              />
            ))}
          </View>

          <View style={styles.btnRow}>
            {step > 0 && (
              <PrimaryButton
                title="Back"
                variant="outline"
                onPress={() => setStep(step - 1)}
                style={{ flex: 1 }}
              />
            )}
            <PrimaryButton
              title={step < SLIDES.length - 1 ? 'Next' : 'Get Started'}
              onPress={() => {
                if (step < SLIDES.length - 1) {
                  setStep(step + 1);
                } else {
                  finish();
                }
              }}
              style={{ flex: 2 }}
            />
          </View>
        </View>
      </View>
    </MobileShell>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'space-between',
    backgroundColor: Colors.background,
  },
  topBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: Spacing.xl,
    paddingTop: Spacing.lg,
  },
  skipBtn: {
    backgroundColor: Colors.surface,
    borderWidth: 1,
    borderColor: Colors.border,
    paddingHorizontal: 14,
    paddingVertical: 6,
    borderRadius: Radius.pill,
  },
  skipText: {
    fontFamily: FontFamily.bodySemiBold,
    fontSize: 13,
    color: Colors.textSecondary,
  },
  center: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: Spacing.xl,
    gap: Spacing.lg,
  },
  outerHalo: {
    width: 196,
    height: 196,
    borderRadius: 98,
    alignItems: 'center',
    justifyContent: 'center',
  },
  innerMedallion: {
    width: 132,
    height: 132,
    borderRadius: 66,
    backgroundColor: Colors.surface,
    alignItems: 'center',
    justifyContent: 'center',
    ...Shadows.elevated,
  },
  highlightsRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'center',
    gap: 8,
  },
  highlightChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: Radius.pill,
  },
  highlightText: {
    fontFamily: FontFamily.bodySemiBold,
    fontSize: 11.5,
  },
  bottomCard: {
    backgroundColor: Colors.surface,
    borderTopLeftRadius: 28,
    borderTopRightRadius: 28,
    borderTopWidth: 1,
    borderColor: Colors.border,
    padding: Spacing.xxl,
    paddingBottom: Spacing.xxxl,
    ...Shadows.elevated,
  },
  pill: {
    alignSelf: 'flex-start',
    paddingHorizontal: 12,
    paddingVertical: 5,
    borderRadius: Radius.pill,
    marginBottom: Spacing.sm,
  },
  pillText: {
    fontFamily: FontFamily.bodySemiBold,
    fontSize: 12,
  },
  headline: {
    fontFamily: FontFamily.headingExtraBold,
    fontSize: 25,
    lineHeight: 31,
    color: Colors.deepTeal,
    marginBottom: Spacing.sm,
  },
  description: {
    fontFamily: FontFamily.body,
    fontSize: 14.5,
    lineHeight: 21,
    color: Colors.textSecondary,
    marginBottom: Spacing.xl,
  },
  dotsRow: {
    flexDirection: 'row',
    gap: 8,
    marginBottom: Spacing.lg,
  },
  dot: {
    height: 7,
    borderRadius: 4,
  },
  dotActive: {
    width: 28,
    backgroundColor: Colors.primary,
  },
  dotInactive: {
    width: 8,
    backgroundColor: Colors.border,
  },
  btnRow: {
    flexDirection: 'row',
    gap: Spacing.md,
  },
});
