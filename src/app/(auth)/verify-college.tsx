import React, { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { router } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { AppHeader, MobileShell } from '@/components/Layout';
import { AppTextInput } from '@/components/Inputs';
import { PrimaryButton } from '@/components/Buttons';
import { VerificationBadge } from '@/components/Badges';
import { Colors, FontFamily, Radius, Spacing } from '@/theme/tokens';
import { useAppStore, useCurrentUser } from '@/store/useAppStore';

export default function VerifyCollegeScreen() {
  const user = useCurrentUser();
  const submitVerification = useAppStore((s) => s.submitVerification);
  const [method, setMethod] = useState<'institutional_email' | 'invite_code' | 'manual_review'>(
    'institutional_email'
  );
  const [inviteCode, setInviteCode] = useState('');
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = () => {
    submitVerification(method, inviteCode);
    setSubmitted(true);
  };

  return (
    <MobileShell edges={['top', 'bottom']}>
      <AppHeader title="Student Verification" showBack />
      <ScrollView contentContainerStyle={styles.scroll}>
        <View style={styles.statusCard}>
          <Text style={styles.statusLabel}>Current verification status</Text>
          <VerificationBadge status={user?.verificationStatus ?? 'unverified'} />
          <Text style={styles.statusDesc}>
            Verified students earn a trust badge on listings and chats. We never claim you are verified until your verification succeeds.
          </Text>
        </View>

        <Text style={styles.sectionTitle}>Choose verification method</Text>

        <Pressable
          onPress={() => setMethod('institutional_email')}
          style={[styles.methodCard, method === 'institutional_email' && styles.methodActive]}
        >
          <Ionicons name="school-outline" size={22} color={Colors.primary} />
          <View style={{ flex: 1 }}>
            <Text style={styles.methodTitle}>Institutional email</Text>
            <Text style={styles.methodDesc}>
              Verify using your recognised campus domain ({user?.email ?? 'college email'}).
            </Text>
          </View>
        </Pressable>

        <Pressable
          onPress={() => setMethod('invite_code')}
          style={[styles.methodCard, method === 'invite_code' && styles.methodActive]}
        >
          <Ionicons name="key-outline" size={22} color={Colors.secondary} />
          <View style={{ flex: 1 }}>
            <Text style={styles.methodTitle}>Campus invite code</Text>
            <Text style={styles.methodDesc}>
              Enter an official campus ambassador code (Demo code: REVALUE2026).
            </Text>
          </View>
        </Pressable>

        <Pressable
          onPress={() => setMethod('manual_review')}
          style={[styles.methodCard, method === 'manual_review' && styles.methodActive]}
        >
          <Ionicons name="shield-checkmark-outline" size={22} color={Colors.deepTeal} />
          <View style={{ flex: 1 }}>
            <Text style={styles.methodTitle}>Moderator approval</Text>
            <Text style={styles.methodDesc}>
              Request manual review by your campus admin team.
            </Text>
          </View>
        </Pressable>

        {method === 'invite_code' && (
          <AppTextInput
            label="Invite code"
            placeholder="e.g. REVALUE2026"
            autoCapitalize="characters"
            value={inviteCode}
            onChangeText={setInviteCode}
          />
        )}

        <PrimaryButton
          title={submitted ? 'Request submitted' : 'Submit for verification'}
          onPress={handleSubmit}
          disabled={submitted}
          style={{ marginTop: Spacing.sm }}
        />

        <PrimaryButton
          title="Continue to profile setup"
          variant="outline"
          onPress={() => router.replace('/(auth)/complete-profile')}
          style={{ marginTop: Spacing.md }}
        />
      </ScrollView>
    </MobileShell>
  );
}

const styles = StyleSheet.create({
  scroll: {
    padding: Spacing.xl,
    paddingBottom: Spacing.section,
  },
  statusCard: {
    backgroundColor: Colors.surface,
    borderRadius: Radius.lg,
    borderWidth: 1,
    borderColor: Colors.border,
    padding: Spacing.lg,
    gap: Spacing.sm,
    marginBottom: Spacing.xl,
  },
  statusLabel: {
    fontFamily: FontFamily.bodySemiBold,
    fontSize: 13,
    color: Colors.textSecondary,
  },
  statusDesc: {
    fontFamily: FontFamily.body,
    fontSize: 13,
    color: Colors.textSecondary,
    lineHeight: 19,
  },
  sectionTitle: {
    fontFamily: FontFamily.headingBold,
    fontSize: 16,
    color: Colors.deepTeal,
    marginBottom: Spacing.md,
  },
  methodCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.md,
    backgroundColor: Colors.surface,
    borderWidth: 1.25,
    borderColor: Colors.border,
    borderRadius: Radius.lg,
    padding: Spacing.lg,
    marginBottom: Spacing.md,
  },
  methodActive: {
    borderColor: Colors.primary,
    backgroundColor: Colors.lightGreen,
  },
  methodTitle: {
    fontFamily: FontFamily.headingSemiBold,
    fontSize: 14.5,
    color: Colors.deepTeal,
  },
  methodDesc: {
    fontFamily: FontFamily.body,
    fontSize: 12.5,
    color: Colors.textSecondary,
    marginTop: 2,
    lineHeight: 18,
  },
});
