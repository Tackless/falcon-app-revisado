import { COLORS, BRAND_COLORS, BRAND_GRADIENT } from './colors';

export const SPACING = {
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 24,
  xxl: 32,
  xxxl: 48,
} as const;

export const RADIUS = {
  small: 8,
  medium: 12,
  large: 16,
  card: 20,
  pill: 999,
} as const;

export const TYPOGRAPHY = {
  size: {
    caption: 12,
    label: 14,
    body: 16,
    subtitle: 18,
    section: 20,
    title: 28,
    brand: 32,
  },
  weight: {
    regular: '400',
    medium: '500',
    semibold: '600',
    bold: '700',
    heavy: '800',
  },
  lineHeight: {
    caption: 18,
    body: 24,
    title: 36,
  },
} as const;

export const LAYOUT = {
  tabletBreakpoint: 600,
  loginMaxWidth: 480,
  screenPadding: 20,
  tabletPadding: 32,
  inputMinHeight: 56,
  buttonMinHeight: 56,
  minTouchTarget: 48,
  iconSize: 22,
} as const;

export const SHADOWS = {
  card: {
    shadowColor: COLORS.shadow,
    shadowOffset: {
      width: 0,
      height: 4,
    },
    shadowOpacity: 0.08,
    shadowRadius: 12,
    elevation: 3,
  },
} as const;

export const THEME = {
  colors: COLORS,
  brand: BRAND_COLORS,
  gradient: BRAND_GRADIENT,
  spacing: SPACING,
  radius: RADIUS,
  typography: TYPOGRAPHY,
  layout: LAYOUT,
  shadows: SHADOWS,
} as const;
