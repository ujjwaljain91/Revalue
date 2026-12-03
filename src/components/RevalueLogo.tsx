import React from 'react';
import { Image, StyleSheet, Text, View, ViewStyle } from 'react-native';
import { Colors, FontFamily } from '@/theme/tokens';

const REVALUE_LOGO_ASSET = require('../../assets/revalue-logo.png');

interface RevalueLogoProps {
  size?: number;
  showWordmark?: boolean;
  showTagline?: boolean;
  wordmarkSize?: number;
  style?: ViewStyle;
}

/**
 * Official Revalue brand mark using the uploaded logo asset
 * (tightly cropped, transparent background, original aspect ratio preserved).
 */
export function RevalueMark({ size = 44 }: { size?: number }) {
  return (
    <Image
      source={REVALUE_LOGO_ASSET}
      style={{ width: size, height: size }}
      resizeMode="contain"
      accessibilityLabel="Revalue logo"
    />
  );
}

export function RevalueLogo({
  size = 40,
  showWordmark = true,
  showTagline = false,
  wordmarkSize = 22,
  style,
}: RevalueLogoProps) {
  return (
    <View style={[styles.container, style]}>
      <View style={styles.row}>
        <RevalueMark size={size} />
        {showWordmark && (
          <Text
            style={[
              styles.wordmark,
              { fontSize: wordmarkSize, lineHeight: wordmarkSize * 1.2 },
            ]}
          >
            Re<Text style={styles.wordmarkAccent}>value</Text>
          </Text>
        )}
      </View>
      {showTagline && (
        <Text style={styles.tagline}>Give things a second life.</Text>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  wordmark: {
    fontFamily: FontFamily.headingExtraBold,
    color: Colors.deepTeal,
    letterSpacing: -0.5,
  },
  wordmarkAccent: {
    color: Colors.primary,
  },
  tagline: {
    marginTop: 6,
    fontFamily: FontFamily.bodyMedium,
    fontSize: 13,
    color: Colors.textSecondary,
  },
});
