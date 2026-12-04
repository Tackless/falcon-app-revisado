import { useState } from 'react';
import type { ComponentProps, ReactNode } from 'react';
import {
  Pressable,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { THEME } from '../constants/theme';

type IconName = ComponentProps<typeof Ionicons>['name'];

interface CollapsibleCardProps {
  title: string;
  description?: string;
  icon: IconName;
  children: ReactNode;
  defaultExpanded?: boolean;
  showCollapseAction?: boolean;
}

export default function CollapsibleCard({
  title,
  description,
  icon,
  children,
  defaultExpanded = false,
  showCollapseAction = false,
}: CollapsibleCardProps) {
  const [expanded, setExpanded] = useState(defaultExpanded);

  return (
    <View style={styles.card}>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={title}
        accessibilityHint={description}
        accessibilityState={{ expanded }}
        onPress={() => setExpanded((current) => !current)}
        style={({ pressed }) => [
          styles.header,
          pressed && styles.pressed,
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

        <View style={styles.headerContent}>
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
          name={expanded ? 'chevron-up' : 'chevron-down'}
          size={22}
          color={THEME.colors.primary}
          accessible={false}
        />
      </Pressable>

      {expanded && (
        <View style={styles.body}>
          <View style={styles.divider} />

          {children}

          {showCollapseAction && (
            <Pressable
              accessibilityRole="button"
              accessibilityLabel={`Contraer ${title}`}
              onPress={() => setExpanded(false)}
              style={({ pressed }) => [
                styles.collapseButton,
                pressed && styles.pressed,
              ]}
            >
              <Text style={styles.collapseText}>
                Contraer
              </Text>

              <Ionicons
                name="chevron-up"
                size={20}
                color={THEME.colors.primary}
                accessible={false}
              />
            </Pressable>
          )}
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    width: '100%',
    backgroundColor: THEME.colors.white,
    borderRadius: THEME.radius.card,
    padding: THEME.spacing.lg,
    ...THEME.shadows.card,
  },
  header: {
    minHeight: 56,
    flexDirection: 'row',
    alignItems: 'center',
    gap: THEME.spacing.md,
    borderRadius: THEME.radius.medium,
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
  headerContent: {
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
  body: {
    marginTop: THEME.spacing.md,
    gap: THEME.spacing.md,
  },
  divider: {
    height: StyleSheet.hairlineWidth,
    backgroundColor: THEME.colors.border,
  },
  collapseButton: {
    minHeight: THEME.layout.minTouchTarget,
    borderWidth: 1,
    borderColor: THEME.colors.primary,
    borderRadius: THEME.radius.medium,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    padding: THEME.spacing.sm,
    gap: THEME.spacing.sm,
  },
  collapseText: {
    color: THEME.colors.primary,
    fontSize: THEME.typography.size.label,
    fontWeight: THEME.typography.weight.bold,
  },
  pressed: {
    opacity: 0.7,
  },
});