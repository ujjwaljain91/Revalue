import React, { useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { router } from 'expo-router';
import { AppHeader, MobileShell } from '@/components/Layout';
import { AppTextInput } from '@/components/Inputs';
import { PrimaryButton } from '@/components/Buttons';
import { Colors, FontFamily, Radius, Spacing } from '@/theme/tokens';
import { useAppStore } from '@/store/useAppStore';

export default function ForgotPasswordScreen() {
  const requestPasswordReset = useAppStore((s) => s.requestPasswordReset);
  const [email, setEmail] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [sent, setSent] = useState(false);

  const handleSend = () => {
    setError(null);
    if (!email.includes('@')) {
      setError('Enter a valid email address.');
      return;
    }
    const res = requestPasswordReset(email);
    if (!res.ok) {
      setError(res.error ?? 'Could not send reset link.');
      return;
    }
    setSent(true);
  };

  return (
    <MobileShell edges={['top', 'bottom']}>
      <AppHeader title="Forgot Password" showBack />
      <View style={styles.container}>
        <Text style={styles.title}>Reset your password</Text>
        <Text style={styles.desc}>
          Enter your registered email address and we will prepare a password reset link.
        </Text>

        <AppTextInput
          label="Email address"
          placeholder="you@college.edu"
          keyboardType="email-address"
          autoCapitalize="none"
          value={email}
          onChangeText={setEmail}
          error={error ?? undefined}
        />

        {sent ? (
          <View style={styles.successBox}>
            <Text style={styles.successTitle}>Reset link ready</Text>
            <Text style={styles.successDesc}>
              In demo mode, you can proceed directly to set a new password or resend.
            </Text>
            <View style={{ flexDirection: 'row', gap: Spacing.sm, marginTop: Spacing.md }}>
              <PrimaryButton
                title="Set new password"
                onPress={() => router.push('/(auth)/reset-password')}
                size="md"
                style={{ flex: 1 }}
              />
              <PrimaryButton
                title="Resend"
                onPress={handleSend}
                variant="outline"
                size="md"
              />
            </View>
          </View>
        ) : (
          <PrimaryButton title="Send reset link" onPress={handleSend} />
        )}
      </View>
    </MobileShell>
  );
}

const styles = StyleSheet.create({
  container: {
    padding: Spacing.xl,
  },
  title: {
    fontFamily: FontFamily.headingBold,
    fontSize: 22,
    color: Colors.deepTeal,
    marginBottom: 6,
  },
  desc: {
    fontFamily: FontFamily.body,
    fontSize: 14,
    color: Colors.textSecondary,
    lineHeight: 20,
    marginBottom: Spacing.xl,
  },
  successBox: {
    backgroundColor: Colors.lightGreen,
    borderRadius: Radius.lg,
    padding: Spacing.lg,
    marginTop: Spacing.md,
  },
  successTitle: {
    fontFamily: FontFamily.headingSemiBold,
    fontSize: 15,
    color: Colors.primaryDark,
  },
  successDesc: {
    fontFamily: FontFamily.body,
    fontSize: 13,
    color: Colors.textSecondary,
    marginTop: 4,
    lineHeight: 18,
  },
});
