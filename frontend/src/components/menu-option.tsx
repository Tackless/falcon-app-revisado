import type { ComponentProps } from 'react';
import {
  Pressable,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { THEME } from '../constants/theme';

type IconName = ComponentProps<typeof Ionicons>['name'];

interface MenuOptionProps {
  title: string;
  description?: string;
  icon: IconName;
  onPress: () => void;
  disabled?: boolean;
}

export default function MenuOption({
  title,
  description,
  icon,
  onPress,
  disabled = false,
}: MenuOptionProps) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={title}
      accessibilityHint={description}
      accessibilityState={{ disabled }}
      disabled={disabled}
      onPress={onPress}
      style={({ pressed }) => [
        styles.option,
        pressed && !disabled && styles.pressed,
        disabled && styles.disabled,
      ]}
    >
      <View style={styles.iconContainer}>
        <Ionicons
          name={icon}
          size={24}
          color={THEME.colors.primary}
          accessible={false}
        />
      </View>

      <View style={styles.content}>
        <Text style={styles.title}>
          {title}
        </Text>

        {description ? (
          <Text style={styles.description}>
            {description}
          </Text>
        ) : null}
      </View>

      <Ionicons
        name="chevron-forward"
        size={20}
        color={THEME.colors.primary}
        accessible={false}
      />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  option: {
    width: '100%',
    minHeight: 72,
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: THEME.spacing.md,
    paddingHorizontal: THEME.spacing.sm,
    gap: THEME.spacing.md,
    borderRadius: THEME.radius.medium,
    backgroundColor: THEME.colors.white,
  },
  iconContainer: {
    width: 48,
    height: 48,
    borderRadius: THEME.radius.medium,
    backgroundColor: 'rgba(149, 10, 11, 0.07)',
    alignItems: 'center',
    justifyContent: 'center',
    flexShrink: 0,
  },
  content: {
    flex: 1,
    minWidth: 0,
    gap: THEME.spacing.xs,
  },
  title: {
    color: THEME.colors.text,
    fontSize: THEME.typography.size.body,
    fontWeight: THEME.typography.weight.bold,
  },
  description: {
    color: THEME.colors.textSecondary,
    fontSize: THEME.typography.size.caption,
    lineHeight: THEME.typography.lineHeight.caption,
  },
  pressed: {
    backgroundColor: THEME.colors.surface,
    opacity: 0.85,
  },
  disabled: {
    opacity: 0.5,
  },
});