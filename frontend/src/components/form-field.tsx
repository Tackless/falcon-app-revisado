import { useState } from 'react';
import type { ComponentProps } from 'react';
import {
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import type { TextInputProps } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { THEME } from '../constants/theme';

type IconName = ComponentProps<typeof Ionicons>['name'];

interface FormFieldProps
  extends Omit<TextInputProps, 'style' | 'secureTextEntry'> {
  label: string;
  icon: IconName;
  isPassword?: boolean;
  error?: string;
}

export default function FormField({
  label,
  icon,
  isPassword = false,
  error,
  editable = true,
  onFocus,
  onBlur,
  value,
  ...inputProps
}: FormFieldProps) {
  const [focused, setFocused] = useState(false);
  const [passwordVisible, setPasswordVisible] = useState(false);

  const canRevealPassword =
    isPassword && editable && Boolean(value);

  const [previousCanReveal, setPreviousCanReveal] =
    useState(canRevealPassword);

  if (previousCanReveal !== canRevealPassword) {
    setPreviousCanReveal(canRevealPassword);

    if (!canRevealPassword) {
      setPasswordVisible(false);
    }
  }

  const showPassword =
    canRevealPassword && passwordVisible;

  return (
    <View style={styles.container}>
      <Text style={styles.label}>{label}</Text>

      <View
        style={[
          styles.field,
          focused && styles.fieldFocused,
          error ? styles.fieldError : null,
          !editable && styles.fieldDisabled,
        ]}
      >
        <Ionicons
          name={icon}
          size={THEME.layout.iconSize}
          color={
            focused
              ? THEME.colors.primaryDark
              : THEME.colors.textSecondary
          }
          accessible={false}
        />

        <TextInput
          {...inputProps}
          value={value}
          style={styles.input}
          editable={editable}
          secureTextEntry={isPassword && !showPassword}
          placeholderTextColor={THEME.colors.textMuted}
          accessibilityLabel={label}
          onFocus={(event) => {
            setFocused(true);
            onFocus?.(event);
          }}
          onBlur={(event) => {
            setFocused(false);
            setPasswordVisible(false);
            onBlur?.(event);
          }}
        />

        {isPassword && (
          <Pressable
            style={styles.visibilityButton}
            disabled={!canRevealPassword}
            accessibilityRole="button"
            accessibilityLabel={
              showPassword
                ? 'Ocultar contrase\u00f1a'
                : 'Mostrar contrase\u00f1a'
            }
            accessibilityState={{ disabled: !canRevealPassword }}
            onPress={() => setPasswordVisible((current) => !current)}
          >
            <Ionicons
              name={showPassword ? 'eye-off-outline' : 'eye-outline'}
              size={THEME.layout.iconSize}
              color={THEME.colors.textSecondary}
              accessible={false}
            />
          </Pressable>
        )}
      </View>

      {error ? (
        <Text
          style={styles.error}
          accessibilityLiveRegion="polite"
        >
          {error}
        </Text>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    width: '100%',
    gap: THEME.spacing.sm,
  },
  label: {
    color: THEME.colors.text,
    fontSize: THEME.typography.size.label,
    fontWeight: THEME.typography.weight.semibold,
  },
  field: {
    flexDirection: 'row',
    alignItems: 'center',
    minHeight: THEME.layout.inputMinHeight,
    borderWidth: 1,
    borderColor: THEME.colors.inputBorder,
    borderRadius: THEME.radius.medium,
    backgroundColor: THEME.colors.white,
    paddingLeft: THEME.spacing.lg,
    paddingRight: THEME.spacing.sm,
    gap: THEME.spacing.md,
  },
  fieldFocused: {
    borderColor: THEME.colors.primaryDark,
  },
  fieldError: {
    borderColor: THEME.colors.error,
  },
  fieldDisabled: {
    backgroundColor: THEME.colors.surface,
    opacity: 0.7,
  },
  input: {
    flex: 1,
    minWidth: 0,
    minHeight: THEME.layout.inputMinHeight,
    color: THEME.colors.text,
    fontSize: THEME.typography.size.body,
    paddingVertical: THEME.spacing.md,
    paddingHorizontal: 0,
  },
  visibilityButton: {
    minWidth: THEME.layout.minTouchTarget,
    minHeight: THEME.layout.minTouchTarget,
    alignItems: 'center',
    justifyContent: 'center',
  },
  error: {
    color: THEME.colors.error,
    fontSize: THEME.typography.size.caption,
    lineHeight: THEME.typography.lineHeight.caption,
  },
});
