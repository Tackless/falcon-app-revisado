import type { ComponentProps } from 'react';
import {
  Pressable,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';

import { THEME } from '../constants/theme';

export type NavigationDestination =
  | 'inicio'
  | 'directorio'
  | 'mi-perfil'
  | 'noticias'
  | 'mas';

type IconName = ComponentProps<typeof Ionicons>['name'];

interface NavigationItem {
  destination: NavigationDestination;
  label: string;
  icon: IconName;
  activeIcon: IconName;
}

interface BottomNavigationProps {
  activePanel: string;
  onNavigate: (destination: NavigationDestination) => void;
}

const ITEMS: readonly NavigationItem[] = [
  {
    destination: 'inicio',
    label: 'Inicio',
    icon: 'home-outline',
    activeIcon: 'home',
  },
  {
    destination: 'directorio',
    label: 'Directorio',
    icon: 'people-outline',
    activeIcon: 'people',
  },
  {
    destination: 'mi-perfil',
    label: 'Tu cuenta',
    icon: 'person-circle-outline',
    activeIcon: 'person-circle',
  },
  {
    destination: 'noticias',
    label: 'Noticias',
    icon: 'newspaper-outline',
    activeIcon: 'newspaper',
  },
  {
    destination: 'mas',
    label: 'M\u00e1s',
    icon: 'menu-outline',
    activeIcon: 'menu',
  },
];

export default function BottomNavigation({
  activePanel,
  onNavigate,
}: BottomNavigationProps) {
  return (
    <View style={styles.container}>
      {ITEMS.map((item) => {
        const selected =
          activePanel === item.destination ||
          (
            item.destination === 'directorio' &&
            activePanel === 'perfil'
          ) ||
          (
            item.destination === 'noticias' &&
            activePanel === 'noticia'
          );

        const color = selected
          ? THEME.colors.primaryDark
          : THEME.colors.textSecondary;

        return (
          <Pressable
            key={item.destination}
            style={({ pressed }) => [
              styles.item,
              pressed && styles.pressed,
            ]}
            onPress={() => onNavigate(item.destination)}
            accessibilityRole="button"
            accessibilityLabel={item.label}
            accessibilityState={{ selected }}
          >
            <View
              style={[
                styles.indicator,
                selected && styles.activeIndicator,
              ]}
            />

            <Ionicons
              name={selected ? item.activeIcon : item.icon}
              size={24}
              color={color}
              accessible={false}
            />

            <Text
              style={[
                styles.label,
                { color },
                selected && styles.activeLabel,
              ]}
            >
              {item.label}
            </Text>
          </Pressable>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    width: '100%',
    flexDirection: 'row',
    backgroundColor: THEME.colors.white,
    borderTopWidth: 1,
    borderTopColor: THEME.colors.border,
    paddingHorizontal: THEME.spacing.xs,
    paddingBottom: THEME.spacing.sm,
  },
  item: {
    flex: 1,
    minHeight: 60,
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: THEME.spacing.xs,
    gap: THEME.spacing.xs,
  },
  indicator: {
    width: 24,
    height: 3,
    borderRadius: THEME.radius.pill,
    backgroundColor: 'transparent',
  },
  activeIndicator: {
    backgroundColor: THEME.colors.primaryDark,
  },
  label: {
    fontSize: 11,
    fontWeight: THEME.typography.weight.medium,
    textAlign: 'center',
  },
  activeLabel: {
    fontWeight: THEME.typography.weight.bold,
  },
  pressed: {
    opacity: 0.65,
  },
});