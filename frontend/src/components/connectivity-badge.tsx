import { StyleSheet, Text, View } from 'react-native';
import { THEME } from '../constants/theme';

export type ConnectivityState =
  | 'initializing'
  | 'online'
  | 'offline'
  | 'syncing';

interface ConnectivityBadgeProps {
  state: ConnectivityState;
}

const STATUS = {
  online: {
    label: 'En l\u00ednea',
    color: THEME.colors.success,
  },
  offline: {
    label: 'Sin conexi\u00f3n',
    color: THEME.colors.textSecondary,
  },
  syncing: {
    label: 'Sincronizando',
    color: '#A15C00',
  },
  initializing: {
    label: 'Iniciando',
    color: '#A15C00',
  },
} as const;

export default function ConnectivityBadge({
  state,
}: ConnectivityBadgeProps) {
  const status = STATUS[state];

  return (
    <View
      style={styles.badge}
      accessible
      accessibilityLabel={`Estado de conexi\u00f3n: ${status.label}`}
      accessibilityLiveRegion="polite"
    >
      <View
        style={[
          styles.dot,
          { backgroundColor: status.color },
        ]}
      />

      <Text style={styles.label}>
        {status.label}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  badge: {
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'center',
    backgroundColor: THEME.colors.white,
    borderRadius: THEME.radius.pill,
    paddingHorizontal: THEME.spacing.md,
    paddingVertical: THEME.spacing.sm,
    gap: THEME.spacing.sm,
    flexShrink: 1,
  },
  dot: {
    width: 8,
    height: 8,
    borderRadius: THEME.radius.pill,
  },
  label: {
    color: THEME.colors.text,
    fontSize: THEME.typography.size.caption,
    fontWeight: THEME.typography.weight.medium,
    flexShrink: 1,
  },
});
