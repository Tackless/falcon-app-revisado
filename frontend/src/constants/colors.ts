export const BRAND_COLORS = {
    graphite: '#2E2F32',
    red: '#F9001D',
    deepRed: '#950A0B',
} as const;

export const COLORS = {
    primary: BRAND_COLORS.deepRed,
    primaryDark: BRAND_COLORS.deepRed,
    accent: BRAND_COLORS.red,
    graphite: BRAND_COLORS.graphite,

    background: '#FFFFFF',
    surface: '#F5F5F5',
    white: '#FFFFFF',
    text: BRAND_COLORS.graphite,
    textSecondary: '#666666',
    textMuted: '#666666',
    border: '#E0E0E0',
    inputBorder: '#D5D5D5',
    divider: '#EEEEEE',
    shadow: '#000000',

    success: '#2E7D32',
    error: '#D32F2F',
} as const;

export const BRAND_GRADIENT = [
    BRAND_COLORS.red,
    BRAND_COLORS.deepRed,
] as const;
