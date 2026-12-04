import {
  Pressable,
  StyleSheet,
  Text,
  View,
  useWindowDimensions,
} from 'react-native';

import { Ionicons } from '@expo/vector-icons';
import type { ComponentProps } from 'react';
import { THEME } from '../constants/theme';
import NewsBanner from '../components/news-banner';
import type { NewsItem } from '../sync/types';

interface InicioProps {
  name: string;
  roleLabel?: string;
  news: readonly NewsItem[];
  onOpenNews: (news: NewsItem) => void;
  onDirectory: () => void;
  onNews: () => void;
  onProfile: () => void;
  onComplaints: () => void;
  onTechnicalPanel?: () => void;
}

type IconName = ComponentProps<typeof Ionicons>['name'];

interface QuickAccessProps {
  title: string;
  description: string;
  icon: IconName;
  onPress: () => void;
  wide?: boolean;
}

function QuickAccess({
  title,
  description,
  icon,
  onPress,
  wide,
}: QuickAccessProps) {
  return (
    <Pressable
      style={({ pressed }) => [
        styles.module,
        wide && styles.wideModule,
        pressed && styles.pressed,
      ]}
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={title}
    >
      <View style={styles.moduleIconContainer}>
        <Ionicons
          name={icon}
          size={26}
          color={THEME.colors.primaryDark}
          accessible={false}
        />
      </View>

      <Text style={styles.moduleTitle}>
        {title}
      </Text>

      <Text style={styles.moduleDescription}>
        {description}
      </Text>
    </Pressable>
  );
}

export default function InicioScreen({
  name,
  roleLabel,
  news,
  onOpenNews,
  onDirectory,
  onNews,
  onProfile,
  onComplaints,
  onTechnicalPanel,
}: InicioProps) {
  const { width } = useWindowDimensions();

  const isTablet =
    width >= THEME.layout.tabletBreakpoint;

  const firstName =
    name.trim().split(/\s+/)[0] || 'colaborador';

  return (
    <View
      style={[
        styles.root,
        isTablet && styles.tabletRoot,
      ]}
    >
      <View style={styles.welcome}>
        <View style={styles.welcomeText}>
          <Text
            style={styles.greeting}
            accessibilityRole="header"
          >
            {'\u00a1Hola, '}{firstName}!
          </Text>

          {roleLabel ? (
            <Text style={styles.roleBadge}>
              {roleLabel}
            </Text>
          ) : null}

          <Text style={styles.description}>
            {'Bienvenido a FALC\u00d3N, tu espacio de informaci\u00f3n y comunicaci\u00f3n interna.'}
          </Text>
        </View>

        <View style={styles.avatar}>
          <Ionicons
            name="person-outline"
            size={32}
            color={THEME.colors.primaryDark}
            accessible={false}
          />
        </View>
      </View>

      <NewsBanner
        news={news}
        onOpenNews={onOpenNews}
        onViewAll={onNews}
      />

      <Text
        style={styles.sectionTitle}
        accessibilityRole="header"
      >
        {'Accesos r\u00e1pidos'}
      </Text>

      <View style={styles.grid}>
        <QuickAccess
          title="Directorio"
          description={'Busca y consulta la informaci\u00f3n de tus compa\u00f1eros.'}
          icon="people-outline"
          onPress={onDirectory}
        />

        <QuickAccess
          title={'Falc\u00f3n te escucha'}
          description="Reporta quejas, sugerencias o incidencias con seguimiento confidencial."
          icon="chatbubbles-outline"
          onPress={onComplaints}
        />

        <QuickAccess
          title="Noticias"
          description={'Consulta los comunicados y novedades del \u00e1rea.'}
          icon="newspaper-outline"
          onPress={onNews}
        />

        <QuickAccess
          title="Mi perfil"
          description={'Gestiona tu informaci\u00f3n personal.'}
          icon="person-circle-outline"
          onPress={onProfile}
        />

        {onTechnicalPanel && (
          <QuickAccess
            title={'Panel T\u00e9cnico TI'}
            description={'Cat\u00e1logos en caliente y bit\u00e1cora t\u00e9cnica.'}
            icon="settings-outline"
            onPress={onTechnicalPanel}
            wide
          />
        )}
      </View>


    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    width: '100%',
    alignSelf: 'center',
    gap: THEME.spacing.lg,
  },

  tabletRoot: {
    maxWidth: 960,
  },

  welcome: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: THEME.colors.white,
    borderRadius: THEME.radius.card,
    padding: THEME.spacing.lg,
    gap: THEME.spacing.md,
    borderWidth: 1,
    borderColor: THEME.colors.border,
    ...THEME.shadows.card,
  },

  welcomeText: {
    flex: 1,
    gap: THEME.spacing.sm,
  },

  greeting: {
    color: THEME.colors.primaryDark,
    fontSize: 24,
    fontWeight: THEME.typography.weight.heavy,
  },

  roleBadge: {
    alignSelf: 'flex-start',
    color: THEME.colors.primaryDark,
    backgroundColor: '#FDECEA',
    paddingHorizontal: THEME.spacing.sm,
    paddingVertical: THEME.spacing.xs,
    borderRadius: THEME.radius.pill,
    fontSize: THEME.typography.size.caption,
    fontWeight: THEME.typography.weight.semibold,
  },

  description: {
    color: THEME.colors.textSecondary,
    fontSize: 13,
    lineHeight: 19,
  },

  avatar: {
    width: 60,
    height: 60,
    borderRadius: THEME.radius.pill,
    backgroundColor: '#FDECEA',
    alignItems: 'center',
    justifyContent: 'center',
  },

  sectionTitle: {
    color: THEME.colors.text,
    fontSize: THEME.typography.size.section,
    fontWeight: THEME.typography.weight.bold,
  },

  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    alignItems: 'stretch',
    rowGap: THEME.spacing.md,
  },

  module: {
    width: '48%',
    minHeight: 164,
    backgroundColor: THEME.colors.white,
    borderRadius: THEME.radius.large,
    borderWidth: 1,
    borderColor: THEME.colors.border,
    padding: THEME.spacing.md,
    alignItems: 'center',
    justifyContent: 'center',
    gap: THEME.spacing.sm,
    ...THEME.shadows.card,
  },

  wideModule: {
    width: '100%',
    minHeight: 130,
  },

  moduleIconContainer: {
    width: 48,
    height: 48,
    backgroundColor: '#FDECEA',
    borderRadius: THEME.radius.medium,
    alignItems: 'center',
    justifyContent: 'center',
  },

  moduleTitle: {
    color: THEME.colors.text,
    fontSize: 15,
    fontWeight: THEME.typography.weight.bold,
    textAlign: 'center',
  },

  moduleDescription: {
    color: THEME.colors.textSecondary,
    fontSize: 12,
    lineHeight: 17,
    textAlign: 'center',
  },

  pressed: {
    opacity: 0.75,
  },
});