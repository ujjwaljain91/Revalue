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
import { AppHeader, MobileShell } from '@/components/Layout';
import { AppTextInput, PasswordInput } from '@/components/Inputs';
import { PrimaryButton } from '@/components/Buttons';
import { Colors, FontFamily, Radius, Spacing } from '@/theme/tokens';
import { useAppStore } from '@/store/useAppStore';

const registerSchema = z
  .object({
    fullName: z.string().min(2, 'Enter your full name'),
    email: z.string().email('Enter a valid email address'),
    password: z
      .string()
      .min(8, 'Password must be at least 8 characters')
      .regex(/[A-Za-z]/, 'Include at least one letter')
      .regex(/[0-9]/, 'Include at least one number'),
    confirmPassword: z.string(),
    course: z.string().min(2, 'Enter your course or department'),
    academicYear: z.string().min(1, 'Select your academic year'),
    campus: z.string().optional(),
  })
  .refine((d) => d.password === d.confirmPassword, {
    message: 'Passwords do not match',
    path: ['confirmPassword'],
  });

type RegisterForm = z.infer<typeof registerSchema>;

const YEARS = ['1st Year', '2nd Year', '3rd Year', '4th Year', 'Postgraduate', 'PhD'];

export default function RegisterScreen() {
  const colleges = useAppStore((s) => s.colleges);
  const register = useAppStore((s) => s.register);
  const [selectedCollegeId, setSelectedCollegeId] = useState(colleges[0]?.id ?? 'col-jss');
  const [customCollegeName, setCustomCollegeName] = useState('');
  const [serverError, setServerError] = useState<string | null>(null);

  const {
    control,
    handleSubmit,
    setValue,
    watch,
    formState: { errors, isSubmitting },
  } = useForm<RegisterForm>({
    resolver: zodResolver(registerSchema),
    defaultValues: {
      fullName: '',
      email: '',
      password: '',
      confirmPassword: '',
      course: '',
      academicYear: '1st Year',
      campus: '',
    },
  });

  const currentYear = watch('academicYear');

  const onSubmit = async (values: RegisterForm) => {
    setServerError(null);
    if (selectedCollegeId === 'other' && customCollegeName.trim().length < 2) {
      setServerError('Please enter your college or university name.');
      return;
    }
    const res = await register({
      fullName: values.fullName,
      email: values.email,
      password: values.password,
      collegeId: selectedCollegeId,
      customCollegeName: selectedCollegeId === 'other' ? customCollegeName : undefined,
      course: values.course,
      academicYear: values.academicYear,
      campus: values.campus,
    });
    if (!res.ok) {
      setServerError(res.error ?? 'Could not create account.');
      return;
    }
    router.replace('/(auth)/verify-college');
  };

  return (
    <MobileShell edges={['top', 'bottom']}>
      <AppHeader title="Create Account" showBack />
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        style={{ flex: 1 }}
      >
        <ScrollView
          contentContainerStyle={styles.scroll}
          keyboardShouldPersistTaps="handled"
        >
          <Text style={styles.subtitle}>
            Join your campus marketplace to buy, borrow, swap, and donate.
          </Text>

          {serverError && (
            <View style={styles.errorBanner}>
              <Text style={styles.errorBannerText}>{serverError}</Text>
            </View>
          )}

          <Controller
            control={control}
            name="fullName"
            render={({ field: { onChange, value } }) => (
              <AppTextInput
                label="Full name"
                placeholder="e.g. Ananya Rao"
                value={value}
                onChangeText={onChange}
                error={errors.fullName?.message}
              />
            )}
          />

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
                helperText="Use your college email if available for faster verification."
              />
            )}
          />

          <Text style={styles.sectionLabel}>College / University</Text>
          <View style={styles.chipGrid}>
            {colleges.map((c) => {
              const active = c.id === selectedCollegeId;
              return (
                <Pressable
                  key={c.id}
                  onPress={() => setSelectedCollegeId(c.id)}
                  style={[styles.chip, active && styles.chipActive]}
                >
                  <Text style={[styles.chipText, active && styles.chipTextActive]}>
                    {c.shortName}
                  </Text>
                </Pressable>
              );
            })}
            <Pressable
              onPress={() => setSelectedCollegeId('other')}
              style={[styles.chip, selectedCollegeId === 'other' && styles.chipActive]}
            >
              <Text
                style={[
                  styles.chipText,
                  selectedCollegeId === 'other' && styles.chipTextActive,
                ]}
              >
                Other (Type name)
              </Text>
            </Pressable>
          </View>

          {selectedCollegeId === 'other' && (
            <AppTextInput
              label="Enter your college / university name"
              placeholder="e.g. JSS Academy of Technical Education, Noida"
              value={customCollegeName}
              onChangeText={setCustomCollegeName}
            />
          )}

          <Controller
            control={control}
            name="course"
            render={({ field: { onChange, value } }) => (
              <AppTextInput
                label="Course or department"
                placeholder="e.g. B.Tech Computer Science"
                value={value}
                onChangeText={onChange}
                error={errors.course?.message}
              />
            )}
          />

          <Text style={styles.sectionLabel}>Academic year</Text>
          <View style={styles.chipGrid}>
            {YEARS.map((yr) => {
              const active = currentYear === yr;
              return (
                <Pressable
                  key={yr}
                  onPress={() => setValue('academicYear', yr)}
                  style={[styles.chip, active && styles.chipActive]}
                >
                  <Text style={[styles.chipText, active && styles.chipTextActive]}>
                    {yr}
                  </Text>
                </Pressable>
              );
            })}
          </View>

          <Controller
            control={control}
            name="campus"
            render={({ field: { onChange, value } }) => (
              <AppTextInput
                label="Campus or hostel (optional)"
                placeholder="e.g. Hostel Block B"
                value={value}
                onChangeText={onChange}
              />
            )}
          />

          <Controller
            control={control}
            name="password"
            render={({ field: { onChange, value } }) => (
              <PasswordInput
                label="Password"
                placeholder="Minimum 8 chars with a number"
                value={value}
                onChangeText={onChange}
                error={errors.password?.message}
              />
            )}
          />

          <Controller
            control={control}
            name="confirmPassword"
            render={({ field: { onChange, value } }) => (
              <PasswordInput
                label="Confirm password"
                placeholder="Re-enter password"
                value={value}
                onChangeText={onChange}
                error={errors.confirmPassword?.message}
              />
            )}
          />

          <PrimaryButton
            title="Create account"
            onPress={handleSubmit(onSubmit)}
            loading={isSubmitting}
            style={{ marginTop: Spacing.sm }}
          />

          <View style={styles.footerRow}>
            <Text style={styles.footerText}>Already have an account?</Text>
            <Link href="/(auth)/login" style={styles.loginLink}>
              Log in
            </Link>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </MobileShell>
  );
}

const styles = StyleSheet.create({
  scroll: {
    padding: Spacing.xl,
    paddingBottom: Spacing.section,
  },
  subtitle: {
    fontFamily: FontFamily.body,
    fontSize: 14,
    color: Colors.textSecondary,
    marginBottom: Spacing.lg,
    lineHeight: 20,
  },
  errorBanner: {
    backgroundColor: Colors.lightRed,
    padding: Spacing.md,
    borderRadius: Radius.md,
    marginBottom: Spacing.md,
  },
  errorBannerText: {
    fontFamily: FontFamily.bodyMedium,
    fontSize: 13,
    color: Colors.error,
  },
  sectionLabel: {
    fontFamily: FontFamily.bodySemiBold,
    fontSize: 13,
    color: Colors.textPrimary,
    marginBottom: 8,
  },
  chipGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    marginBottom: Spacing.md,
  },
  chip: {
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: Radius.pill,
    borderWidth: 1,
    borderColor: Colors.border,
    backgroundColor: Colors.surface,
  },
  chipActive: {
    borderColor: Colors.primary,
    backgroundColor: Colors.lightGreen,
  },
  chipText: {
    fontFamily: FontFamily.bodyMedium,
    fontSize: 12.5,
    color: Colors.textSecondary,
  },
  chipTextActive: {
    fontFamily: FontFamily.bodySemiBold,
    color: Colors.primaryDark,
  },
  footerRow: {
    flexDirection: 'row',
    justifyContent: 'center',
    gap: 6,
    marginTop: Spacing.xl,
  },
  footerText: {
    fontFamily: FontFamily.body,
    fontSize: 14,
    color: Colors.textSecondary,
  },
  loginLink: {
    fontFamily: FontFamily.bodySemiBold,
    fontSize: 14,
    color: Colors.primary,
  },
});
