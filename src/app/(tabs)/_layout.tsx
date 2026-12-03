import React, { useEffect } from 'react';
import { Platform, Pressable, StyleSheet, Text, View } from 'react-native';
import { Slot, router, usePathname } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { Colors, FontFamily, MAX_MOBILE_WIDTH, Spacing } from '@/theme/tokens';
import { useAppStore } from '@/store/useAppStore';

const NAV_ITEMS = [
  {
    key: 'home',
    route: '/(tabs)/home',
    match: '/home',
    label: 'Home',
    icon: 'home-outline' as const,
    activeIcon: 'home' as const,
  },
  {
    key: 'explore',
    route: '/(tabs)/explore',
    match: '/explore',
    label: 'Explore',
    icon: 'compass-outline' as const,
    activeIcon: 'compass' as const,
  },
  {
    key: 'sell',
    route: '/(tabs)/sell',
    match: '/sell',
    label: 'Sell',
    icon: 'add' as const,
    activeIcon: 'add' as const,
    isCenter: true,
  },
  {
    key: 'activity',
    route: '/(tabs)/activity',
    match: '/activity',
    label: 'My Activity',
    icon: 'swap-horizontal-outline' as const,
    activeIcon: 'swap-horizontal' as const,
  },
  {
    key: 'profile',
    route: '/(tabs)/profile',
    match: '/profile',
    label: 'Profile',
    icon: 'person-outline' as const,
    activeIcon: 'person' as const,
  },
];

export default function TabsLayout() {
  const currentUserId = useAppStore((s) => s.currentUserId);
  const pathname = usePathname();

  useEffect(() => {
    if (!currentUserId) {
      router.replace('/(auth)/login');
    }
  }, [currentUserId]);

  if (!currentUserId) {
    return null;
  }

  return (
    <View style={styles.outer}>
      <View style={styles.frame}>
        <View style={styles.content}>
          <Slot />
        </View>

        <View style={styles.tabBar}>
          {NAV_ITEMS.map((item) => {
            const active = pathname === item.match || pathname.endsWith(item.match);

            if (item.isCenter) {
              return (
                <Pressable
                  key={item.key}
                  onPress={() => router.replace(item.route as never)}
                  style={styles.tabItem}
                  accessibilityRole="button"
                  accessibilityLabel={item.label}
                >
                  <View style={styles.sellFab}>
                    <Ionicons name="add" size={26} color={Colors.white} />
                  </View>
                  <Text
                    style={[
                      styles.tabLabel,
                      {
                        color: active ? Colors.primary : Colors.deepTeal,
                        fontFamily: FontFamily.bodySemiBold,
                      },
                    ]}
                  >
                    {item.label}
                  </Text>
                </Pressable>
              );
            }

            return (
              <Pressable
                key={item.key}
                onPress={() => router.replace(item.route as never)}
                style={styles.tabItem}
                accessibilityRole="button"
                accessibilityLabel={item.label}
              >
                <Ionicons
                  name={active ? item.activeIcon : item.icon}
                  size={22}
                  color={active ? Colors.primary : Colors.textSecondary}
                />
                <Text
                  style={[
                    styles.tabLabel,
                    { color: active ? Colors.primary : Colors.textSecondary },
                  ]}
                  numberOfLines={1}
                >
                  {item.label}
                </Text>
              </Pressable>
            );
          })}
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  outer: {
    flex: 1,
    backgroundColor: Platform.OS === 'web' ? '#EDF2F0' : Colors.background,
    alignItems: 'center',
  },
  frame: {
    flex: 1,
    width: '100%',
    maxWidth: MAX_MOBILE_WIDTH,
    backgroundColor: Colors.background,
  },
  content: {
    flex: 1,
  },
  tabBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-around',
    backgroundColor: Colors.surface,
    borderTopWidth: 1,
    borderTopColor: Colors.border,
    height: Platform.OS === 'ios' ? 80 : 64,
    paddingBottom: Platform.OS === 'ios' ? 18 : Spacing.xs,
    paddingTop: 6,
  },
  tabItem: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 2,
  },
  tabLabel: {
    fontFamily: FontFamily.bodyMedium,
    fontSize: 11,
  },
  sellFab: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: Colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: -22,
    borderWidth: 3.5,
    borderColor: Colors.surface,
    shadowColor: '#17434A',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.2,
    shadowRadius: 8,
    elevation: 5,
  },
});
