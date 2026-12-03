import React, { useState } from 'react';
import {
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  TextInputProps,
  View,
  ViewStyle,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Colors, FontFamily, Radius, Spacing } from '@/theme/tokens';

interface AppTextInputProps extends TextInputProps {
  label?: string;
  error?: string;
  helperText?: string;
  leftIcon?: React.ReactNode;
  rightElement?: React.ReactNode;
  containerStyle?: ViewStyle;
}

export function AppTextInput({
  label,
  error,
  helperText,
  leftIcon,
  rightElement,
  containerStyle,
  style,
  multiline,
  ...props
}: AppTextInputProps) {
  const [focused, setFocused] = useState(false);

  return (
    <View style={[styles.wrapper, containerStyle]}>
      {label && <Text style={styles.label}>{label}</Text>}
      <View
        style={[
          styles.inputBox,
          multiline && styles.multilineBox,
          focused && styles.inputBoxFocused,
          Boolean(error) && styles.inputBoxError,
        ]}
      >
        {leftIcon && <View style={styles.iconLeft}>{leftIcon}</View>}
        <TextInput
          placeholderTextColor={Colors.textMuted}
          multiline={multiline}
          onFocus={(e) => {
            setFocused(true);
            props.onFocus?.(e);
          }}
          onBlur={(e) => {
            setFocused(false);
            props.onBlur?.(e);
          }}
          style={[
            styles.input,
            multiline && styles.multilineInput,
            style,
          ]}
          {...props}
        />
        {rightElement && <View style={styles.iconRight}>{rightElement}</View>}
      </View>
      {error ? (
        <Text style={styles.errorText}>{error}</Text>
      ) : helperText ? (
        <Text style={styles.helperText}>{helperText}</Text>
      ) : null}
    </View>
  );
}

export function PasswordInput(
  props: Omit<AppTextInputProps, 'secureTextEntry' | 'rightElement'>
) {
  const [visible, setVisible] = useState(false);

  return (
    <AppTextInput
      {...props}
      secureTextEntry={!visible}
      autoCapitalize="none"
      rightElement={
        <Pressable
          onPress={() => setVisible((v) => !v)}
          hitSlop={8}
          accessibilityLabel={visible ? 'Hide password' : 'Show password'}
        >
          <Ionicons
            name={visible ? 'eye-off-outline' : 'eye-outline'}
            size={20}
            color={Colors.textSecondary}
          />
        </Pressable>
      }
    />
  );
}

interface SearchBarProps {
  value: string;
  onChangeText: (text: string) => void;
  placeholder?: string;
  onSubmit?: () => void;
  onClear?: () => void;
  onPress?: () => void;
  editable?: boolean;
  rightAction?: React.ReactNode;
  containerStyle?: ViewStyle;
}

export function SearchBar({
  value,
  onChangeText,
  placeholder = 'Search products, books, electronics...',
  onSubmit,
  onClear,
  onPress,
  editable = true,
  rightAction,
  containerStyle,
}: SearchBarProps) {
  const content = (
    <View style={[styles.searchContainer, containerStyle]}>
      <Ionicons name="search-outline" size={19} color={Colors.textSecondary} />
      <TextInput
        value={value}
        onChangeText={onChangeText}
        placeholder={placeholder}
        placeholderTextColor={Colors.textMuted}
        editable={editable}
        pointerEvents={editable ? 'auto' : 'none'}
        returnKeyType="search"
        onSubmitEditing={onSubmit}
        style={styles.searchInput}
      />
      {value.length > 0 && editable && (
        <Pressable
          onPress={() => {
            onChangeText('');
            onClear?.();
          }}
          hitSlop={8}
          accessibilityLabel="Clear search"
        >
          <Ionicons name="close-circle" size={18} color={Colors.textMuted} />
        </Pressable>
      )}
      {rightAction}
    </View>
  );

  if (onPress && !editable) {
    return (
      <Pressable onPress={onPress} accessibilityRole="search">
        {content}
      </Pressable>
    );
  }

  return content;
}

const styles = StyleSheet.create({
  wrapper: {
    marginBottom: Spacing.md,
  },
  label: {
    fontFamily: FontFamily.bodySemiBold,
    fontSize: 13,
    color: Colors.textPrimary,
    marginBottom: 6,
  },
  inputBox: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.surface,
    borderWidth: 1.25,
    borderColor: Colors.border,
    borderRadius: Radius.md,
    paddingHorizontal: Spacing.md,
    minHeight: 48,
    overflow: 'hidden',
  },
  multilineBox: {
    alignItems: 'flex-start',
    paddingVertical: Spacing.md,
    minHeight: 100,
  },
  inputBoxFocused: {
    borderColor: Colors.primary,
  },
  inputBoxError: {
    borderColor: Colors.error,
  },
  iconLeft: {
    marginRight: Spacing.sm,
    flexShrink: 0,
  },
  iconRight: {
    marginLeft: Spacing.sm,
    flexShrink: 0,
  },
  input: {
    flex: 1,
    minWidth: 0,
    fontFamily: FontFamily.body,
    fontSize: 15,
    color: Colors.textPrimary,
    paddingVertical: 10,
  },
  multilineInput: {
    textAlignVertical: 'top',
    minHeight: 76,
    paddingVertical: 0,
  },
  errorText: {
    marginTop: 4,
    fontFamily: FontFamily.body,
    fontSize: 12,
    color: Colors.error,
  },
  helperText: {
    marginTop: 4,
    fontFamily: FontFamily.body,
    fontSize: 12,
    color: Colors.textSecondary,
  },
  searchContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.surface,
    borderWidth: 1.25,
    borderColor: Colors.border,
    borderRadius: Radius.lg,
    paddingHorizontal: Spacing.md,
    height: 46,
    gap: Spacing.sm,
  },
  searchInput: {
    flex: 1,
    fontFamily: FontFamily.body,
    fontSize: 14,
    color: Colors.textPrimary,
    paddingVertical: 8,
  },
});
