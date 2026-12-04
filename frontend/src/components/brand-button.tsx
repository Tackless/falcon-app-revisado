import type { ComponentProps } from 'react';
import {
  ActivityIndicator,
  Pressable,
  StyleSheet,
  Text,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import BrandGradient from './brand-gradient';
import { THEME } from '../constants/theme';

type IconName = ComponentProps<typeof Ionicons>['name'];

interface BrandButtonProps {
  label: string;
  onPress: () => void;
  loading?: boolean;
  disabled?: boolean;
  icon?: IconName;
}

export default function BrandButton({
  label,
  onPress,
  loading = false,
  disabled = false,
  icon,
}: BrandButtonProps) {
  const blocked = disabled || loading;

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      accessibilityState={{
        disabled: blocked,
        busy: loading,
      }}
      disabled={blocked}
      onPress={onPress}
      style={({ pressed }) => [
        styles.button,
        pressed && !blocked && styles.pressed,
        blocked && styles.disabled,
      ]}
    >
      <BrandGradient style={styles.gradient}>
        {loading ? (
          <ActivityIndicator color={THEME.colors.white} />
        ) : (
          <>
            <Text style={styles.label}>{label}</Text>

            {icon ? (
              <Ionicons
                name={icon}
                size={THEME.layout.iconSize}
                color={THEME.colors.white}
                accessible={false}
              />
            ) : null}
          </>
        )}
      </BrandGradient>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  button: {
    width: '100%',
    borderRadius: THEME.radius.medium,
    overflow: 'hidden',
  },
  gradient: {
    minHeight: THEME.layout.buttonMinHeight,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: THEME.spacing.lg,
    paddingVertical: THEME.spacing.md,
    gap: THEME.spacing.md,
  },
  label: {
    color: THEME.colors.white,
    fontSize: THEME.typography.size.body,
    fontWeight: THEME.typography.weight.bold,
    textAlign: 'center',
    flexShrink: 1,
  },
  pressed: {
    opacity: 0.85,
  },
  disabled: {
    opacity: 0.6,
  },
});
