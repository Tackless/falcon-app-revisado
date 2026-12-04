import type { ReactNode } from 'react';
import type { StyleProp, ViewStyle } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { BRAND_GRADIENT } from '../constants/colors';

interface BrandGradientProps {
  children: ReactNode;
  style?: StyleProp<ViewStyle>;
}

export default function BrandGradient({
  children,
  style,
}: BrandGradientProps) {
  return (
    <LinearGradient
      colors={BRAND_GRADIENT}
      start={{ x: 0, y: 0.5 }}
      end={{ x: 1, y: 0.5 }}
      style={style}
    >
      {children}
    </LinearGradient>
  );
}