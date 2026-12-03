import React, { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { AppHeader, MobileShell } from '@/components/Layout';
import { PrimaryButton } from '@/components/Buttons';
import { AppTextInput } from '@/components/Inputs';
import { EmptyState } from '@/components/Feedback';
import { Colors, FontFamily, Radius, Spacing } from '@/theme/tokens';
import { useAppStore, useCurrentUser } from '@/store/useAppStore';

type AdminTab = 'overview' | 'verifications' | 'users' | 'listings' | 'reports' | 'categories' | 'audit';

export default function AdminPanelScreen() {
  const user = useCurrentUser();
  const profiles = useAppStore((s) => s.profiles);
  const listings = useAppStore((s) => s.listings);
  const exchanges = useAppStore((s) => s.exchanges);
  const reports = useAppStore((s) => s.reports);
  const verificationRequests = useAppStore((s) => s.verificationRequests);
  const categories = useAppStore((s) => s.categories);
  const auditLogs = useAppStore((s) => s.auditLogs);

  const adminReviewVerification = useAppStore((s) => s.adminReviewVerification);
  const adminToggleSuspendUser = useAppStore((s) => s.adminToggleSuspendUser);
  const adminSetListingStatus = useAppStore((s) => s.adminSetListingStatus);
  const adminResolveReport = useAppStore((s) => s.adminResolveReport);
  const adminAddCategory = useAppStore((s) => s.adminAddCategory);
  const adminToggleCategory = useAppStore((s) => s.adminToggleCategory);

  const [tab, setTab] = useState<AdminTab>('overview');
  const [newCatName, setNewCatName] = useState('');

  if (!user || user.role !== 'admin') {
    return (
      <MobileShell edges={['top', 'bottom']}>
        <AppHeader title="Admin Panel" showBack />
        <EmptyState
          icon="lock-closed-outline"
          title="Access Restricted"
          message="Only campus moderators with an admin role can access this section."
        />
      </MobileShell>
    );
  }

  const verifiedUsers = profiles.filter((p) => p.verificationStatus === 'verified').length;
  const pendingVerifs = verificationRequests.filter((v) => v.status === 'pending').length;
  const activeListings = listings.filter((l) => l.status === 'active').length;
  const completedExchanges = exchanges.filter((e) => e.status === 'completed').length;
  const pendingReports = reports.filter((r) => r.status === 'pending').length;

  return (
    <MobileShell edges={['top', 'bottom']}>
      <AppHeader title="Admin & Moderation" showBack />

      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        style={styles.tabsBar}
        contentContainerStyle={styles.tabsContent}
      >
        {(
          [
            ['overview', 'Dashboard'],
            ['verifications', `Verifications (${pendingVerifs})`],
            ['reports', `Reports (${pendingReports})`],
            ['users', 'Users'],
            ['listings', 'Listings'],
            ['categories', 'Categories'],
            ['audit', 'Audit Log'],
          ] as [AdminTab, string][]
        ).map(([key, label]) => (
          <Pressable
            key={key}
            onPress={() => setTab(key)}
            style={[styles.chip, tab === key && styles.chipActive]}
          >
            <Text style={[styles.chipText, tab === key && styles.chipTextActive]}>
              {label}
            </Text>
          </Pressable>
        ))}
      </ScrollView>

      <ScrollView contentContainerStyle={styles.scroll}>
        {tab === 'overview' && (
          <View style={styles.metricsGrid}>
            <MetricCard label="Total Users" value={profiles.length} />
            <MetricCard label="Verified Users" value={verifiedUsers} />
            <MetricCard label="Pending Verifs" value={pendingVerifs} />
            <MetricCard label="Active Listings" value={activeListings} />
            <MetricCard label="Completed Exchanges" value={completedExchanges} />
            <MetricCard label="Pending Reports" value={pendingReports} />
          </View>
        )}

        {tab === 'verifications' &&
          verificationRequests.map((req) => (
            <View key={req.id} style={styles.card}>
              <Text style={styles.cardTitle}>{req.userName}</Text>
              <Text style={styles.cardSub}>
                {req.email} · {req.collegeName} · Status: {req.status}
              </Text>
              {req.status === 'pending' && (
                <View style={styles.rowBtns}>
                  <PrimaryButton
                    title="Approve"
                    size="sm"
                    onPress={() => adminReviewVerification(req.id, 'verified')}
                    style={{ flex: 1 }}
                  />
                  <PrimaryButton
                    title="Reject"
                    size="sm"
                    variant="danger"
                    onPress={() => adminReviewVerification(req.id, 'rejected')}
                    style={{ flex: 1 }}
                  />
                </View>
              )}
            </View>
          ))}

        {tab === 'reports' &&
          reports.map((rep) => (
            <View key={rep.id} style={styles.card}>
              <Text style={styles.cardTitle}>
                [{rep.targetType.toUpperCase()}] {rep.targetTitle}
              </Text>
              <Text style={styles.cardSub}>
                Reason: {rep.reason} · Status: {rep.status}
              </Text>
              {rep.status === 'pending' && (
                <View style={styles.rowBtns}>
                  <PrimaryButton
                    title="Resolve"
                    size="sm"
                    onPress={() => adminResolveReport(rep.id, 'resolved', 'Reviewed by admin')}
                    style={{ flex: 1 }}
                  />
                  <PrimaryButton
                    title="Dismiss"
                    size="sm"
                    variant="outline"
                    onPress={() => adminResolveReport(rep.id, 'dismissed', 'No violation found')}
                    style={{ flex: 1 }}
                  />
                </View>
              )}
            </View>
          ))}

        {tab === 'users' &&
          profiles.map((p) => (
            <View key={p.id} style={styles.card}>
              <Text style={styles.cardTitle}>{p.fullName}</Text>
              <Text style={styles.cardSub}>
                {p.email} · {p.verificationStatus} · {p.isSuspended ? 'Suspended' : 'Active'}
              </Text>
              {p.id !== user.id && (
                <PrimaryButton
                  title={p.isSuspended ? 'Restore account' : 'Suspend account'}
                  size="sm"
                  variant={p.isSuspended ? 'secondary' : 'danger'}
                  onPress={() => adminToggleSuspendUser(p.id)}
                />
              )}
            </View>
          ))}

        {tab === 'listings' &&
          listings.map((l) => (
            <View key={l.id} style={styles.card}>
              <Text style={styles.cardTitle}>{l.title}</Text>
              <Text style={styles.cardSub}>
                By {l.ownerName} · Status: {l.status}
              </Text>
              <PrimaryButton
                title={l.status === 'removed' ? 'Restore listing' : 'Remove listing'}
                size="sm"
                variant={l.status === 'removed' ? 'secondary' : 'danger'}
                onPress={() =>
                  adminSetListingStatus(
                    l.id,
                    l.status === 'removed' ? 'active' : 'removed',
                    'Admin moderation'
                  )
                }
              />
            </View>
          ))}

        {tab === 'categories' && (
          <View style={{ gap: Spacing.md }}>
            <View style={styles.card}>
              <AppTextInput
                label="New category name"
                placeholder="e.g. Lab Equipment"
                value={newCatName}
                onChangeText={setNewCatName}
              />
              <PrimaryButton
                title="Add category"
                size="sm"
                onPress={() => {
                  adminAddCategory(newCatName, 'cube-outline');
                  setNewCatName('');
                }}
              />
            </View>
            {categories.map((c) => (
              <View key={c.id} style={styles.catRow}>
                <Text style={styles.cardTitle}>{c.name}</Text>
                <PrimaryButton
                  title={c.isActive ? 'Disable' : 'Enable'}
                  size="sm"
                  variant="outline"
                  onPress={() => adminToggleCategory(c.id)}
                />
              </View>
            ))}
          </View>
        )}

        {tab === 'audit' &&
          auditLogs.map((log) => (
            <View key={log.id} style={styles.card}>
              <Text style={styles.cardTitle}>{log.action}</Text>
              <Text style={styles.cardSub}>
                {log.details} · by {log.adminName}
              </Text>
            </View>
          ))}
      </ScrollView>
    </MobileShell>
  );
}

function MetricCard({ label, value }: { label: string; value: number }) {
  return (
    <View style={styles.metricCard}>
      <Text style={styles.metricValue}>{value}</Text>
      <Text style={styles.metricLabel}>{label}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  tabsBar: {
    maxHeight: 52,
    backgroundColor: Colors.surface,
    borderBottomWidth: 1,
    borderBottomColor: Colors.border,
  },
  tabsContent: {
    paddingHorizontal: Spacing.lg,
    alignItems: 'center',
    gap: 8,
  },
  chip: {
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: Radius.pill,
    backgroundColor: Colors.surfaceMuted,
  },
  chipActive: {
    backgroundColor: Colors.primary,
  },
  chipText: {
    fontFamily: FontFamily.bodyMedium,
    fontSize: 12.5,
    color: Colors.textSecondary,
  },
  chipTextActive: {
    color: Colors.white,
    fontFamily: FontFamily.bodySemiBold,
  },
  scroll: {
    padding: Spacing.lg,
    gap: Spacing.md,
    paddingBottom: Spacing.xxxl,
  },
  metricsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: Spacing.md,
  },
  metricCard: {
    width: '47%',
    backgroundColor: Colors.surface,
    borderRadius: Radius.lg,
    borderWidth: 1,
    borderColor: Colors.border,
    padding: Spacing.lg,
    alignItems: 'center',
  },
  metricValue: {
    fontFamily: FontFamily.headingExtraBold,
    fontSize: 24,
    color: Colors.deepTeal,
  },
  metricLabel: {
    fontFamily: FontFamily.body,
    fontSize: 12,
    color: Colors.textSecondary,
    marginTop: 2,
  },
  card: {
    backgroundColor: Colors.surface,
    borderRadius: Radius.lg,
    borderWidth: 1,
    borderColor: Colors.border,
    padding: Spacing.lg,
    gap: Spacing.sm,
  },
  cardTitle: {
    fontFamily: FontFamily.headingSemiBold,
    fontSize: 15,
    color: Colors.deepTeal,
  },
  cardSub: {
    fontFamily: FontFamily.body,
    fontSize: 13,
    color: Colors.textSecondary,
  },
  rowBtns: {
    flexDirection: 'row',
    gap: Spacing.sm,
    marginTop: 4,
  },
  catRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: Colors.surface,
    borderRadius: Radius.md,
    borderWidth: 1,
    borderColor: Colors.border,
    padding: Spacing.md,
  },
});
