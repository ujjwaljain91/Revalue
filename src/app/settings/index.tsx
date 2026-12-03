import React, { useState } from 'react';
import {
  Modal,
  Pressable,
  ScrollView,
  StyleSheet,
  Switch,
  Text,
  View,
} from 'react-native';
import { router } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { AppHeader, MobileShell } from '@/components/Layout';
import { AppTextInput, PasswordInput } from '@/components/Inputs';
import { PrimaryButton } from '@/components/Buttons';
import { ConfirmationDialog } from '@/components/Feedback';
import { Colors, FontFamily, Radius, Spacing } from '@/theme/tokens';
import { useAppStore, useCurrentUser } from '@/store/useAppStore';

export default function SettingsScreen() {
  const user = useCurrentUser();
  const profiles = useAppStore((s) => s.profiles);
  const blockedMap = useAppStore((s) => s.blockedUserIds);
  const updateProfile = useAppStore((s) => s.updateProfile);
  const changePassword = useAppStore((s) => s.changePassword);
  const unblockUser = useAppStore((s) => s.unblockUser);
  const logout = useAppStore((s) => s.logout);
  const deleteAccount = useAppStore((s) => s.deleteAccount);

  const [showLogoutDialog, setShowLogoutDialog] = useState(false);
  const [showDeleteDialog, setShowDeleteDialog] = useState(false);
  const [showPasswordModal, setShowPasswordModal] = useState(false);
  const [showBlockedModal, setShowBlockedModal] = useState(false);
  const [showEditAccountModal, setShowEditAccountModal] = useState(false);

  const [fullName, setFullName] = useState(user?.fullName ?? '');
  const [course, setCourse] = useState(user?.course ?? '');
  const [campus, setCampus] = useState(user?.campus ?? '');

  const [currPass, setCurrPass] = useState('');
  const [newPass, setNewPass] = useState('');
  const [passError, setPassError] = useState<string | null>(null);
  const [passSuccess, setPassSuccess] = useState(false);

  if (!user) return null;

  const blockedIds = blockedMap[user.id] ?? [];
  const prefs = user.notificationPrefs ?? {
    messages: true,
    offers: true,
    exchanges: true,
    reminders: true,
  };

  const togglePref = (key: keyof typeof prefs) => {
    updateProfile({
      notificationPrefs: { ...prefs, [key]: !prefs[key] },
    });
  };

  return (
    <MobileShell edges={['top', 'bottom']}>
      <AppHeader title="Settings" showBack />
      <ScrollView contentContainerStyle={styles.scroll}>
        <Text style={styles.sectionTitle}>Account</Text>
        <View style={styles.card}>
          <SettingRow
            icon="person-outline"
            label="Edit name, course & campus"
            onPress={() => {
              setFullName(user.fullName);
              setCourse(user.course);
              setCampus(user.campus ?? '');
              setShowEditAccountModal(true);
            }}
          />
          <SettingRow
            icon="shield-checkmark-outline"
            label="Student verification status"
            onPress={() => router.push('/(auth)/verify-college')}
          />
          <SettingRow
            icon="lock-closed-outline"
            label="Change password"
            onPress={() => {
              setPassError(null);
              setPassSuccess(false);
              setShowPasswordModal(true);
            }}
          />
        </View>

        <Text style={styles.sectionTitle}>Privacy</Text>
        <View style={styles.card}>
          <View style={styles.switchRow}>
            <Text style={styles.rowLabel}>Show profile publicly</Text>
            <Switch
              value={user.showProfilePublicly ?? true}
              onValueChange={(v) => updateProfile({ showProfilePublicly: v })}
              trackColor={{ true: Colors.primary }}
            />
          </View>
          <SettingRow
            icon="ban-outline"
            label={`Blocked users (${blockedIds.length})`}
            onPress={() => setShowBlockedModal(true)}
          />
        </View>

        <Text style={styles.sectionTitle}>Notifications</Text>
        <View style={styles.card}>
          <View style={styles.switchRow}>
            <Text style={styles.rowLabel}>Chat messages</Text>
            <Switch
              value={prefs.messages}
              onValueChange={() => togglePref('messages')}
              trackColor={{ true: Colors.primary }}
            />
          </View>
          <View style={styles.switchRow}>
            <Text style={styles.rowLabel}>Offers & proposals</Text>
            <Switch
              value={prefs.offers}
              onValueChange={() => togglePref('offers')}
              trackColor={{ true: Colors.primary }}
            />
          </View>
          <View style={styles.switchRow}>
            <Text style={styles.rowLabel}>Exchange & return reminders</Text>
            <Switch
              value={prefs.reminders}
              onValueChange={() => togglePref('reminders')}
              trackColor={{ true: Colors.primary }}
            />
          </View>
        </View>

        <Text style={styles.sectionTitle}>Support & Legal</Text>
        <View style={styles.card}>
          <SettingRow
            icon="book-outline"
            label="Community guidelines & safety"
            onPress={() => router.push('/settings/guidelines')}
          />
        </View>

        <View style={styles.actionsBox}>
          <PrimaryButton
            title="Log out"
            variant="outline"
            onPress={() => setShowLogoutDialog(true)}
          />
          <PrimaryButton
            title="Delete account"
            variant="danger"
            onPress={() => setShowDeleteDialog(true)}
          />
        </View>
      </ScrollView>

      {/* Edit Account Modal */}
      <Modal
        visible={showEditAccountModal}
        transparent
        animationType="slide"
        onRequestClose={() => setShowEditAccountModal(false)}
      >
        <View style={styles.modalBackdrop}>
          <View style={styles.modalCard}>
            <Text style={styles.modalTitle}>Update account details</Text>
            <AppTextInput label="Full name" value={fullName} onChangeText={setFullName} />
            <AppTextInput label="Course" value={course} onChangeText={setCourse} />
            <AppTextInput label="Campus / Hostel" value={campus} onChangeText={setCampus} />
            <View style={{ flexDirection: 'row', gap: Spacing.md }}>
              <PrimaryButton
                title="Cancel"
                variant="outline"
                onPress={() => setShowEditAccountModal(false)}
                style={{ flex: 1 }}
              />
              <PrimaryButton
                title="Save"
                onPress={() => {
                  updateProfile({ fullName, course, campus });
                  setShowEditAccountModal(false);
                }}
                style={{ flex: 1 }}
              />
            </View>
          </View>
        </View>
      </Modal>

      {/* Change Password Modal */}
      <Modal
        visible={showPasswordModal}
        transparent
        animationType="fade"
        onRequestClose={() => setShowPasswordModal(false)}
      >
        <View style={styles.modalBackdrop}>
          <View style={styles.modalCard}>
            <Text style={styles.modalTitle}>Change password</Text>
            {passSuccess ? (
              <>
                <Text style={styles.rowLabel}>Password updated successfully.</Text>
                <PrimaryButton title="Close" onPress={() => setShowPasswordModal(false)} />
              </>
            ) : (
              <>
                <PasswordInput
                  label="Current password"
                  value={currPass}
                  onChangeText={setCurrPass}
                />
                <PasswordInput
                  label="New password"
                  value={newPass}
                  onChangeText={setNewPass}
                  error={passError ?? undefined}
                />
                <View style={{ flexDirection: 'row', gap: Spacing.md }}>
                  <PrimaryButton
                    title="Cancel"
                    variant="outline"
                    onPress={() => setShowPasswordModal(false)}
                    style={{ flex: 1 }}
                  />
                  <PrimaryButton
                    title="Update"
                    onPress={() => {
                      setPassError(null);
                      if (newPass.length < 8) {
                        setPassError('New password must be at least 8 characters.');
                        return;
                      }
                      const res = changePassword(currPass, newPass);
                      if (!res.ok) {
                        setPassError(res.error ?? 'Could not change password.');
                        return;
                      }
                      setPassSuccess(true);
                    }}
                    style={{ flex: 1 }}
                  />
                </View>
              </>
            )}
          </View>
        </View>
      </Modal>

      {/* Blocked Users Modal */}
      <Modal
        visible={showBlockedModal}
        transparent
        animationType="fade"
        onRequestClose={() => setShowBlockedModal(false)}
      >
        <View style={styles.modalBackdrop}>
          <View style={styles.modalCard}>
            <Text style={styles.modalTitle}>Blocked Users</Text>
            {blockedIds.length === 0 ? (
              <Text style={styles.emptyText}>You have not blocked any users.</Text>
            ) : (
              blockedIds.map((bid) => {
                const p = profiles.find((x) => x.id === bid);
                return (
                  <View key={bid} style={styles.blockedRow}>
                    <Text style={styles.rowLabel}>{p?.fullName ?? 'Student'}</Text>
                    <PrimaryButton
                      title="Unblock"
                      size="sm"
                      variant="outline"
                      onPress={() => unblockUser(bid)}
                    />
                  </View>
                );
              })
            )}
            <PrimaryButton title="Close" onPress={() => setShowBlockedModal(false)} />
          </View>
        </View>
      </Modal>

      <ConfirmationDialog
        visible={showLogoutDialog}
        title="Log out of Revalue?"
        message="Logging out will end your current session. You can sign back in anytime."
        confirmLabel="Log out"
        onCancel={() => setShowLogoutDialog(false)}
        onConfirm={async () => {
          setShowLogoutDialog(false);
          await logout();
          router.replace('/(auth)/login');
        }}
      />

      <ConfirmationDialog
        visible={showDeleteDialog}
        title="Delete your account?"
        message="This will remove your personal profile and active listings. Legitimate transaction and moderation records are retained safely without exposing your personal info."
        confirmLabel="Delete account"
        destructive
        onCancel={() => setShowDeleteDialog(false)}
        onConfirm={async () => {
          setShowDeleteDialog(false);
          await deleteAccount();
          router.replace('/(auth)/login');
        }}
      />
    </MobileShell>
  );
}

function SettingRow({
  icon,
  label,
  onPress,
}: {
  icon: keyof typeof Ionicons.glyphMap;
  label: string;
  onPress: () => void;
}) {
  return (
    <Pressable onPress={onPress} style={styles.row}>
      <Ionicons name={icon} size={19} color={Colors.deepTeal} />
      <Text style={styles.rowLabel}>{label}</Text>
      <Ionicons name="chevron-forward" size={18} color={Colors.textMuted} />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  scroll: {
    padding: Spacing.lg,
    gap: Spacing.md,
    paddingBottom: Spacing.xxxl,
  },
  sectionTitle: {
    fontFamily: FontFamily.headingBold,
    fontSize: 14,
    color: Colors.textSecondary,
    marginTop: 4,
  },
  card: {
    backgroundColor: Colors.surface,
    borderRadius: Radius.lg,
    borderWidth: 1,
    borderColor: Colors.border,
    overflow: 'hidden',
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.md,
    padding: Spacing.lg,
    borderBottomWidth: 1,
    borderBottomColor: Colors.surfaceMuted,
  },
  switchRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: Spacing.lg,
    paddingVertical: Spacing.md,
    borderBottomWidth: 1,
    borderBottomColor: Colors.surfaceMuted,
  },
  rowLabel: {
    flex: 1,
    fontFamily: FontFamily.bodyMedium,
    fontSize: 14.5,
    color: Colors.textPrimary,
  },
  actionsBox: {
    gap: Spacing.md,
    marginTop: Spacing.lg,
  },
  modalBackdrop: {
    flex: 1,
    backgroundColor: Colors.overlay,
    justifyContent: 'center',
    padding: Spacing.xl,
  },
  modalCard: {
    backgroundColor: Colors.surface,
    borderRadius: Radius.xl,
    padding: Spacing.xl,
    gap: Spacing.md,
  },
  modalTitle: {
    fontFamily: FontFamily.headingBold,
    fontSize: 18,
    color: Colors.deepTeal,
  },
  emptyText: {
    fontFamily: FontFamily.body,
    fontSize: 13.5,
    color: Colors.textSecondary,
  },
  blockedRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
});
