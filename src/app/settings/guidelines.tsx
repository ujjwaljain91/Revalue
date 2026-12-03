import React from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { AppHeader, MobileShell } from '@/components/Layout';
import { Colors, FontFamily, Radius, Spacing } from '@/theme/tokens';

export default function GuidelinesScreen() {
  return (
    <MobileShell edges={['top', 'bottom']}>
      <AppHeader title="Community Guidelines" showBack />
      <ScrollView contentContainerStyle={styles.scroll}>
        <View style={styles.card}>
          <Text style={styles.title}>Safe Campus Meetups</Text>
          <Text style={styles.body}>
            • Always meet in well-lit, public campus locations (Central Library, Cafeteria, Hostel Reception).{'\n'}
            • Inspect the product thoroughly before confirming handover.{'\n'}
            • Confirm price, borrowing duration, or swap terms clearly in chat first.{'\n'}
            • Never share OTPs, passwords, or financial credentials.
          </Text>
        </View>

        <View style={styles.card}>
          <Text style={styles.title}>Prohibited Items</Text>
          <Text style={styles.body}>
            Revalue strictly prohibits weapons, alcohol, tobacco/vapes, illegal substances, counterfeit goods, and stolen property. Violations result in listing removal and account suspension.
          </Text>
        </View>

        <View style={styles.card}>
          <Text style={styles.title}>Direct Peer-to-Peer Responsibility</Text>
          <Text style={styles.body}>
            Revalue facilitates discovery and agreement within your student community. Any payment or refundable deposit is handled directly between students. Revalue does not guarantee individual transactions.
          </Text>
        </View>
      </ScrollView>
    </MobileShell>
  );
}

const styles = StyleSheet.create({
  scroll: {
    padding: Spacing.lg,
    gap: Spacing.md,
  },
  card: {
    backgroundColor: Colors.surface,
    borderRadius: Radius.lg,
    borderWidth: 1,
    borderColor: Colors.border,
    padding: Spacing.lg,
    gap: Spacing.sm,
  },
  title: {
    fontFamily: FontFamily.headingBold,
    fontSize: 16,
    color: Colors.deepTeal,
  },
  body: {
    fontFamily: FontFamily.body,
    fontSize: 14,
    color: Colors.textSecondary,
    lineHeight: 21,
  },
});
