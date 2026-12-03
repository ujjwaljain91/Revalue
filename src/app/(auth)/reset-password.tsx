import React, { useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { router } from 'expo-router';
import { AppHeader, MobileShell } from '@/components/Layout';
import { PasswordInput } from '@/components/Inputs';
import { PrimaryButton } from '@/components/Buttons';
import { Colors, FontFamily, Radius, Spacing } from '@/theme/tokens';
import { useAppStore } from '@/store/useAppStore';

export default function ResetPasswordScreen() {
  const resetPassword = useAppStore((s) => s.resetPassword);
  const [password, setPassword] = useState('');
  const [confirm, setConfirm] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [done, setDone] = useState(false);

  const handleSave = () => {
    setError(null);
    if (password.length < 8) {
      setError('Password must be at least 8 characters.');
      return;
    }
    if (password !== confirm) {
      setError('Passwords do not match.');
      return;
    }
    const res = resetPassword(password);
    if (!res.ok) {
      setError(res.error ?? 'Could not reset password.');
      return;
    }
    setDone(true);
  };

  return (
    <MobileShell edges={['top', 'bottom']}>
      <AppHeader title="Reset Password" showBack />
      <View style={styles.container}>
        {done ? (
          <View style={styles.successBox}>
            <Text style={styles.title}>Password updated</Text>
            <Text style={styles.desc}>
              Your password has been reset. You can now log in with your new password.
            </Text>
            <PrimaryButton
              title="Return to login"
              onPress={() => router.replace('/(auth)/login')}
            />
          </View>
        ) : (
          <>
            <Text style={styles.title}>Choose a new password</Text>
            <PasswordInput
              label="New password"
              placeholder="Minimum 8 characters"
              value={password}
              onChangeText={setPassword}
            />
            <PasswordInput
              label="Confirm password"
              placeholder="Re-enter new password"
              value={confirm}
              onChangeText={setConfirm}
              error={error ?? undefined}
            />
            <PrimaryButton title="Update password" onPress={handleSave} />
          </>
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
    fontSize: 20,
    color: Colors.deepTeal,
    marginBottom: Spacing.md,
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
    padding: Spacing.xl,
  },
});
