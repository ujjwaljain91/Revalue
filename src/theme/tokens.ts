/**
 * Revalue Design System Tokens
 *
 * Grounded in the official Revalue brand palette and 8-point spatial grid.
 */

export const Colors = {
  primary: '#13AF7C',
  primaryDark: '#0E8F65',
  secondary: '#1A8CB0',
  secondaryDark: '#146E8B',
  accent: '#FDAF28',
  deepTeal: '#17434A',

  textPrimary: '#202B33',
  textSecondary: '#69777D',
  textMuted: '#8E9CA2',

  background: '#F7FAF9',
  surface: '#FFFFFF',
  surfaceMuted: '#F1F6F4',

  lightGreen: '#EAF7F1',
  lightBlue: '#EAF4F8',
  lightYellow: '#FFF4DF',
  lightRed: '#FDECEC',

  border: '#E2EBE7',
  error: '#D94B4B',
  success: '#13AF7C',
  warning: '#FDAF28',
  white: '#FFFFFF',
  black: '#000000',
  overlay: 'rgba(23, 67, 74, 0.45)',
} as const;

export const Spacing = {
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 20,
  xxl: 24,
  xxxl: 32,
  section: 40,
} as const;

export const Radius = {
  sm: 8,
  md: 12,
  lg: 16,
  xl: 18,
  pill: 9999,
} as const;

export const FontFamily = {
  headingBold: 'Manrope_700Bold',
  headingSemiBold: 'Manrope_600SemiBold',
  headingExtraBold: 'Manrope_800ExtraBold',
  body: 'Inter_400Regular',
  bodyMedium: 'Inter_500Medium',
  bodySemiBold: 'Inter_600SemiBold',
  bodyBold: 'Inter_700Bold',
} as const;

export const Typography = {
  display: {
    fontFamily: FontFamily.headingExtraBold,
    fontSize: 28,
    lineHeight: 34,
    color: Colors.deepTeal,
  },
  h1: {
    fontFamily: FontFamily.headingBold,
    fontSize: 24,
    lineHeight: 30,
    color: Colors.deepTeal,
  },
  h2: {
    fontFamily: FontFamily.headingBold,
    fontSize: 20,
    lineHeight: 26,
    color: Colors.deepTeal,
  },
  h3: {
    fontFamily: FontFamily.headingSemiBold,
    fontSize: 17,
    lineHeight: 22,
    color: Colors.textPrimary,
  },
  body: {
    fontFamily: FontFamily.body,
    fontSize: 15,
    lineHeight: 22,
    color: Colors.textPrimary,
  },
  bodyMedium: {
    fontFamily: FontFamily.bodyMedium,
    fontSize: 15,
    lineHeight: 22,
    color: Colors.textPrimary,
  },
  bodySmall: {
    fontFamily: FontFamily.body,
    fontSize: 13,
    lineHeight: 18,
    color: Colors.textSecondary,
  },
  caption: {
    fontFamily: FontFamily.bodyMedium,
    fontSize: 12,
    lineHeight: 16,
    color: Colors.textSecondary,
  },
  label: {
    fontFamily: FontFamily.bodySemiBold,
    fontSize: 13,
    lineHeight: 18,
    color: Colors.textPrimary,
  },
} as const;

export const Shadows = {
  card: {
    shadowColor: '#17434A',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.06,
    shadowRadius: 8,
    elevation: 2,
  },
  elevated: {
    shadowColor: '#17434A',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.1,
    shadowRadius: 16,
    elevation: 5,
  },
} as const;

export const MAX_MOBILE_WIDTH = 480;
