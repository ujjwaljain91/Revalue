import React, { useMemo, useState } from 'react';
import {
  Image,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { router } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { MobileShell } from '@/components/Layout';
import { AppTextInput } from '@/components/Inputs';
import { PrimaryButton } from '@/components/Buttons';
import { ImageUploader } from '@/components/ImageWidgets';
import { ExchangeTypeBadge, PriceLabel } from '@/components/Badges';
import { Colors, FontFamily, Radius, Shadows, Spacing } from '@/theme/tokens';
import { useAppStore } from '@/store/useAppStore';
import type { ExchangeType, ProductCondition } from '@/types/models';

const EXCHANGE_OPTIONS: {
  type: ExchangeType;
  title: string;
  desc: string;
  tag: string;
  icon: keyof typeof Ionicons.glyphMap;
  bg: string;
  color: string;
}[] = [
  {
    type: 'sell',
    title: 'Sell an item',
    desc: 'Set a fair student price and negotiate offers in chat.',
    tag: 'Most popular',
    icon: 'pricetag-outline',
    bg: Colors.lightGreen,
    color: Colors.primaryDark,
  },
  {
    type: 'lend',
    title: 'Lend / Rent out',
    desc: 'Let peers borrow your item for days or weeks with optional deposit.',
    tag: 'Keep ownership',
    icon: 'time-outline',
    bg: Colors.lightBlue,
    color: Colors.secondaryDark,
  },
  {
    type: 'swap',
    title: 'Swap / Trade',
    desc: 'Exchange your item for something else you need on campus.',
    tag: 'No cash needed',
    icon: 'repeat-outline',
    bg: Colors.lightYellow,
    color: '#9C6300',
  },
  {
    type: 'free',
    title: 'Give away / Donate',
    desc: 'Pass on useful books, lamps, or hostel gear to students for free.',
    tag: 'Community',
    icon: 'gift-outline',
    bg: Colors.lightGreen,
    color: Colors.primary,
  },
  {
    type: 'wanted',
    title: 'Wanted / Request',
    desc: 'Post what you are looking to buy, borrow, or swap.',
    tag: 'Request',
    icon: 'help-circle-outline',
    bg: Colors.surfaceMuted,
    color: Colors.deepTeal,
  },
];

const CONDITIONS: { key: ProductCondition; label: string; hint: string }[] = [
  { key: 'new', label: 'New', hint: 'Unused or sealed' },
  { key: 'like_new', label: 'Like new', hint: 'Barely used, no flaws' },
  { key: 'good', label: 'Good', hint: 'Normal wear, works great' },
  { key: 'fair', label: 'Fair', hint: 'Visible wear, functional' },
  { key: 'needs_repair', label: 'Needs repair', hint: 'For parts or fixing' },
];

const PICKUP_SUGGESTIONS = [
  'Central Library Steps',
  'Main Gate Cafeteria',
  'Student Activity Centre',
  'Hostel Block A',
  'Hostel Block C',
];

const BORROW_PRESETS = [
  { label: '1–3 days', min: '1', max: '3' },
  { label: '1 week', min: '1', max: '7' },
  { label: '2 weeks', min: '3', max: '14' },
  { label: '1 month', min: '7', max: '30' },
];

const STEP_TITLES = [
  'Exchange mode',
  'Product photos',
  'Item details',
  'Terms & pricing',
  'Review & publish',
];

export default function SellScreen() {
  const allCategories = useAppStore((s) => s.categories);
  const categories = useMemo(
    () => allCategories.filter((c) => c.isActive),
    [allCategories]
  );
  const createListing = useAppStore((s) => s.createListing);

  const [step, setStep] = useState(1);
  const [publishedId, setPublishedId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  // Form state
  const [exchangeType, setExchangeType] = useState<ExchangeType>('sell');
  const [requestIntent, setRequestIntent] = useState<'buy' | 'borrow' | 'swap'>('buy');
  const [images, setImages] = useState<string[]>([]);
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [categoryId, setCategoryId] = useState(categories[0]?.id ?? 'cat-1');
  const [brand, setBrand] = useState('');
  const [condition, setCondition] = useState<ProductCondition>('good');
  const [quantity, setQuantity] = useState('1');
  const [campusLocation, setCampusLocation] = useState('');

  // Exchange-specific
  const [price, setPrice] = useState('');
  const [originalPrice, setOriginalPrice] = useState('');
  const [isNegotiable, setIsNegotiable] = useState(true);
  const [minDays, setMinDays] = useState('1');
  const [maxDays, setMaxDays] = useState('7');
  const [deposit, setDeposit] = useState('');
  const [borrowConditions, setBorrowConditions] = useState('');
  const [desiredItem, setDesiredItem] = useState('');
  const [pickupInstructions, setPickupInstructions] = useState('');

  const resetForm = () => {
    setStep(1);
    setPublishedId(null);
    setError(null);
    setTitle('');
    setDescription('');
    setBrand('');
    setCampusLocation('');
    setPrice('');
    setOriginalPrice('');
    setImages([]);
    setDesiredItem('');
    setBorrowConditions('');
    setPickupInstructions('');
    setDeposit('');
  };

  const validateAndNext = () => {
    setError(null);
    if (step === 3) {
      if (title.trim().length < 3) {
        setError('Please enter a product title (at least 3 characters).');
        return;
      }
      if (description.trim().length < 10) {
        setError('Please add a brief description (at least 10 characters).');
        return;
      }
      if (!campusLocation.trim()) {
        setError('Please specify a campus pickup location.');
        return;
      }
    }
    if (step === 4) {
      if (exchangeType === 'sell' && (!price || Number(price) < 0)) {
        setError('Please enter a valid selling price.');
        return;
      }
      if (exchangeType === 'swap' && !desiredItem.trim()) {
        setError('Please describe what item you would like in return.');
        return;
      }
    }
    setStep((s) => Math.min(5, s + 1));
  };

  const handlePublish = (status: 'active' | 'draft') => {
    setError(null);
    const res = createListing({
      title,
      description,
      categoryId,
      exchangeType,
      requestIntent: exchangeType === 'wanted' ? requestIntent : undefined,
      price:
        exchangeType === 'free'
          ? 0
          : exchangeType === 'lend'
          ? deposit
            ? Number(deposit)
            : 0
          : price
          ? Number(price)
          : null,
      originalPrice: originalPrice ? Number(originalPrice) : null,
      isNegotiable,
      condition,
      quantity: Math.max(1, Number(quantity) || 1),
      brand,
      desiredItem,
      borrowingMinDays: exchangeType === 'lend' ? Number(minDays) || 1 : undefined,
      borrowingMaxDays: exchangeType === 'lend' ? Number(maxDays) || 7 : undefined,
      refundableDeposit: deposit ? Number(deposit) : null,
      borrowingConditions: borrowConditions,
      pickupInstructions,
      campusLocation,
      images:
        images.length > 0
          ? images
          : ['https://images.unsplash.com/photo-1513542789411-b6a5d4f31634?auto=format&fit=crop&w=800&q=80'],
      status,
    });

    if (!res.ok) {
      setError(res.error ?? 'Could not publish listing.');
      return;
    }
    if (res.listing) {
      setPublishedId(res.listing.id);
    }
  };

  const discountPreview =
    exchangeType === 'sell' &&
    originalPrice &&
    price &&
    Number(originalPrice) > Number(price) &&
    Number(price) > 0
      ? Math.round(((Number(originalPrice) - Number(price)) / Number(originalPrice)) * 100)
      : null;

  if (publishedId) {
    return (
      <MobileShell edges={['top']}>
        <View style={styles.successContainer}>
          <View style={styles.successHalo}>
            <View style={styles.successCircle}>
              <Ionicons name="checkmark" size={40} color={Colors.white} />
            </View>
          </View>
          <Text style={styles.successTitle}>Your item is now listed on Revalue!</Text>
          <Text style={styles.successSub}>
            Students in your campus community can now discover, message, and send requests for your item.
          </Text>
          <PrimaryButton
            title="View live listing"
            onPress={() => {
              const id = publishedId;
              resetForm();
              router.push(`/listing/${id}`);
            }}
            style={{ width: '100%', marginTop: Spacing.xl }}
          />
          <PrimaryButton
            title="List another item"
            variant="outline"
            onPress={resetForm}
            style={{ width: '100%', marginTop: Spacing.md }}
          />
        </View>
      </MobileShell>
    );
  }

  return (
    <MobileShell edges={['top']}>
      {/* Deep Teal Header with 5-Segment Progress */}
      <View style={styles.headerBanner}>
        <View style={styles.headerTop}>
          <View>
            <Text style={styles.stepPill}>STEP {step} OF 5</Text>
            <Text style={styles.headerTitle}>{STEP_TITLES[step - 1]}</Text>
          </View>
          {step > 1 && (
            <Pressable onPress={resetForm} style={styles.resetBtn}>
              <Text style={styles.resetText}>Reset</Text>
            </Pressable>
          )}
        </View>

        <View style={styles.segmentsRow}>
          {[1, 2, 3, 4, 5].map((s) => (
            <View
              key={s}
              style={[
                styles.segmentBar,
                s <= step ? styles.segmentActive : styles.segmentTodo,
              ]}
            />
          ))}
        </View>
      </View>

      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        style={{ flex: 1 }}
      >
        <ScrollView contentContainerStyle={styles.scroll} keyboardShouldPersistTaps="handled">
          {error && (
            <View style={styles.errorBanner}>
              <Ionicons name="alert-circle" size={18} color={Colors.error} />
              <Text style={styles.errorText}>{error}</Text>
            </View>
          )}

          {step === 1 && (
            <View style={styles.stepBox}>
              <Text style={styles.stepTitle}>How would you like to share?</Text>
              <Text style={styles.stepDesc}>
                Pick the exchange mode that fits best. You can always edit terms later.
              </Text>

              {EXCHANGE_OPTIONS.map((opt) => {
                const active = exchangeType === opt.type;
                return (
                  <Pressable
                    key={opt.type}
                    onPress={() => setExchangeType(opt.type)}
                    style={[styles.optionCard, active && styles.optionCardActive]}
                  >
                    <View style={[styles.optionIcon, { backgroundColor: opt.bg }]}>
                      <Ionicons name={opt.icon} size={22} color={opt.color} />
                    </View>
                    <View style={{ flex: 1, gap: 2 }}>
                      <View style={styles.optionTitleRow}>
                        <Text style={styles.optionTitle}>{opt.title}</Text>
                        <View style={styles.tagBadge}>
                          <Text style={styles.tagBadgeText}>{opt.tag}</Text>
                        </View>
                      </View>
                      <Text style={styles.optionDesc}>{opt.desc}</Text>
                    </View>
                    <Ionicons
                      name={active ? 'checkmark-circle' : 'ellipse-outline'}
                      size={22}
                      color={active ? Colors.primary : Colors.border}
                    />
                  </Pressable>
                );
              })}
            </View>
          )}

          {step === 2 && (
            <View style={styles.card}>
              <Text style={styles.stepTitle}>Add product photos</Text>
              <Text style={styles.stepDesc}>
                Good photos build trust and get faster responses. Add up to 5 photos and choose your cover image.
              </Text>
              <ImageUploader images={images} onChange={setImages} maxImages={5} />

              <View style={styles.tipBox}>
                <Ionicons name="bulb-outline" size={16} color="#9C6300" />
                <Text style={styles.tipText}>
                  Use natural lighting and show any scratches or accessories included.
                </Text>
              </View>
            </View>
          )}

          {step === 3 && (
            <View style={styles.card}>
              <Text style={styles.stepTitle}>Tell students about it</Text>
              <AppTextInput
                label="Product title *"
                placeholder="e.g. Casio Scientific Calculator FX-991EX"
                value={title}
                onChangeText={setTitle}
              />
              <AppTextInput
                label="Description *"
                placeholder="Condition, age, what accessories or notes are included..."
                multiline
                value={description}
                onChangeText={setDescription}
              />

              <Text style={styles.fieldLabel}>Category</Text>
              <View style={styles.chipWrap}>
                {categories.map((c) => {
                  const active = categoryId === c.id;
                  return (
                    <Pressable
                      key={c.id}
                      onPress={() => setCategoryId(c.id)}
                      style={[styles.chip, active && styles.chipActive]}
                    >
                      <Ionicons
                        name={c.icon as keyof typeof Ionicons.glyphMap}
                        size={13}
                        color={active ? Colors.primaryDark : Colors.textSecondary}
                      />
                      <Text style={[styles.chipText, active && styles.chipTextActive]}>
                        {c.name}
                      </Text>
                    </Pressable>
                  );
                })}
              </View>

              <Text style={styles.fieldLabel}>Condition</Text>
              <View style={styles.conditionList}>
                {CONDITIONS.map((c) => {
                  const active = condition === c.key;
                  return (
                    <Pressable
                      key={c.key}
                      onPress={() => setCondition(c.key)}
                      style={[styles.condChip, active && styles.chipActive]}
                    >
                      <Text style={[styles.chipText, active && styles.chipTextActive]}>
                        {c.label}
                      </Text>
                      <Text style={styles.condHint}>{c.hint}</Text>
                    </Pressable>
                  );
                })}
              </View>

              <View style={{ flexDirection: 'row', gap: Spacing.md }}>
                <AppTextInput
                  label="Brand (optional)"
                  placeholder="e.g. Logitech"
                  value={brand}
                  onChangeText={setBrand}
                  containerStyle={{ flex: 2 }}
                />
                <AppTextInput
                  label="Quantity"
                  keyboardType="numeric"
                  value={quantity}
                  onChangeText={setQuantity}
                  containerStyle={{ flex: 1 }}
                />
              </View>

              <AppTextInput
                label="Campus pickup location *"
                placeholder="e.g. Central Library Steps"
                value={campusLocation}
                onChangeText={setCampusLocation}
              />
              <ScrollView
                horizontal
                showsHorizontalScrollIndicator={false}
                contentContainerStyle={{ gap: 6, marginBottom: Spacing.sm }}
              >
                {PICKUP_SUGGESTIONS.map((spot) => (
                  <Pressable
                    key={spot}
                    onPress={() => setCampusLocation(spot)}
                    style={styles.spotPill}
                  >
                    <Ionicons name="location-outline" size={12} color={Colors.secondaryDark} />
                    <Text style={styles.spotText}>{spot}</Text>
                  </Pressable>
                ))}
              </ScrollView>
            </View>
          )}

          {step === 4 && (
            <View style={styles.card}>
              <Text style={styles.stepTitle}>Set exchange terms</Text>
              {exchangeType === 'sell' && (
                <>
                  <AppTextInput
                    label="Selling price (₹) *"
                    placeholder="e.g. 450"
                    keyboardType="numeric"
                    value={price}
                    onChangeText={setPrice}
                  />
                  <AppTextInput
                    label="Original price / MRP (optional)"
                    placeholder="e.g. 1200"
                    keyboardType="numeric"
                    value={originalPrice}
                    onChangeText={setOriginalPrice}
                  />
                  {discountPreview !== null && (
                    <View style={styles.discountPreview}>
                      <Ionicons name="sparkles" size={14} color={Colors.primaryDark} />
                      <Text style={styles.discountPreviewText}>
                        Buyers save {discountPreview}% off original price
                      </Text>
                    </View>
                  )}
                  <Pressable
                    onPress={() => setIsNegotiable((v) => !v)}
                    style={styles.toggleRow}
                  >
                    <View style={{ flex: 1 }}>
                      <Text style={styles.toggleTitle}>Open to price negotiation</Text>
                      <Text style={styles.toggleSub}>
                        Allow students to send offers in chat
                      </Text>
                    </View>
                    <Ionicons
                      name={isNegotiable ? 'checkbox' : 'square-outline'}
                      size={24}
                      color={isNegotiable ? Colors.primary : Colors.textSecondary}
                    />
                  </Pressable>
                </>
              )}

              {exchangeType === 'lend' && (
                <>
                  <Text style={styles.fieldLabel}>Quick duration presets</Text>
                  <View style={styles.chipWrap}>
                    {BORROW_PRESETS.map((p) => (
                      <Pressable
                        key={p.label}
                        onPress={() => {
                          setMinDays(p.min);
                          setMaxDays(p.max);
                        }}
                        style={[
                          styles.chip,
                          minDays === p.min && maxDays === p.max && styles.chipActive,
                        ]}
                      >
                        <Text style={styles.chipText}>{p.label}</Text>
                      </Pressable>
                    ))}
                  </View>

                  <View style={{ flexDirection: 'row', gap: Spacing.md }}>
                    <AppTextInput
                      label="Min days"
                      keyboardType="numeric"
                      value={minDays}
                      onChangeText={setMinDays}
                      containerStyle={{ flex: 1 }}
                    />
                    <AppTextInput
                      label="Max days"
                      keyboardType="numeric"
                      value={maxDays}
                      onChangeText={setMaxDays}
                      containerStyle={{ flex: 1 }}
                    />
                  </View>
                  <AppTextInput
                    label="Refundable deposit (₹, optional)"
                    placeholder="0 if no deposit needed"
                    keyboardType="numeric"
                    value={deposit}
                    onChangeText={setDeposit}
                    helperText="Handled directly between students at handover."
                  />
                  <AppTextInput
                    label="Borrowing conditions"
                    placeholder="e.g. Return in protective case after exams"
                    multiline
                    value={borrowConditions}
                    onChangeText={setBorrowConditions}
                  />
                </>
              )}

              {exchangeType === 'swap' && (
                <>
                  <AppTextInput
                    label="Desired item or category *"
                    placeholder="e.g. Desk lamp, Python textbook, or kettle"
                    value={desiredItem}
                    onChangeText={setDesiredItem}
                  />
                  <Pressable
                    onPress={() => setIsNegotiable((v) => !v)}
                    style={styles.toggleRow}
                  >
                    <View style={{ flex: 1 }}>
                      <Text style={styles.toggleTitle}>Open to price difference</Text>
                      <Text style={styles.toggleSub}>
                        Discuss small top-ups if item values differ
                      </Text>
                    </View>
                    <Ionicons
                      name={isNegotiable ? 'checkbox' : 'square-outline'}
                      size={24}
                      color={isNegotiable ? Colors.primary : Colors.textSecondary}
                    />
                  </Pressable>
                </>
              )}

              {exchangeType === 'free' && (
                <>
                  <View style={styles.freeBanner}>
                    <Ionicons name="gift" size={18} color={Colors.primaryDark} />
                    <Text style={styles.freeBannerText}>
                      This item will be listed as Free for your campus community.
                    </Text>
                  </View>
                  <AppTextInput
                    label="Pickup instructions"
                    placeholder="e.g. Available after 5 PM at Hostel Block A"
                    multiline
                    value={pickupInstructions}
                    onChangeText={setPickupInstructions}
                  />
                </>
              )}

              {exchangeType === 'wanted' && (
                <>
                  <Text style={styles.fieldLabel}>Looking to</Text>
                  <View style={styles.chipWrap}>
                    {(['buy', 'borrow', 'swap'] as const).map((intent) => (
                      <Pressable
                        key={intent}
                        onPress={() => setRequestIntent(intent)}
                        style={[styles.chip, requestIntent === intent && styles.chipActive]}
                      >
                        <Text
                          style={[
                            styles.chipText,
                            requestIntent === intent && styles.chipTextActive,
                            { textTransform: 'capitalize' },
                          ]}
                        >
                          {intent}
                        </Text>
                      </Pressable>
                    ))}
                  </View>
                  <AppTextInput
                    label="Target budget (₹, optional)"
                    placeholder="e.g. 500"
                    keyboardType="numeric"
                    value={price}
                    onChangeText={setPrice}
                  />
                </>
              )}
            </View>
          )}

          {step === 5 && (
            <View style={styles.stepBox}>
              <Text style={styles.stepTitle}>Preview your listing</Text>
              <View style={styles.previewCard}>
                <Image
                  source={{
                    uri:
                      images[0] ??
                      'https://images.unsplash.com/photo-1513542789411-b6a5d4f31634?auto=format&fit=crop&w=800&q=80',
                  }}
                  style={styles.previewImage}
                />
                <View style={styles.previewBody}>
                  <ExchangeTypeBadge type={exchangeType} />
                  <Text style={styles.previewTitle}>{title}</Text>
                  <PriceLabel
                    type={exchangeType}
                    price={
                      exchangeType === 'free'
                        ? 0
                        : exchangeType === 'lend'
                        ? deposit
                          ? Number(deposit)
                          : 0
                        : price
                        ? Number(price)
                        : null
                    }
                    originalPrice={originalPrice ? Number(originalPrice) : null}
                  />
                  <Text style={styles.previewDesc}>{description}</Text>
                  <Text style={styles.previewMeta}>
                    Pickup: {campusLocation} · Qty: {quantity}
                  </Text>
                </View>
              </View>

              <View style={styles.jumpRow}>
                <PrimaryButton
                  title="Edit photos"
                  size="sm"
                  variant="outline"
                  onPress={() => setStep(2)}
                  style={{ flex: 1 }}
                />
                <PrimaryButton
                  title="Edit details"
                  size="sm"
                  variant="outline"
                  onPress={() => setStep(3)}
                  style={{ flex: 1 }}
                />
                <PrimaryButton
                  title="Edit terms"
                  size="sm"
                  variant="outline"
                  onPress={() => setStep(4)}
                  style={{ flex: 1 }}
                />
              </View>

              <PrimaryButton
                title="Publish listing"
                onPress={() => handlePublish('active')}
                style={{ marginTop: Spacing.md }}
              />
              <PrimaryButton
                title="Save as draft"
                variant="outline"
                onPress={() => handlePublish('draft')}
                style={{ marginTop: Spacing.sm }}
              />
            </View>
          )}

          {step < 5 && (
            <View style={styles.navRow}>
              {step > 1 && (
                <PrimaryButton
                  title="Back"
                  variant="outline"
                  onPress={() => setStep((s) => s - 1)}
                  style={{ flex: 1 }}
                />
              )}
              <PrimaryButton
                title="Continue"
                onPress={validateAndNext}
                style={{ flex: 2 }}
              />
            </View>
          )}
        </ScrollView>
      </KeyboardAvoidingView>
    </MobileShell>
  );
}

const styles = StyleSheet.create({
  headerBanner: {
    backgroundColor: Colors.deepTeal,
    paddingHorizontal: Spacing.lg,
    paddingTop: Spacing.md,
    paddingBottom: Spacing.lg,
    gap: Spacing.md,
  },
  headerTop: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  stepPill: {
    fontFamily: FontFamily.bodyBold,
    fontSize: 10.5,
    letterSpacing: 0.8,
    color: Colors.lightGreen,
  },
  headerTitle: {
    fontFamily: FontFamily.headingExtraBold,
    fontSize: 20,
    color: Colors.white,
    marginTop: 2,
  },
  resetBtn: {
    backgroundColor: 'rgba(255,255,255,0.14)',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: Radius.pill,
  },
  resetText: {
    fontFamily: FontFamily.bodySemiBold,
    fontSize: 12,
    color: Colors.white,
  },
  segmentsRow: {
    flexDirection: 'row',
    gap: 6,
  },
  segmentBar: {
    flex: 1,
    height: 4,
    borderRadius: 2,
  },
  segmentActive: {
    backgroundColor: Colors.primary,
  },
  segmentTodo: {
    backgroundColor: 'rgba(255,255,255,0.22)',
  },
  scroll: {
    padding: Spacing.lg,
    paddingBottom: Spacing.section,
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
  errorText: {
    flex: 1,
    fontFamily: FontFamily.bodyMedium,
    fontSize: 13,
    color: Colors.error,
  },
  stepBox: {
    gap: Spacing.sm,
  },
  card: {
    backgroundColor: Colors.surface,
    borderRadius: Radius.xl,
    borderWidth: 1,
    borderColor: Colors.border,
    padding: Spacing.lg,
    gap: Spacing.sm,
    ...Shadows.card,
  },
  stepTitle: {
    fontFamily: FontFamily.headingBold,
    fontSize: 19,
    color: Colors.deepTeal,
    marginBottom: 2,
  },
  stepDesc: {
    fontFamily: FontFamily.body,
    fontSize: 13.5,
    color: Colors.textSecondary,
    lineHeight: 19,
    marginBottom: Spacing.sm,
  },
  optionCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.md,
    backgroundColor: Colors.surface,
    borderWidth: 1.5,
    borderColor: Colors.border,
    borderRadius: Radius.xl,
    padding: Spacing.lg,
    ...Shadows.card,
  },
  optionCardActive: {
    borderColor: Colors.primary,
    backgroundColor: '#FAFEFC',
  },
  optionIcon: {
    width: 44,
    height: 44,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
  },
  optionTitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  optionTitle: {
    fontFamily: FontFamily.headingBold,
    fontSize: 15,
    color: Colors.deepTeal,
  },
  tagBadge: {
    backgroundColor: Colors.surfaceMuted,
    paddingHorizontal: 7,
    paddingVertical: 2,
    borderRadius: Radius.pill,
  },
  tagBadgeText: {
    fontFamily: FontFamily.bodySemiBold,
    fontSize: 10,
    color: Colors.textSecondary,
  },
  optionDesc: {
    fontFamily: FontFamily.body,
    fontSize: 12.5,
    color: Colors.textSecondary,
    lineHeight: 17,
  },
  tipBox: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: Colors.lightYellow,
    padding: Spacing.md,
    borderRadius: Radius.md,
    marginTop: Spacing.sm,
  },
  tipText: {
    flex: 1,
    fontFamily: FontFamily.body,
    fontSize: 12,
    color: '#9C6300',
    lineHeight: 17,
  },
  fieldLabel: {
    fontFamily: FontFamily.bodySemiBold,
    fontSize: 13,
    color: Colors.textPrimary,
    marginTop: 4,
    marginBottom: 4,
  },
  chipWrap: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    marginBottom: Spacing.md,
  },
  chip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    paddingHorizontal: 11,
    paddingVertical: 7,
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
    color: Colors.primaryDark,
    fontFamily: FontFamily.bodySemiBold,
  },
  conditionList: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    marginBottom: Spacing.md,
  },
  condChip: {
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: Radius.md,
    borderWidth: 1,
    borderColor: Colors.border,
    backgroundColor: Colors.surface,
  },
  condHint: {
    fontFamily: FontFamily.body,
    fontSize: 10.5,
    color: Colors.textMuted,
    marginTop: 1,
  },
  spotPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: Colors.lightBlue,
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: Radius.pill,
  },
  spotText: {
    fontFamily: FontFamily.bodyMedium,
    fontSize: 11.5,
    color: Colors.secondaryDark,
  },
  discountPreview: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: Colors.lightGreen,
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: Radius.md,
  },
  discountPreviewText: {
    fontFamily: FontFamily.bodySemiBold,
    fontSize: 12.5,
    color: Colors.primaryDark,
  },
  toggleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: Spacing.sm,
    gap: Spacing.md,
  },
  toggleTitle: {
    fontFamily: FontFamily.bodySemiBold,
    fontSize: 14,
    color: Colors.textPrimary,
  },
  toggleSub: {
    fontFamily: FontFamily.body,
    fontSize: 12,
    color: Colors.textSecondary,
  },
  freeBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: Colors.lightGreen,
    padding: Spacing.md,
    borderRadius: Radius.md,
    marginBottom: Spacing.sm,
  },
  freeBannerText: {
    flex: 1,
    fontFamily: FontFamily.bodyMedium,
    fontSize: 13,
    color: Colors.primaryDark,
  },
  previewCard: {
    backgroundColor: Colors.surface,
    borderRadius: Radius.xl,
    borderWidth: 1,
    borderColor: Colors.border,
    overflow: 'hidden',
    ...Shadows.card,
  },
  previewImage: {
    width: '100%',
    height: 180,
    backgroundColor: Colors.surfaceMuted,
  },
  previewBody: {
    padding: Spacing.lg,
    gap: Spacing.sm,
  },
  previewTitle: {
    fontFamily: FontFamily.headingBold,
    fontSize: 18,
    color: Colors.deepTeal,
  },
  previewDesc: {
    fontFamily: FontFamily.body,
    fontSize: 14,
    color: Colors.textSecondary,
    lineHeight: 20,
  },
  previewMeta: {
    fontFamily: FontFamily.bodyMedium,
    fontSize: 12.5,
    color: Colors.textMuted,
  },
  jumpRow: {
    flexDirection: 'row',
    gap: Spacing.sm,
    marginTop: Spacing.sm,
  },
  navRow: {
    flexDirection: 'row',
    gap: Spacing.md,
    marginTop: Spacing.xl,
  },
  successContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: Spacing.xxl,
  },
  successHalo: {
    width: 112,
    height: 112,
    borderRadius: 56,
    backgroundColor: Colors.lightGreen,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: Spacing.xl,
  },
  successCircle: {
    width: 78,
    height: 78,
    borderRadius: 39,
    backgroundColor: Colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  successTitle: {
    fontFamily: FontFamily.headingExtraBold,
    fontSize: 22,
    color: Colors.deepTeal,
    textAlign: 'center',
    marginBottom: Spacing.sm,
  },
  successSub: {
    fontFamily: FontFamily.body,
    fontSize: 14,
    color: Colors.textSecondary,
    textAlign: 'center',
    lineHeight: 20,
  },
});
