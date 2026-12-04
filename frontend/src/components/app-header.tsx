import { StyleSheet, Text } from 'react-native';

import BrandGradient from './brand-gradient';
import ConnectivityBadge from './connectivity-badge';
import type { ConnectivityState } from './connectivity-badge';
import { THEME } from '../constants/theme';

interface AppHeaderProps {
  connectivity: ConnectivityState;
}

export default function AppHeader({
  connectivity,
}: AppHeaderProps) {
  return (
    <BrandGradient style={styles.header}>
      <Text
        style={styles.brand}
        accessibilityRole="header"
      >
        {'FALC\u00d3N'}
      </Text>

      <ConnectivityBadge state={connectivity} />
    </BrandGradient>
  );
}

const styles = StyleSheet.create({
  header: {
    width: '100%',
    minHeight: 64,
    paddingHorizontal: THEME.spacing.lg,
    paddingVertical: THEME.spacing.md,
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: THEME.spacing.sm,
  },
  brand: {
    color: THEME.colors.white,
    fontSize: 25,
    fontWeight: THEME.typography.weight.heavy,
    letterSpacing: 4,
  },
});
