import React, { useMemo, useState } from 'react';
import { Modal, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { AppHeader, MobileShell } from '@/components/Layout';
import { PrimaryButton } from '@/components/Buttons';
import { EmptyState } from '@/components/Feedback';
import { Colors, FontFamily, Radius, Shadows, Spacing } from '@/theme/tokens';
import { useAppStore, useCurrentUser } from '@/store/useAppStore';
import type { RedeemedReward, RewardItem } from '@/types/models';

type RewardTab = 'all' | 'merchandise' | 'campus_coupon' | 'brand_voucher' | 'mine';

const TABS: { key: RewardTab; label: string }[] = [
  { key: 'all', label: 'All Rewards' },
  { key: 'merchandise', label: 'Merchandise' },
  { key: 'campus_coupon', label: 'Campus Coupons' },
  { key: 'brand_voucher', label: 'Brand Vouchers' },
  { key: 'mine', label: 'My Vouchers' },
];

export default function RewardsStoreScreen() {
  const user = useCurrentUser();
  const rewardsCatalog = useAppStore((s) => s.rewardsCatalog);
  const redeemedRewards = useAppStore((s) => s.redeemedRewards);
  const redeemRewardItem = useAppStore((s) => s.redeemRewardItem);

  const [tab, setTab] = useState<RewardTab>('all');
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [justRedeemed, setJustRedeemed] = useState<RedeemedReward | null>(null);

  const balance = user?.coinsBalance ?? 0;

  const myVouchers = useMemo(
    () => redeemedRewards.filter((r) => r.userId === user?.id),
    [redeemedRewards, user]
  );

  const filteredCatalog = useMemo(() => {
    if (tab === 'all') return rewardsCatalog;
    return rewardsCatalog.filter((r) => r.category === tab);
  }, [rewardsCatalog, tab]);

  const handleRedeem = (item: RewardItem) => {
    setErrorMsg(null);
    const res = redeemRewardItem(item.id);
    if (!res.ok) {
      setErrorMsg(res.error ?? 'Could not redeem reward.');
      return;
    }
    if (res.redeemed) {
      setJustRedeemed(res.redeemed);
    }
  };

  return (
    <MobileShell edges={['top', 'bottom']}>
      <AppHeader title="Rewards Store" showBack />

      <ScrollView contentContainerStyle={styles.scroll} showsVerticalScrollIndicator={false}>
        {/* Deep Teal Coins Banner */}
        <View style={styles.heroCard}>
          <View style={styles.heroTop}>
            <View style={styles.coinCircle}>
              <Ionicons name="sparkles" size={24} color={Colors.accent} />
            </View>
            <View style={{ flex: 1 }}>
              <Text style={styles.heroLabel}>Your Revalue Coins</Text>
              <Text style={styles.heroBalance}>{balance} Coins</Text>
            </View>
          </View>
          <Text style={styles.heroSub}>
            Earn +40 to +60 coins every time you buy, sell, borrow, swap, or donate on campus. Redeem coins for official Revalue merch and partner coupons!
          </Text>
        </View>

        {errorMsg && (
          <View style={styles.errorBanner}>
            <Ionicons name="alert-circle" size={18} color={Colors.error} />
            <Text style={styles.errorText}>{errorMsg}</Text>
          </View>
        )}

        {/* Filter Tabs */}
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.tabsRow}
        >
          {TABS.map((t) => {
            const active = tab === t.key;
            return (
              <Pressable
                key={t.key}
                onPress={() => {
                  setErrorMsg(null);
                  setTab(t.key);
                }}
                style={[styles.tabChip, active && styles.tabChipActive]}
              >
                <Text style={[styles.tabText, active && styles.tabTextActive]}>
                  {t.label}
                  {t.key === 'mine' && myVouchers.length > 0 ? ` (${myVouchers.length})` : ''}
                </Text>
              </Pressable>
            );
          })}
        </ScrollView>

        {tab === 'mine' ? (
          myVouchers.length === 0 ? (
            <EmptyState
              icon="ticket-outline"
              title="No redeemed vouchers yet"
              message="Redeem your Revalue Coins for merchandise or campus coupons to see your voucher codes here."
            />
          ) : (
            <View style={styles.list}>
              {myVouchers.map((v) => (
                <View key={v.id} style={styles.voucherCard}>
                  <View style={{ flex: 1, gap: 3 }}>
                    <Text style={styles.voucherPartner}>{v.partner}</Text>
                    <Text style={styles.voucherTitle}>{v.rewardTitle}</Text>
                    <Text style={styles.voucherDate}>
                      Redeemed on {new Date(v.redeemedAt).toLocaleDateString()} · {v.costCoins} Coins
                    </Text>
                  </View>
                  <View style={styles.codeBox}>
                    <Text style={styles.codeLabel}>CODE</Text>
                    <Text style={styles.codeText}>{v.voucherCode}</Text>
                  </View>
                </View>
              ))}
            </View>
          )
        ) : (
          <View style={styles.list}>
            {filteredCatalog.map((item) => {
              const canAfford = balance >= item.costCoins;
              const iconBg =
                item.category === 'merchandise'
                  ? Colors.lightGreen
                  : item.category === 'campus_coupon'
                  ? Colors.lightYellow
                  : Colors.lightBlue;
              const iconColor =
                item.category === 'merchandise'
                  ? Colors.primaryDark
                  : item.category === 'campus_coupon'
                  ? '#9C6300'
                  : Colors.secondaryDark;

              return (
                <View key={item.id} style={styles.rewardCard}>
                  <View style={[styles.rewardIcon, { backgroundColor: iconBg }]}>
                    <Ionicons
                      name={item.icon as keyof typeof Ionicons.glyphMap}
                      size={24}
                      color={iconColor}
                    />
                  </View>
                  <View style={{ flex: 1, gap: 3 }}>
                    <Text style={styles.partnerText}>{item.partner}</Text>
                    <Text style={styles.rewardTitle}>{item.title}</Text>
                    <Text style={styles.rewardDesc}>{item.description}</Text>
                    <View style={styles.rewardFooter}>
                      <View style={styles.costPill}>
                        <Ionicons name="sparkles" size={12} color="#9C6300" />
                        <Text style={styles.costText}>{item.costCoins} Coins</Text>
                      </View>
                      <PrimaryButton
                        title={canAfford ? 'Redeem' : `Need ${item.costCoins - balance} more`}
                        size="sm"
                        variant={canAfford ? 'primary' : 'outline'}
                        disabled={!canAfford}
                        onPress={() => handleRedeem(item)}
                      />
                    </View>
                  </View>
                </View>
              );
            })}
          </View>
        )}
      </ScrollView>

      {/* Redemption Success Modal */}
      <Modal
        visible={Boolean(justRedeemed)}
        transparent
        animationType="fade"
        onRequestClose={() => setJustRedeemed(null)}
      >
        <View style={styles.modalBackdrop}>
          <View style={styles.modalCard}>
            <View style={styles.successCircle}>
              <Ionicons name="gift" size={32} color={Colors.white} />
            </View>
            <Text style={styles.modalTitle}>Reward Redeemed!</Text>
            <Text style={styles.modalSub}>{justRedeemed?.rewardTitle}</Text>
            <View style={styles.modalCodeBox}>
              <Text style={styles.codeLabel}>YOUR VOUCHER CODE</Text>
              <Text style={styles.modalCode}>{justRedeemed?.voucherCode}</Text>
            </View>
            <PrimaryButton
              title="View in My Vouchers"
              onPress={() => {
                setJustRedeemed(null);
                setTab('mine');
              }}
              style={{ width: '100%' }}
            />
          </View>
        </View>
      </Modal>
    </MobileShell>
  );
}

const styles = StyleSheet.create({
  scroll: {
    padding: Spacing.lg,
    gap: Spacing.md,
    paddingBottom: Spacing.xxxl,
  },
  heroCard: {
    backgroundColor: Colors.deepTeal,
    borderRadius: Radius.xl,
    padding: Spacing.xl,
    gap: Spacing.md,
    ...Shadows.elevated,
  },
  heroTop: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.md,
  },
  coinCircle: {
    width: 50,
    height: 50,
    borderRadius: 25,
    backgroundColor: 'rgba(253, 175, 40, 0.18)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  heroLabel: {
    fontFamily: FontFamily.bodyMedium,
    fontSize: 12.5,
    color: 'rgba(255,255,255,0.78)',
  },
  heroBalance: {
    fontFamily: FontFamily.headingExtraBold,
    fontSize: 26,
    color: Colors.white,
  },
  heroSub: {
    fontFamily: FontFamily.body,
    fontSize: 13,
    lineHeight: 19,
    color: 'rgba(255,255,255,0.85)',
  },
  errorBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: Colors.lightRed,
    padding: Spacing.md,
    borderRadius: Radius.md,
  },
  errorText: {
    flex: 1,
    fontFamily: FontFamily.bodyMedium,
    fontSize: 13,
    color: Colors.error,
  },
  tabsRow: {
    gap: 8,
    paddingVertical: 4,
  },
  tabChip: {
    paddingHorizontal: 13,
    paddingVertical: 8,
    borderRadius: Radius.pill,
    backgroundColor: Colors.surface,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  tabChipActive: {
    backgroundColor: Colors.primary,
    borderColor: Colors.primary,
  },
  tabText: {
    fontFamily: FontFamily.bodyMedium,
    fontSize: 12.5,
    color: Colors.textSecondary,
  },
  tabTextActive: {
    fontFamily: FontFamily.bodySemiBold,
    color: Colors.white,
  },
  list: {
    gap: Spacing.md,
  },
  rewardCard: {
    flexDirection: 'row',
    gap: Spacing.md,
    backgroundColor: Colors.surface,
    borderRadius: Radius.xl,
    borderWidth: 1,
    borderColor: Colors.border,
    padding: Spacing.lg,
    ...Shadows.card,
  },
  rewardIcon: {
    width: 48,
    height: 48,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
  },
  partnerText: {
    fontFamily: FontFamily.bodySemiBold,
    fontSize: 11,
    color: Colors.secondary,
    textTransform: 'uppercase',
  },
  rewardTitle: {
    fontFamily: FontFamily.headingBold,
    fontSize: 15.5,
    color: Colors.deepTeal,
  },
  rewardDesc: {
    fontFamily: FontFamily.body,
    fontSize: 12.5,
    color: Colors.textSecondary,
    lineHeight: 18,
  },
  rewardFooter: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: Spacing.sm,
  },
  costPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: Colors.lightYellow,
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: Radius.pill,
  },
  costText: {
    fontFamily: FontFamily.bodyBold,
    fontSize: 12,
    color: '#9C6300',
  },
  voucherCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.md,
    backgroundColor: Colors.surface,
    borderRadius: Radius.xl,
    borderWidth: 1,
    borderColor: Colors.border,
    padding: Spacing.lg,
    ...Shadows.card,
  },
  voucherPartner: {
    fontFamily: FontFamily.bodySemiBold,
    fontSize: 11,
    color: Colors.secondary,
  },
  voucherTitle: {
    fontFamily: FontFamily.headingBold,
    fontSize: 14.5,
    color: Colors.deepTeal,
  },
  voucherDate: {
    fontFamily: FontFamily.body,
    fontSize: 11.5,
    color: Colors.textMuted,
  },
  codeBox: {
    backgroundColor: Colors.lightGreen,
    borderWidth: 1,
    borderStyle: 'dashed',
    borderColor: Colors.primary,
    borderRadius: Radius.md,
    paddingHorizontal: 10,
    paddingVertical: 8,
    alignItems: 'center',
  },
  codeLabel: {
    fontFamily: FontFamily.bodyBold,
    fontSize: 9.5,
    color: Colors.primaryDark,
  },
  codeText: {
    fontFamily: FontFamily.headingExtraBold,
    fontSize: 13,
    color: Colors.deepTeal,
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
    padding: Spacing.xxl,
    alignItems: 'center',
    gap: Spacing.md,
  },
  successCircle: {
    width: 64,
    height: 64,
    borderRadius: 32,
    backgroundColor: Colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  modalTitle: {
    fontFamily: FontFamily.headingExtraBold,
    fontSize: 20,
    color: Colors.deepTeal,
  },
  modalSub: {
    fontFamily: FontFamily.bodyMedium,
    fontSize: 14,
    color: Colors.textSecondary,
    textAlign: 'center',
  },
  modalCodeBox: {
    width: '100%',
    backgroundColor: Colors.lightGreen,
    borderWidth: 1.5,
    borderStyle: 'dashed',
    borderColor: Colors.primary,
    borderRadius: Radius.lg,
    padding: Spacing.lg,
    alignItems: 'center',
    gap: 4,
  },
  modalCode: {
    fontFamily: FontFamily.headingExtraBold,
    fontSize: 22,
    letterSpacing: 2,
    color: Colors.deepTeal,
  },
});
