import React, { useState } from 'react';
import {
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { Link, router } from 'expo-router';
import { useForm, Controller } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Ionicons } from '@expo/vector-icons';
import { MobileShell } from '@/components/Layout';
import { RevalueLogo } from '@/components/RevalueLogo';
import { AppTextInput, PasswordInput } from '@/components/Inputs';
import { PrimaryButton } from '@/components/Buttons';
import { Colors, FontFamily, Radius, Shadows, Spacing } from '@/theme/tokens';
import { useAppStore } from '@/store/useAppStore';

const loginSchema = z.object({
  email: z.string().email('Enter a valid email address'),
  password: z.string().min(6, 'Password must be at least 6 characters'),
});

type LoginForm = z.infer<typeof loginSchema>;

export default function LoginScreen() {
  const login = useAppStore((s) => s.login);
  const loginDemo = useAppStore((s) => s.loginDemo);
  const [rememberMe, setRememberMe] = useState(true);
  const [serverError, setServerError] = useState<string | null>(null);

  const {
    control,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<LoginForm>({
    resolver: zodResolver(loginSchema),
    defaultValues: { email: '', password: '' },
  });

  const onSubmit = async (values: LoginForm) => {
    setServerError(null);
    const res = await login(values.email, values.password);
    if (!res.ok) {
      setServerError(res.error ?? 'Unable to sign in.');
      return;
    }
    router.replace('/(tabs)/home');
  };

  return (
    <MobileShell edges={['top', 'bottom']}>
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        style={{ flex: 1 }}
      >
        <ScrollView
          contentContainerStyle={styles.scroll}
          keyboardShouldPersistTaps="handled"
        >
          {/* Branded Hero Header */}
          <View style={styles.heroCard}>
            <RevalueLogo size={52} wordmarkSize={26} showTagline />
            <Pressable
              onPress={() => router.push('/onboarding')}
              style={styles.tourPill}
            >
              <Ionicons name="sparkles-outline" size={14} color={Colors.secondaryDark} />
              <Text style={styles.tourText}>View 3-step intro</Text>
            </Pressable>
          </View>

          {/* Elevated Auth Form Card */}
          <View style={styles.formCard}>
            <Text style={styles.heading}>Welcome back</Text>
            <Text style={styles.subheading}>
              Sign in to buy, borrow, swap or share with your campus community.
            </Text>

            {serverError && (
              <View style={styles.errorBanner}>
                <Ionicons name="alert-circle" size={18} color={Colors.error} />
                <Text style={styles.errorBannerText}>{serverError}</Text>
              </View>
            )}

            <Controller
              control={control}
              name="email"
              render={({ field: { onChange, value } }) => (
                <AppTextInput
                  label="Email address"
                  placeholder="you@college.edu"
                  keyboardType="email-address"
                  autoCapitalize="none"
                  value={value}
                  onChangeText={onChange}
                  error={errors.email?.message}
                  leftIcon={
                    <Ionicons name="mail-outline" size={18} color={Colors.textSecondary} />
                  }
                />
              )}
            />

            <Controller
              control={control}
              name="password"
              render={({ field: { onChange, value } }) => (
                <PasswordInput
                  label="Password"
                  placeholder="Enter your password"
                  value={value}
                  onChangeText={onChange}
                  error={errors.password?.message}
                  leftIcon={
                    <Ionicons name="lock-closed-outline" size={18} color={Colors.textSecondary} />
                  }
                />
              )}
            />

            <View style={styles.optionsRow}>
              <Pressable
                onPress={() => setRememberMe((v) => !v)}
                style={styles.rememberRow}
              >
                <Ionicons
                  name={rememberMe ? 'checkbox' : 'square-outline'}
                  size={19}
                  color={rememberMe ? Colors.primary : Colors.textSecondary}
                />
                <Text style={styles.rememberText}>Remember me</Text>
              </Pressable>

              <Link href="/(auth)/forgot-password" style={styles.forgotLink}>
                Forgot password?
              </Link>
            </View>

            <PrimaryButton
              title="Log in"
              onPress={handleSubmit(onSubmit)}
              loading={isSubmitting}
            />
          </View>

          {/* Demo Mode Quick Access */}
          <View style={styles.demoCard}>
            <View style={styles.demoHeader}>
              <View style={styles.demoBadge}>
                <Ionicons name="flask-outline" size={15} color={Colors.secondaryDark} />
              </View>
              <View style={{ flex: 1 }}>
                <Text style={styles.demoTitle}>Explore in Local Demo Mode</Text>
                <Text style={styles.demoDesc}>
                  Jump straight in with sample campus listings & demo roles.
                </Text>
              </View>
            </View>
            <View style={styles.demoButtons}>
              <PrimaryButton
                title="Demo Student"
                variant="secondary"
                size="md"
                style={{ flex: 1 }}
                leftIcon={<Ionicons name="school-outline" size={16} color={Colors.secondary} />}
                onPress={() => {
                  loginDemo('student');
                  router.replace('/(tabs)/home');
                }}
              />
              <PrimaryButton
                title="Demo Admin"
                variant="outline"
                size="md"
                style={{ flex: 1 }}
                leftIcon={<Ionicons name="shield-outline" size={16} color={Colors.deepTeal} />}
                onPress={() => {
                  loginDemo('admin');
                  router.replace('/(tabs)/home');
                }}
              />
            </View>
          </View>

          <View style={styles.footerRow}>
            <Text style={styles.footerText}>New to Revalue?</Text>
            <Link href="/(auth)/register" style={styles.signupLink}>
              Create an account
            </Link>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </MobileShell>
  );
}

const styles = StyleSheet.create({
  scroll: {
    padding: Spacing.lg,
    paddingBottom: Spacing.section,
    gap: Spacing.lg,
  },
  heroCard: {
    alignItems: 'center',
    backgroundColor: Colors.lightGreen,
    borderRadius: Radius.xl,
    borderWidth: 1,
    borderColor: '#CBEBD9',
    paddingVertical: Spacing.xl,
    paddingHorizontal: Spacing.lg,
    gap: Spacing.sm,
  },
  tourPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    backgroundColor: Colors.surface,
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: Radius.pill,
    borderWidth: 1,
    borderColor: Colors.border,
    marginTop: 4,
  },
  tourText: {
    fontFamily: FontFamily.bodySemiBold,
    fontSize: 12,
    color: Colors.secondaryDark,
  },
  formCard: {
    backgroundColor: Colors.surface,
    borderRadius: Radius.xl,
    borderWidth: 1,
    borderColor: Colors.border,
    padding: Spacing.xl,
    ...Shadows.card,
  },
  heading: {
    fontFamily: FontFamily.headingExtraBold,
    fontSize: 22,
    color: Colors.deepTeal,
    marginBottom: 4,
  },
  subheading: {
    fontFamily: FontFamily.body,
    fontSize: 13.5,
    lineHeight: 19,
    color: Colors.textSecondary,
    marginBottom: Spacing.lg,
  },
  errorBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: Colors.lightRed,
    padding: Spacing.md,
    borderRadius: Radius.md,
    marginBottom: Spacing.md,
  },
  errorBannerText: {
    flex: 1,
    fontFamily: FontFamily.bodyMedium,
    fontSize: 13,
    color: Colors.error,
  },
  optionsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: Spacing.lg,
  },
  rememberRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  rememberText: {
    fontFamily: FontFamily.body,
    fontSize: 13,
    color: Colors.textSecondary,
  },
  forgotLink: {
    fontFamily: FontFamily.bodySemiBold,
    fontSize: 13,
    color: Colors.secondary,
  },
  demoCard: {
    backgroundColor: Colors.surface,
    borderWidth: 1,
    borderColor: Colors.border,
    borderRadius: Radius.xl,
    padding: Spacing.lg,
    gap: Spacing.md,
  },
  demoHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.md,
  },
  demoBadge: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: Colors.lightBlue,
    alignItems: 'center',
    justifyContent: 'center',
  },
  demoTitle: {
    fontFamily: FontFamily.headingSemiBold,
    fontSize: 14,
    color: Colors.deepTeal,
  },
  demoDesc: {
    fontFamily: FontFamily.body,
    fontSize: 12,
    color: Colors.textSecondary,
    marginTop: 1,
  },
  demoButtons: {
    flexDirection: 'row',
    gap: Spacing.sm,
  },
  footerRow: {
    flexDirection: 'row',
    justifyContent: 'center',
    gap: 6,
    marginTop: Spacing.xs,
  },
  footerText: {
    fontFamily: FontFamily.body,
    fontSize: 14,
    color: Colors.textSecondary,
  },
  signupLink: {
    fontFamily: FontFamily.bodySemiBold,
    fontSize: 14,
    color: Colors.primary,
  },
});
