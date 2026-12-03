import React, { useState } from 'react';
import {
  Image,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import * as ImagePicker from 'expo-image-picker';
import { Colors, FontFamily, Radius, Spacing } from '@/theme/tokens';

export function ImageCarousel({
  images,
  height = 280,
}: {
  images: string[];
  height?: number;
}) {
  const [activeIdx, setActiveIdx] = useState(0);
  const safeImages =
    images.length > 0
      ? images
      : ['https://images.unsplash.com/photo-1513542789411-b6a5d4f31634?auto=format&fit=crop&w=800&q=80'];

  return (
    <View style={[styles.carouselContainer, { height }]}>
      <ScrollView
        horizontal
        pagingEnabled
        showsHorizontalScrollIndicator={false}
        onMomentumScrollEnd={(e) => {
          const width = e.nativeEvent.layoutMeasurement.width || 1;
          const idx = Math.round(e.nativeEvent.contentOffset.x / width);
          setActiveIdx(idx);
        }}
      >
        {safeImages.map((uri, idx) => (
          <Image
            key={`${uri}-${idx}`}
            source={{ uri }}
            style={[styles.carouselImage, { height }]}
            resizeMode="cover"
          />
        ))}
      </ScrollView>
      {safeImages.length > 1 && (
        <View style={styles.dotsRow}>
          {safeImages.map((_, i) => (
            <View
              key={i}
              style={[
                styles.dot,
                i === activeIdx ? styles.dotActive : styles.dotInactive,
              ]}
            />
          ))}
        </View>
      )}
    </View>
  );
}

export function ImageUploader({
  images,
  onChange,
  maxImages = 5,
}: {
  images: string[];
  onChange: (next: string[]) => void;
  maxImages?: number;
}) {
  const [error, setError] = useState<string | null>(null);
  const [picking, setPicking] = useState(false);

  const pickImage = async (fromCamera = false) => {
    setError(null);
    if (images.length >= maxImages) {
      setError(`Maximum ${maxImages} images allowed.`);
      return;
    }

    try {
      setPicking(true);
      const result = fromCamera
        ? await ImagePicker.launchCameraAsync({
            mediaTypes: ['images'],
            quality: 0.75,
            allowsEditing: true,
          })
        : await ImagePicker.launchImageLibraryAsync({
            mediaTypes: ['images'],
            quality: 0.75,
            allowsMultipleSelection: true,
            selectionLimit: maxImages - images.length,
          });

      if (!result.canceled && result.assets.length > 0) {
        const added = result.assets
          .slice(0, maxImages - images.length)
          .map((a) => a.uri);
        onChange([...images, ...added]);
      }
    } catch {
      setError('Could not access image picker. Please check permissions.');
    } finally {
      setPicking(false);
    }
  };

  const removeImage = (index: number) => {
    onChange(images.filter((_, i) => i !== index));
  };

  const setAsCover = (index: number) => {
    if (index === 0) return;
    const copy = [...images];
    const [item] = copy.splice(index, 1);
    copy.unshift(item);
    onChange(copy);
  };

  return (
    <View>
      <View style={styles.uploaderGrid}>
        {images.map((uri, idx) => (
          <View key={`${uri}-${idx}`} style={styles.thumbWrapper}>
            <Image source={{ uri }} style={styles.thumb} />
            {idx === 0 && (
              <View style={styles.coverBadge}>
                <Text style={styles.coverText}>Cover</Text>
              </View>
            )}
            <Pressable
              onPress={() => removeImage(idx)}
              style={styles.removeBtn}
              accessibilityLabel="Remove image"
            >
              <Ionicons name="close" size={14} color={Colors.white} />
            </Pressable>
            {idx > 0 && (
              <Pressable
                onPress={() => setAsCover(idx)}
                style={styles.makeCoverBtn}
              >
                <Text style={styles.makeCoverText}>Set cover</Text>
              </Pressable>
            )}
          </View>
        ))}

        {images.length < maxImages && (
          <Pressable
            onPress={() => pickImage(false)}
            disabled={picking}
            style={styles.addTile}
          >
            <Ionicons name="images-outline" size={24} color={Colors.primary} />
            <Text style={styles.addTileText}>
              {picking ? 'Adding...' : 'Add photo'}
            </Text>
            <Text style={styles.addTileSub}>
              {images.length}/{maxImages}
            </Text>
          </Pressable>
        )}
      </View>

      {error && <Text style={styles.errorText}>{error}</Text>}
    </View>
  );
}

const styles = StyleSheet.create({
  carouselContainer: {
    width: '100%',
    backgroundColor: Colors.surfaceMuted,
    position: 'relative',
  },
  carouselImage: {
    width: 480,
    maxWidth: '100%',
  },
  dotsRow: {
    position: 'absolute',
    bottom: 12,
    alignSelf: 'center',
    flexDirection: 'row',
    gap: 6,
    backgroundColor: 'rgba(23, 67, 74, 0.45)',
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: Radius.pill,
  },
  dot: {
    width: 7,
    height: 7,
    borderRadius: 4,
  },
  dotActive: {
    backgroundColor: Colors.white,
    width: 16,
  },
  dotInactive: {
    backgroundColor: 'rgba(255,255,255,0.55)',
  },
  uploaderGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: Spacing.md,
  },
  thumbWrapper: {
    width: 96,
    height: 96,
    borderRadius: Radius.md,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: Colors.border,
    position: 'relative',
  },
  thumb: {
    width: '100%',
    height: '100%',
  },
  coverBadge: {
    position: 'absolute',
    top: 4,
    left: 4,
    backgroundColor: Colors.primary,
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 6,
  },
  coverText: {
    fontFamily: FontFamily.bodySemiBold,
    fontSize: 10,
    color: Colors.white,
  },
  removeBtn: {
    position: 'absolute',
    top: 4,
    right: 4,
    width: 22,
    height: 22,
    borderRadius: 11,
    backgroundColor: 'rgba(32,43,51,0.75)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  makeCoverBtn: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    backgroundColor: 'rgba(23,67,74,0.75)',
    paddingVertical: 3,
    alignItems: 'center',
  },
  makeCoverText: {
    fontFamily: FontFamily.bodyMedium,
    fontSize: 10,
    color: Colors.white,
  },
  addTile: {
    width: 96,
    height: 96,
    borderRadius: Radius.md,
    borderWidth: 1.5,
    borderStyle: 'dashed',
    borderColor: Colors.primary,
    backgroundColor: Colors.lightGreen,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 2,
  },
  addTileText: {
    fontFamily: FontFamily.bodySemiBold,
    fontSize: 12,
    color: Colors.primaryDark,
  },
  addTileSub: {
    fontFamily: FontFamily.body,
    fontSize: 11,
    color: Colors.textSecondary,
  },
  errorText: {
    marginTop: 6,
    fontFamily: FontFamily.body,
    fontSize: 12,
    color: Colors.error,
  },
});
