import React, { useEffect, useState } from 'react';
import {
  Image,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import * as ImagePicker from 'expo-image-picker';
import { router } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { AppHeader, MobileShell } from '@/components/Layout';
import { AppTextInput } from '@/components/Inputs';
import { PrimaryButton } from '@/components/Buttons';
import { VerificationBadge } from '@/components/Badges';
import { Colors, FontFamily, Radius, Spacing } from '@/theme/tokens';
import { useAppStore, useCurrentUser } from '@/store/useAppStore';
import type { VerificationMethod } from '@/types/models';

type VerifyStep = 'select' | 'email_otp' | 'college_id' | 'submitted';

const CAMPUS_PRESETS = [
  { key: 'dtu', label: 'DTU (@dtu.ac.in)', domain: '@dtu.ac.in', sample: 'aarav_23co123@dtu.ac.in' },
  { key: 'jss', label: 'JSS Noida', domain: '@jssaten.ac.in', sample: 'student@jssaten.ac.in' },
  { key: 'nit', label: 'NIT Campus', domain: '@nit.ac.in', sample: 'student@nit.ac.in' },
];

export default function VerifyCollegeScreen() {
  const user = useCurrentUser();
  const submitVerification = useAppStore((s) => s.submitVerification);

  const [step, setStep] = useState<VerifyStep>('select');
  const [method, setMethod] = useState<VerificationMethod>('institutional_email');

  // Invite code state
  const [inviteCode, setInviteCode] = useState('');

  // Institutional email OTP state
  const [campusKey, setCampusKey] = useState('dtu');
  const [instEmail, setInstEmail] = useState(user?.email ?? '');
  const [otpSent, setOtpSent] = useState(false);
  const [otpCode, setOtpCode] = useState('');
  const [otpTimer, setOtpTimer] = useState(0);
  const [emailError, setEmailError] = useState<string | null>(null);

  // College ID card state
  const [idFrontUri, setIdFrontUri] = useState<string | null>(null);
  const [idBackUri, setIdBackUri] = useState<string | null>(null);
  const [rollNumber, setRollNumber] = useState('');
  const [idError, setIdError] = useState<string | null>(null);

  // Submitted metadata
  const [submittedMethodLabel, setSubmittedMethodLabel] = useState('');
  const [submittedInstant, setSubmittedInstant] = useState(false);

  useEffect(() => {
    if (otpTimer <= 0) return;
    const t = setTimeout(() => setOtpTimer((prev) => prev - 1), 1000);
    return () => clearTimeout(t);
  }, [otpTimer]);

  const handleHeaderBack = () => {
    if (step !== 'select') {
      setStep('select');
      return;
    }
    router.back();
  };

  const handleContinueFromSelect = () => {
    if (method === 'institutional_email') {
      setEmailError(null);
      setStep('email_otp');
      return;
    }
    if (method === 'college_id') {
      setIdError(null);
      setStep('college_id');
      return;
    }
    submitVerification(method, inviteCode);
    const isAutoApproved =
      method === 'invite_code' && inviteCode.trim().toUpperCase() === 'REVALUE2026';
    setSubmittedMethodLabel(
      method === 'invite_code' ? 'Campus Invite Code' : 'Moderator Approval'
    );
    setSubmittedInstant(isAutoApproved);
    setStep('submitted');
  };

  const handleSendOtp = () => {
    const trimmed = instEmail.trim().toLowerCase();
    if (!trimmed || !trimmed.includes('@')) {
      setEmailError('Enter a valid institutional email address.');
      return;
    }
    setEmailError(null);
    setOtpSent(true);
    setOtpTimer(45);
  };

  const handleVerifyOtp = () => {
    const trimmedEmail = instEmail.trim();
    if (!trimmedEmail || !trimmedEmail.includes('@')) {
      setEmailError('Enter a valid institutional email address.');
      return;
    }
    if (!otpSent) {
      setEmailError('Send a 6-digit OTP first.');
      return;
    }
    if (otpCode.trim().length !== 6) {
      setEmailError('Enter the 6-digit verification code sent to your email.');
      return;
    }
    setEmailError(null);
    submitVerification('institutional_email', undefined, {
      institutionalEmail: trimmedEmail,
      verifiedByOtp: true,
    });
    setSubmittedMethodLabel('Institutional Email (OTP)');
    setSubmittedInstant(true);
    setStep('submitted');
  };

  const pickIdImage = async (side: 'front' | 'back') => {
    setIdError(null);
    const perm = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (!perm.granted) {
      setIdError('Photo library permission is needed to upload your College ID card.');
      return;
    }
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ['images'],
      allowsEditing: true,
      quality: 0.8,
    });
    if (!result.canceled && result.assets[0]?.uri) {
      if (side === 'front') setIdFrontUri(result.assets[0].uri);
      else setIdBackUri(result.assets[0].uri);
    }
  };

  const handleSubmitIdCard = () => {
    if (!idFrontUri) {
      setIdError('Please upload the front photo of your College ID card.');
      return;
    }
    if (!rollNumber.trim()) {
      setIdError('Enter your enrollment or roll number.');
      return;
    }
    setIdError(null);
    submitVerification('college_id', undefined, {
      rollNumber: rollNumber.trim(),
      idCardFrontUri: idFrontUri,
      idCardBackUri: idBackUri ?? undefined,
    });
    setSubmittedMethodLabel('College ID Card');
    setSubmittedInstant(false);
    setStep('submitted');
  };

  const selectedCampus = CAMPUS_PRESETS.find((c) => c.key === campusKey) ?? CAMPUS_PRESETS[0];

  const headerTitle =
    step === 'email_otp'
      ? 'Institutional Email'
      : step === 'college_id'
      ? 'College ID Card'
      : step === 'submitted'
      ? 'Verification Status'
      : 'Student Verification';

  return (
    <MobileShell edges={['top', 'bottom']}>
      <AppHeader title={headerTitle} showBack onBack={handleHeaderBack} />

      {step === 'select' && (
        <ScrollView contentContainerStyle={styles.scroll} showsVerticalScrollIndicator={false}>
          <View style={styles.statusCard}>
            <Text style={styles.statusLabel}>Current verification status</Text>
            <VerificationBadge status={user?.verificationStatus ?? 'unverified'} />
            <Text style={styles.statusDesc}>
              Verified students earn a trust badge on listings and chats. We never claim you are
              verified until your verification succeeds.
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
            <Ionicons name="chevron-forward" size={18} color={Colors.textSecondary} />
          </Pressable>

          <Pressable
            onPress={() => setMethod('college_id')}
            style={[styles.methodCard, method === 'college_id' && styles.methodActive]}
          >
            <Ionicons name="card-outline" size={22} color={Colors.secondary} />
            <View style={{ flex: 1 }}>
              <View style={styles.methodTitleRow}>
                <Text style={styles.methodTitle}>College ID card</Text>
                <View style={styles.fastestBadge}>
                  <Text style={styles.fastestText}>Fastest</Text>
                </View>
              </View>
              <Text style={styles.methodDesc}>
                Upload front & back photos of your valid campus ID card.
              </Text>
            </View>
            <Ionicons name="chevron-forward" size={18} color={Colors.textSecondary} />
          </Pressable>

          <Pressable
            onPress={() => setMethod('invite_code')}
            style={[styles.methodCard, method === 'invite_code' && styles.methodActive]}
          >
            <Ionicons name="key-outline" size={22} color={Colors.secondaryDark} />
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
              containerStyle={{ marginTop: Spacing.xs }}
            />
          )}

          <PrimaryButton
            title={
              method === 'institutional_email' || method === 'college_id'
                ? 'Continue'
                : 'Submit for verification'
            }
            onPress={handleContinueFromSelect}
            style={{ marginTop: Spacing.sm }}
          />

          <PrimaryButton
            title="Continue to profile setup"
            variant="outline"
            onPress={() => router.replace('/(auth)/complete-profile')}
            style={{ marginTop: Spacing.md }}
          />
        </ScrollView>
      )}

      {step === 'email_otp' && (
        <ScrollView contentContainerStyle={styles.scroll} showsVerticalScrollIndicator={false}>
          <View style={styles.infoBannerGreen}>
            <Ionicons name="school" size={20} color={Colors.primaryDark} />
            <View style={{ flex: 1 }}>
              <Text style={styles.infoBannerTitle}>Verify with your college email</Text>
              <Text style={styles.infoBannerSub}>
                We&apos;ll send a 6-digit OTP to your official .ac.in / .edu.in address to unlock
                your Verified Student badge.
              </Text>
            </View>
          </View>

          <Text style={styles.fieldLabel}>Select campus</Text>
          <View style={styles.pillsRow}>
            {CAMPUS_PRESETS.map((c) => {
              const active = campusKey === c.key;
              return (
                <Pressable
                  key={c.key}
                  onPress={() => {
                    setCampusKey(c.key);
                    setEmailError(null);
                  }}
                  style={[styles.campusPill, active && styles.campusPillActive]}
                >
                  <Text style={[styles.campusPillText, active && styles.campusPillTextActive]}>
                    {c.label}
                  </Text>
                </Pressable>
              );
            })}
          </View>

          <AppTextInput
            label="Institutional email address"
            placeholder={`e.g. ${selectedCampus.sample}`}
            keyboardType="email-address"
            autoCapitalize="none"
            value={instEmail}
            onChangeText={(v) => {
              setInstEmail(v);
              setEmailError(null);
            }}
          />

          <PrimaryButton
            title={otpSent ? 'Resend 6-digit OTP' : 'Send 6-digit OTP'}
            variant={otpSent ? 'outline' : 'primary'}
            onPress={handleSendOtp}
            disabled={otpSent && otpTimer > 0}
            style={{ marginTop: Spacing.sm }}
          />

          <View style={styles.otpCard}>
            <Text style={styles.fieldLabel}>Enter verification code</Text>
            {otpSent && (
              <Text style={styles.demoHint}>
                Demo mode: enter any 6 digits (e.g. 482910) to verify instantly.
              </Text>
            )}
            <TextInput
              value={otpCode}
              onChangeText={(text) => {
                setOtpCode(text.replace(/[^0-9]/g, '').slice(0, 6));
                setEmailError(null);
              }}
              keyboardType="number-pad"
              maxLength={6}
              style={styles.hiddenOtpInput}
              accessibilityLabel="6-digit OTP code"
              placeholder="••••••"
              placeholderTextColor={Colors.textMuted}
            />
            <View style={styles.otpBoxesRow}>
              {[0, 1, 2, 3, 4, 5].map((idx) => {
                const digit = otpCode[idx];
                const filled = Boolean(digit);
                return (
                  <View key={idx} style={[styles.otpBox, filled && styles.otpBoxFilled]}>
                    <Text style={[styles.otpDigit, !filled && { color: Colors.textMuted }]}>
                      {digit ?? '•'}
                    </Text>
                  </View>
                );
              })}
            </View>
            {otpSent && (
              <Text style={styles.resendText}>
                {otpTimer > 0
                  ? `Didn't receive it? Resend code in 00:${String(otpTimer).padStart(2, '0')}`
                  : 'You can resend a new code now.'}
              </Text>
            )}
          </View>

          {emailError && <Text style={styles.errorText}>{emailError}</Text>}

          <PrimaryButton
            title="Verify & Continue"
            onPress={handleVerifyOtp}
            style={{ marginTop: Spacing.md }}
          />
        </ScrollView>
      )}

      {step === 'college_id' && (
        <ScrollView contentContainerStyle={styles.scroll} showsVerticalScrollIndicator={false}>
          <View style={styles.infoBannerBlue}>
            <Ionicons name="lock-closed" size={16} color={Colors.secondaryDark} />
            <Text style={styles.infoBannerBlueText}>
              Encrypted & used only to verify your student status.
            </Text>
          </View>

          <Pressable onPress={() => pickIdImage('front')} style={styles.uploadBox}>
            {idFrontUri ? (
              <View style={styles.previewWrap}>
                <Image source={{ uri: idFrontUri }} style={styles.previewImage} />
                <Text style={styles.uploadReplaceText}>Front ID selected · Tap to change</Text>
              </View>
            ) : (
              <>
                <View style={styles.uploadIconCircle}>
                  <Ionicons name="card-outline" size={22} color={Colors.primary} />
                </View>
                <Text style={styles.uploadTitle}>Upload Front of College ID</Text>
                <Text style={styles.uploadSub}>Tap to choose JPG/PNG (max 5 MB)</Text>
              </>
            )}
          </Pressable>

          <Pressable onPress={() => pickIdImage('back')} style={styles.uploadBox}>
            {idBackUri ? (
              <View style={styles.previewWrap}>
                <Image source={{ uri: idBackUri }} style={styles.previewImage} />
                <Text style={styles.uploadReplaceText}>Back ID selected · Tap to change</Text>
              </View>
            ) : (
              <>
                <View style={styles.uploadIconCircle}>
                  <Ionicons name="camera-outline" size={22} color={Colors.primary} />
                </View>
                <Text style={styles.uploadTitle}>Upload Back of College ID (Optional)</Text>
                <Text style={styles.uploadSub}>Helps speed up moderator verification</Text>
              </>
            )}
          </Pressable>

          <AppTextInput
            label="Enrollment / Roll number"
            placeholder="e.g. 2K23/CO/123"
            autoCapitalize="characters"
            value={rollNumber}
            onChangeText={(v) => {
              setRollNumber(v);
              setIdError(null);
            }}
          />

          <View style={styles.tipsCard}>
            <Text style={styles.tipItem}>✓ Full name, photo & college name clearly visible</Text>
            <Text style={styles.tipItem}>✓ Valid academic year shown on the ID card</Text>
            <Text style={styles.tipItem}>✓ Avoid glare, blur, or cropped corners</Text>
          </View>

          {idError && <Text style={styles.errorText}>{idError}</Text>}

          <PrimaryButton
            title="Submit ID for Verification"
            onPress={handleSubmitIdCard}
            style={{ marginTop: Spacing.sm }}
          />
        </ScrollView>
      )}

      {step === 'submitted' && (
        <ScrollView contentContainerStyle={styles.scroll} showsVerticalScrollIndicator={false}>
          <View style={styles.doneHeroCard}>
            <View style={styles.doneIconCircle}>
              <Ionicons name="checkmark" size={34} color={Colors.primary} />
            </View>
            <Text style={styles.doneTitle}>
              {submittedInstant ? 'Student Verified!' : 'Submitted for Review!'}
            </Text>
            <Text style={styles.doneSub}>
              {submittedInstant
                ? 'Your Verified Student trust badge is now active on your listings and chats.'
                : 'Our campus team reviews College ID cards and manual requests within 2–4 hours.'}
            </Text>
          </View>

          <View style={styles.summaryCard}>
            <View style={styles.summaryRow}>
              <Text style={styles.summaryKey}>Campus</Text>
              <Text style={styles.summaryValue}>{user?.collegeName ?? 'DTU Campus'}</Text>
            </View>
            <View style={styles.summaryRow}>
              <Text style={styles.summaryKey}>Method</Text>
              <Text style={styles.summaryValue}>{submittedMethodLabel}</Text>
            </View>
            <View style={styles.summaryRow}>
              <Text style={styles.summaryKey}>Status</Text>
              <View
                style={[
                  styles.statusPill,
                  { backgroundColor: submittedInstant ? Colors.lightGreen : Colors.lightYellow },
                ]}
              >
                <Text
                  style={[
                    styles.statusPillText,
                    { color: submittedInstant ? Colors.primaryDark : '#9C6300' },
                  ]}
                >
                  {submittedInstant ? 'Verified' : 'Under Review'}
                </Text>
              </View>
            </View>
            <View style={styles.summaryRow}>
              <Text style={styles.summaryKey}>Expected time</Text>
              <Text style={styles.summaryValue}>
                {submittedInstant ? 'Instant' : '2–4 hours'}
              </Text>
            </View>
          </View>

          <PrimaryButton
            title="Continue to profile setup"
            onPress={() => router.replace('/(auth)/complete-profile')}
            style={{ marginTop: Spacing.md }}
          />
          <PrimaryButton
            title="Back to Home"
            variant="outline"
            onPress={() => router.replace('/(tabs)/home')}
            style={{ marginTop: Spacing.md }}
          />
        </ScrollView>
      )}
    </MobileShell>
  );
}

const styles = StyleSheet.create({
  scroll: {
    padding: Spacing.xl,
    paddingBottom: Spacing.section,
    gap: Spacing.md,
  },
  statusCard: {
    backgroundColor: Colors.surface,
    borderRadius: Radius.lg,
    borderWidth: 1,
    borderColor: Colors.border,
    padding: Spacing.lg,
    gap: Spacing.sm,
    marginBottom: Spacing.sm,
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
    marginBottom: Spacing.xs,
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
  },
  methodActive: {
    borderColor: Colors.primary,
    backgroundColor: Colors.lightGreen,
  },
  methodTitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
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
  fastestBadge: {
    backgroundColor: Colors.lightBlue,
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: Radius.pill,
  },
  fastestText: {
    fontFamily: FontFamily.bodySemiBold,
    fontSize: 10.5,
    color: Colors.secondaryDark,
  },
  infoBannerGreen: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: Spacing.md,
    backgroundColor: Colors.lightGreen,
    borderWidth: 1,
    borderColor: Colors.primary,
    borderRadius: Radius.lg,
    padding: Spacing.md,
  },
  infoBannerTitle: {
    fontFamily: FontFamily.headingBold,
    fontSize: 14,
    color: Colors.deepTeal,
  },
  infoBannerSub: {
    fontFamily: FontFamily.body,
    fontSize: 12.5,
    color: Colors.textSecondary,
    marginTop: 2,
    lineHeight: 18,
  },
  infoBannerBlue: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
    backgroundColor: Colors.lightBlue,
    borderRadius: Radius.md,
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.sm,
  },
  infoBannerBlueText: {
    fontFamily: FontFamily.bodyMedium,
    fontSize: 12,
    color: Colors.secondaryDark,
    flex: 1,
  },
  fieldLabel: {
    fontFamily: FontFamily.bodySemiBold,
    fontSize: 13,
    color: Colors.deepTeal,
  },
  pillsRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: Spacing.sm,
  },
  campusPill: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: Radius.pill,
    backgroundColor: Colors.surface,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  campusPillActive: {
    backgroundColor: Colors.primary,
    borderColor: Colors.primary,
  },
  campusPillText: {
    fontFamily: FontFamily.bodySemiBold,
    fontSize: 12,
    color: Colors.textSecondary,
  },
  campusPillTextActive: {
    color: Colors.white,
  },
  otpCard: {
    backgroundColor: Colors.surface,
    borderRadius: Radius.lg,
    borderWidth: 1,
    borderColor: Colors.border,
    padding: Spacing.lg,
    gap: Spacing.sm,
  },
  demoHint: {
    fontFamily: FontFamily.body,
    fontSize: 11.5,
    color: Colors.primaryDark,
  },
  hiddenOtpInput: {
    borderWidth: 1,
    borderColor: Colors.border,
    borderRadius: Radius.md,
    paddingHorizontal: Spacing.md,
    paddingVertical: 10,
    fontFamily: FontFamily.headingBold,
    fontSize: 16,
    letterSpacing: 6,
    color: Colors.deepTeal,
    textAlign: 'center',
    backgroundColor: Colors.background,
  },
  otpBoxesRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: Spacing.xs,
    marginTop: Spacing.xs,
  },
  otpBox: {
    flex: 1,
    height: 46,
    borderRadius: Radius.md,
    borderWidth: 1.25,
    borderColor: Colors.border,
    backgroundColor: Colors.background,
    alignItems: 'center',
    justifyContent: 'center',
  },
  otpBoxFilled: {
    borderColor: Colors.primary,
    backgroundColor: Colors.lightGreen,
  },
  otpDigit: {
    fontFamily: FontFamily.headingBold,
    fontSize: 18,
    color: Colors.deepTeal,
  },
  resendText: {
    fontFamily: FontFamily.bodyMedium,
    fontSize: 12,
    color: Colors.secondaryDark,
    marginTop: Spacing.xs,
  },
  uploadBox: {
    backgroundColor: Colors.surface,
    borderRadius: Radius.lg,
    borderWidth: 1.5,
    borderStyle: 'dashed',
    borderColor: Colors.primary,
    paddingVertical: Spacing.xl,
    paddingHorizontal: Spacing.lg,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
  },
  uploadIconCircle: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: Colors.lightGreen,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 2,
  },
  uploadTitle: {
    fontFamily: FontFamily.headingBold,
    fontSize: 13.5,
    color: Colors.deepTeal,
  },
  uploadSub: {
    fontFamily: FontFamily.body,
    fontSize: 12,
    color: Colors.textSecondary,
    textAlign: 'center',
  },
  previewWrap: {
    width: '100%',
    alignItems: 'center',
    gap: Spacing.sm,
  },
  previewImage: {
    width: '100%',
    height: 120,
    borderRadius: Radius.md,
    resizeMode: 'cover',
  },
  uploadReplaceText: {
    fontFamily: FontFamily.bodySemiBold,
    fontSize: 12,
    color: Colors.primaryDark,
  },
  tipsCard: {
    backgroundColor: Colors.surface,
    borderRadius: Radius.md,
    borderWidth: 1,
    borderColor: Colors.border,
    padding: Spacing.md,
    gap: 6,
  },
  tipItem: {
    fontFamily: FontFamily.body,
    fontSize: 12,
    color: Colors.textSecondary,
    lineHeight: 18,
  },
  errorText: {
    fontFamily: FontFamily.bodyMedium,
    fontSize: 12.5,
    color: Colors.error,
  },
  doneHeroCard: {
    backgroundColor: Colors.surface,
    borderRadius: Radius.xl,
    borderWidth: 1,
    borderColor: Colors.border,
    paddingVertical: 28,
    paddingHorizontal: Spacing.xl,
    alignItems: 'center',
    gap: Spacing.md,
  },
  doneIconCircle: {
    width: 72,
    height: 72,
    borderRadius: 36,
    backgroundColor: Colors.lightGreen,
    borderWidth: 2,
    borderColor: Colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  doneTitle: {
    fontFamily: FontFamily.headingExtraBold,
    fontSize: 20,
    color: Colors.deepTeal,
  },
  doneSub: {
    fontFamily: FontFamily.body,
    fontSize: 13,
    color: Colors.textSecondary,
    textAlign: 'center',
    lineHeight: 19,
  },
  summaryCard: {
    backgroundColor: Colors.surface,
    borderRadius: Radius.lg,
    borderWidth: 1,
    borderColor: Colors.border,
    padding: Spacing.lg,
    gap: Spacing.md,
  },
  summaryRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  summaryKey: {
    fontFamily: FontFamily.body,
    fontSize: 13,
    color: Colors.textSecondary,
  },
  summaryValue: {
    fontFamily: FontFamily.bodySemiBold,
    fontSize: 13,
    color: Colors.deepTeal,
  },
  statusPill: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: Radius.pill,
  },
  statusPillText: {
    fontFamily: FontFamily.bodySemiBold,
    fontSize: 11.5,
  },
});
