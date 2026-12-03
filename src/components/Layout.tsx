import React from 'react';
import {
  Platform,
  Pressable,
  StyleSheet,
  Text,
  View,
  ViewStyle,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { Colors, FontFamily, MAX_MOBILE_WIDTH, Spacing } from '@/theme/tokens';

/**
 * Mobile-first viewport container.
 * On desktop web browsers, constrains content to a clean 480px mobile frame.
 * On mobile web & native devices, fills the full screen width.
 */
export function MobileShell({
  children,
  style,
  edges = ['top'],
}: {
  children: React.ReactNode;
  style?: ViewStyle;
  showDemoBanner?: boolean;
  edges?: ('top' | 'bottom' | 'left' | 'right')[];
}) {
  const Container = Platform.OS === 'web' ? View : SafeAreaView;
  return (
    <View style={styles.outerWrapper}>
      <Container
        {...(Platform.OS === 'web' ? {} : { edges })}
        style={[styles.innerFrame, style]}
      >
        {children}
      </Container>
    </View>
  );
}

export function AppHeader({
  title,
  subtitle,
  showBack = false,
  onBack,
  rightAction,
}: {
  title: string;
  subtitle?: string;
  showBack?: boolean;
  onBack?: () => void;
  rightAction?: React.ReactNode;
}) {
  return (
    <View style={styles.header}>
      <View style={styles.headerLeft}>
        {showBack && (
          <Pressable
            onPress={onBack ?? (() => router.back())}
            style={styles.backBtn}
            hitSlop={8}
            accessibilityLabel="Go back"
          >
            <Ionicons name="arrow-back" size={22} color={Colors.deepTeal} />
          </Pressable>
        )}
        <View style={{ flex: 1 }}>
          <Text style={styles.headerTitle} numberOfLines={1}>
            {title}
          </Text>
          {subtitle ? (
            <Text style={styles.headerSubtitle} numberOfLines={1}>
              {subtitle}
            </Text>
          ) : null}
        </View>
      </View>
      {rightAction ? <View style={styles.headerRight}>{rightAction}</View> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  outerWrapper: {
    flex: 1,
    backgroundColor: Platform.OS === 'web' ? '#EDF2F0' : Colors.background,
    alignItems: 'center',
  },
  innerFrame: {
    flex: 1,
    width: '100%',
    maxWidth: MAX_MOBILE_WIDTH,
    backgroundColor: Colors.background,
    ...(Platform.OS === 'web'
      ? {
          borderLeftWidth: 1,
          borderRightWidth: 1,
          borderColor: Colors.border,
        }
      : {}),
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: Spacing.lg,
    paddingVertical: Spacing.md,
    backgroundColor: Colors.surface,
    borderBottomWidth: 1,
    borderBottomColor: Colors.border,
    minHeight: 58,
  },
  headerLeft: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
  },
  backBtn: {
    width: 36,
    height: 36,
    borderRadius: 18,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: Colors.surfaceMuted,
  },
  headerTitle: {
    fontFamily: FontFamily.headingBold,
    fontSize: 18,
    color: Colors.deepTeal,
  },
  headerSubtitle: {
    fontFamily: FontFamily.body,
    fontSize: 12,
    color: Colors.textSecondary,
    marginTop: 1,
  },
  headerRight: {
    marginLeft: Spacing.sm,
  },
});
