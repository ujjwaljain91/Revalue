import React from 'react';
import { Modal, Pressable, StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Colors, FontFamily, Radius, Shadows, Spacing } from '@/theme/tokens';
import { PrimaryButton } from './Buttons';

export function EmptyState({
  icon = 'cube-outline',
  title,
  message,
  actionLabel,
  onAction,
}: {
  icon?: keyof typeof Ionicons.glyphMap;
  title: string;
  message: string;
  actionLabel?: string;
  onAction?: () => void;
}) {
  return (
    <View style={styles.stateBox}>
      <View style={styles.iconCircle}>
        <Ionicons name={icon} size={28} color={Colors.primary} />
      </View>
      <Text style={styles.stateTitle}>{title}</Text>
      <Text style={styles.stateMessage}>{message}</Text>
      {actionLabel && onAction && (
        <PrimaryButton
          title={actionLabel}
          onPress={onAction}
          size="md"
          style={{ marginTop: Spacing.md }}
        />
      )}
    </View>
  );
}

export function ErrorState({
  message = 'Something went wrong. Check your connection and try again.',
  onRetry,
}: {
  message?: string;
  onRetry?: () => void;
}) {
  return (
    <View style={styles.stateBox}>
      <View style={[styles.iconCircle, { backgroundColor: Colors.lightRed }]}>
        <Ionicons name="cloud-offline-outline" size={28} color={Colors.error} />
      </View>
      <Text style={styles.stateTitle}>Unable to load</Text>
      <Text style={styles.stateMessage}>{message}</Text>
      {onRetry && (
        <PrimaryButton
          title="Try again"
          onPress={onRetry}
          size="md"
          variant="outline"
          style={{ marginTop: Spacing.md }}
        />
      )}
    </View>
  );
}

export function LoadingSkeleton({ count = 3 }: { count?: number }) {
  return (
    <View style={styles.skeletonList}>
      {Array.from({ length: count }).map((_, idx) => (
        <View key={idx} style={styles.skeletonCard}>
          <View style={styles.skeletonImage} />
          <View style={styles.skeletonLines}>
            <View style={[styles.skeletonLine, { width: '75%' }]} />
            <View style={[styles.skeletonLine, { width: '45%' }]} />
            <View style={[styles.skeletonLine, { width: '60%' }]} />
          </View>
        </View>
      ))}
    </View>
  );
}

export function ConfirmationDialog({
  visible,
  title,
  message,
  confirmLabel = 'Confirm',
  cancelLabel = 'Cancel',
  destructive = false,
  loading = false,
  onConfirm,
  onCancel,
}: {
  visible: boolean;
  title: string;
  message: string;
  confirmLabel?: string;
  cancelLabel?: string;
  destructive?: boolean;
  loading?: boolean;
  onConfirm: () => void;
  onCancel: () => void;
}) {
  return (
    <Modal visible={visible} transparent animationType="fade" onRequestClose={onCancel}>
      <Pressable style={styles.modalBackdrop} onPress={onCancel}>
        <Pressable style={styles.modalCard} onPress={() => {}}>
          <Text style={styles.modalTitle}>{title}</Text>
          <Text style={styles.modalMessage}>{message}</Text>
          <View style={styles.modalActions}>
            <PrimaryButton
              title={cancelLabel}
              onPress={onCancel}
              variant="outline"
              size="md"
              style={{ flex: 1 }}
            />
            <PrimaryButton
              title={confirmLabel}
              onPress={onConfirm}
              variant={destructive ? 'danger' : 'primary'}
              size="md"
              loading={loading}
              style={{ flex: 1 }}
            />
          </View>
        </Pressable>
      </Pressable>
    </Modal>
  );
}

export function DemoBanner() {
  return (
    <View style={styles.demoBanner}>
      <Ionicons name="flask-outline" size={14} color={Colors.secondaryDark} />
      <Text style={styles.demoText}>
        Local Demo Mode — Sample campus listings & demo accounts
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  stateBox: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: Spacing.xxxl,
    paddingHorizontal: Spacing.xl,
  },
  iconCircle: {
    width: 60,
    height: 60,
    borderRadius: 30,
    backgroundColor: Colors.lightGreen,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: Spacing.md,
  },
  stateTitle: {
    fontFamily: FontFamily.headingBold,
    fontSize: 17,
    color: Colors.deepTeal,
    textAlign: 'center',
    marginBottom: 6,
  },
  stateMessage: {
    fontFamily: FontFamily.body,
    fontSize: 14,
    color: Colors.textSecondary,
    textAlign: 'center',
    lineHeight: 20,
  },
  skeletonList: {
    gap: Spacing.md,
    paddingVertical: Spacing.sm,
  },
  skeletonCard: {
    flexDirection: 'row',
    backgroundColor: Colors.surface,
    borderRadius: Radius.lg,
    borderWidth: 1,
    borderColor: Colors.border,
    padding: Spacing.md,
    gap: Spacing.md,
  },
  skeletonImage: {
    width: 84,
    height: 84,
    borderRadius: Radius.md,
    backgroundColor: Colors.surfaceMuted,
  },
  skeletonLines: {
    flex: 1,
    justifyContent: 'center',
    gap: 10,
  },
  skeletonLine: {
    height: 12,
    borderRadius: 6,
    backgroundColor: Colors.surfaceMuted,
  },
  modalBackdrop: {
    flex: 1,
    backgroundColor: Colors.overlay,
    alignItems: 'center',
    justifyContent: 'center',
    padding: Spacing.xl,
  },
  modalCard: {
    width: '100%',
    maxWidth: 380,
    backgroundColor: Colors.surface,
    borderRadius: Radius.xl,
    padding: Spacing.xl,
    ...Shadows.elevated,
  },
  modalTitle: {
    fontFamily: FontFamily.headingBold,
    fontSize: 18,
    color: Colors.deepTeal,
    marginBottom: Spacing.sm,
  },
  modalMessage: {
    fontFamily: FontFamily.body,
    fontSize: 14,
    color: Colors.textSecondary,
    lineHeight: 20,
    marginBottom: Spacing.xl,
  },
  modalActions: {
    flexDirection: 'row',
    gap: Spacing.md,
  },
  demoBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    backgroundColor: Colors.lightBlue,
    paddingVertical: 6,
    paddingHorizontal: Spacing.md,
    borderBottomWidth: 1,
    borderBottomColor: Colors.border,
  },
  demoText: {
    fontFamily: FontFamily.bodyMedium,
    fontSize: 11.5,
    color: Colors.secondaryDark,
  },
});
