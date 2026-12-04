import { useEffect, useState } from 'react';
import type { ComponentProps } from 'react';
import {
  ActivityIndicator,
  Pressable,
  StyleSheet,
  Text,
  View,
} from 'react-native';

import { Ionicons } from '@expo/vector-icons';

import AreaComplaintsChart from '../components/area-complaints-chart';
import ComplaintStatusChart from '../components/complaint-status-chart';

import { THEME } from '../constants/theme';
import NewsBanner from '../components/news-banner';
import type { NewsItem } from '../sync/types';

import {
  DashboardError,
  fetchAdminDashboard,
  visibleComplaintCounts,
  type AdminDashboardSummary,
} from '../features/admin/dashboard';

type Props = {
  name: string;
  token: string;
  online: boolean;
  news: readonly NewsItem[];
  onOpenNews: (news: NewsItem) => void;
  onNews: () => void;
  onComplaints: () => void;
  onDirectory: () => void;
  onProfile: () => void;
};

type IconName = ComponentProps<typeof Ionicons>['name'];

const count = (value: number | undefined) =>
  value === undefined ? 'No disponible' : String(value);

function IconBox({ icon }: { icon: IconName }) {
  return (
    <View style={styles.iconBox}>
      <Ionicons
        name={icon}
        size={26}
        color={THEME.colors.primaryDark}
        accessible={false}
      />
    </View>
  );
}

function MetricCard({
  icon,
  value,
  title,
  description,
}: {
  icon: IconName;
  value: number | undefined;
  title: string;
  description: string;
}) {
  return (
    <View style={styles.metricCard}>
      <IconBox icon={icon} />

      <Text
        style={[
          styles.metric,
          value === undefined && styles.unavailable,
        ]}
      >
        {count(value)}
      </Text>

      <Text style={styles.metricTitle}>
        {title}
      </Text>

      <Text style={styles.centerHelp}>
        {description}
      </Text>
    </View>
  );
}

function CategoryBars({
  categories,
}: {
  categories:
    | AdminDashboardSummary['complaints']['categories']
    | undefined;
}) {
  if (categories === undefined) {
    return <Text style={styles.help}>No disponible</Text>;
  }

  if (categories.length === 0) {
    return <Text style={styles.help}>Sin reportes</Text>;
  }

  const max = categories.reduce(
    (result, item) => Math.max(result, item.count),
    0,
  );

  return (
    <View style={styles.categoryList}>
      {categories.map((item) => (
        <View key={item.code} style={styles.category}>
          <View style={styles.categoryHeader}>
            <Text style={styles.categoryName}>
              {item.name}
            </Text>

            <Text style={styles.categoryCount}>
              {item.count}
            </Text>
          </View>

          <View style={styles.track}>
            <View
              style={[
                styles.fill,
                {
                  width: `${max > 0
                    ? (item.count / max) * 100
                    : 0}%`,
                },
              ]}
            />
          </View>
        </View>
      ))}
    </View>
  );
}

export default function AdminDashboardScreen({
  name,
  token,
  online,
  news,
  onOpenNews,
  onNews,
  onComplaints,
  onDirectory,
  onProfile,
}: Props) {
  const [summary, setSummary] =
    useState<AdminDashboardSummary | null>(null);

  const [state, setState] = useState<
    'loading' | 'ready' | 'offline' |
    'session' | 'permission' | 'error'
  >('loading');

  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    let active = true;

    void fetchAdminDashboard(token)
      .then((value) => {
        if (active) {
          setSummary(value);
          setState('ready');
        }
      })
      .catch((error: unknown) => {
        if (!active) return;

        setSummary(null);

        setState(
          error instanceof DashboardError &&
          (error.kind === 'session' ||
            error.kind === 'permission')
            ? error.kind
            : error instanceof DashboardError &&
              error.kind === 'network'
              ? 'offline'
              : 'error',
        );
      });

    return () => {
      active = false;
    };
  }, [token, online, attempt]);

  const retry = () => {
    setSummary(null);
    setState('loading');
    setAttempt((value) => value + 1);
  };

  const actions: {
    title: string;
    icon: IconName;
    action: () => void;
  }[] = [
    {
      title: 'Gestionar Noticias',
      icon: 'newspaper-outline',
      action: onNews,
    },
    {
      title: 'Falc\u00f3n te escucha',
      icon: 'chatbubbles-outline',
      action: onComplaints,
    },
    {
      title: 'Directorio',
      icon: 'people-outline',
      action: onDirectory,
    },
    {
      title: 'Mi perfil',
      icon: 'person-circle-outline',
      action: onProfile,
    },
  ];

  const complaintCounts = summary
    ? visibleComplaintCounts(summary.complaints)
    : null;

  const deadline = summary?.complaints.businessDeadline;
  const severity = summary?.complaints.severity;

  const severityItems = [
    {
      label: 'Baja',
      value: severity?.low,
      color: THEME.colors.success,
    },
    {
      label: 'Media',
      value: severity?.medium,
      color: '#B7791F',
    },
    {
      label: 'Alta',
      value: severity?.high,
      color: THEME.colors.error,
    },
    {
      label: 'Cr\u00edtica',
      value: severity?.critical,
      color: THEME.colors.primaryDark,
    },
    {
      label: 'Sin clasificar',
      value: severity?.unclassified,
      color: THEME.colors.textSecondary,
    },
  ];

  return (
    <View style={styles.root}>
      <View style={styles.welcome}>
        <View style={styles.welcomeText}>
          <Text
            style={styles.greeting}
            accessibilityRole="header"
          >
            {'\u00a1Hola, '}
            {name.trim().split(/\s+/)[0] || 'administrador'}!
          </Text>

          <Text style={styles.roleBadge}>
            Administrador
          </Text>

          <Text style={styles.help}>
            {'Bienvenido al panel de administraci\u00f3n.'}
          </Text>

          <Text
            style={[
              styles.connection,
              {
                color: online
                  ? THEME.colors.success
                  : THEME.colors.textSecondary,
              },
            ]}
          >
            {online ? 'En l\u00ednea' : 'Sin conexi\u00f3n'}
          </Text>

        </View>

        <View style={styles.avatar}>
          <Ionicons
            name="shield-checkmark-outline"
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
        style={styles.section}
        accessibilityRole="header"
      >
        {'Accesos r\u00e1pidos'}
      </Text>

      <View style={styles.grid}>
        {actions.map((item) => (
          <Pressable
            key={item.title}
            style={({ pressed }) => [
              styles.action,
              pressed && styles.pressed,
            ]}
            onPress={item.action}
            accessibilityRole="button"
            accessibilityLabel={item.title}
          >
            <IconBox icon={item.icon} />

            <Text style={styles.actionTitle}>
              {item.title}
            </Text>

          </Pressable>
        ))}
      </View>

      <View style={styles.sectionHeader}>
        <Text
          style={styles.section}
          accessibilityRole="header"
        >
          Resumen general
        </Text>

        <Pressable
          style={styles.linkButton}
          onPress={retry}
          accessibilityRole="button"
          accessibilityLabel="Actualizar indicadores"
        >
          <Ionicons
            name="refresh-outline"
            size={18}
            color={THEME.colors.primaryDark}
            accessible={false}
          />

          <Text style={styles.link}>Actualizar</Text>
        </Pressable>
      </View>

      {state === 'loading' && (
        <View style={styles.message}>
          <ActivityIndicator color={THEME.colors.primary} />
          <Text style={styles.help}>
            {'Cargando indicadores\u2026'}
          </Text>
        </View>
      )}

      {state === 'offline' && (
        <View style={styles.message}>
          <Text style={styles.help}>
            {'Sin conexi\u00f3n. Los indicadores no est\u00e1n disponibles sin conexi\u00f3n.'}
          </Text>

          <Pressable
            style={styles.linkButton}
            onPress={retry}
            accessibilityRole="button"
          >
            <Text style={styles.link}>Reintentar</Text>
          </Pressable>
        </View>
      )}

      {state === 'session' && (
        <Text style={styles.error}>
          {'La sesi\u00f3n expir\u00f3 o fue revocada. Cierra sesi\u00f3n e inicia nuevamente.'}
        </Text>
      )}

      {state === 'permission' && (
        <Text style={styles.error}>
          Tu cuenta ya no tiene permiso para ver estos indicadores.
        </Text>
      )}

      {state === 'error' && (
        <View style={styles.message}>
          <Text style={styles.error}>
            No se pudieron cargar los indicadores.
          </Text>

          <Pressable
            style={styles.linkButton}
            onPress={retry}
            accessibilityRole="button"
          >
            <Text style={styles.link}>Reintentar</Text>
          </Pressable>
        </View>
      )}

      <View style={styles.grid}>
        <MetricCard
          icon="newspaper-outline"
          value={summary?.news.published}
          title="Noticias publicadas"
          description={`Retiradas: ${count(summary?.news.retired)}`}
        />

        <MetricCard
          icon="people-outline"
          value={summary?.directory.active}
          title="Colaboradores activos"
          description="Directorio"
        />
      </View>

      <View style={styles.card}>
        <Text style={styles.cardTitle}>
          {'Falc\u00f3n te escucha'}
        </Text>

        <ComplaintStatusChart
          total={summary?.complaints.total}
          counts={complaintCounts}
        />

        <View style={styles.divider} />

        <Text style={styles.cardTitle}>
          {'Clasificaci\u00f3n por categor\u00eda'}
        </Text>

        <CategoryBars
          categories={summary?.complaints.categories}
        />
      </View>

      <View style={styles.card}>
        <View style={styles.cardHeader}>
          <Ionicons
            name="timer-outline"
            size={24}
            color={THEME.colors.primaryDark}
            accessible={false}
          />

          <Text style={styles.headerTitle}>
            Tiempo de primera respuesta
          </Text>
        </View>

        <Text style={styles.help}>
          {summary
            ? 'Sin datos suficientes'
            : 'No disponible'}
        </Text>
      </View>

      <View style={styles.card}>
        <View style={styles.cardHeader}>
          <Ionicons
            name="calendar-outline"
            size={24}
            color={THEME.colors.primaryDark}
            accessible={false}
          />

          <Text style={styles.headerTitle}>
            {'Plazo de 72 horas h\u00e1biles'}
          </Text>
        </View>

        <Text style={styles.provisional}>
          Indicador provisional
        </Text>

        <Text style={styles.help}>
          {'Casos sin cierre formal. Lunes a viernes, 09:00\u201318:00, Ciudad de M\u00e9xico. No es cumplimiento definitivo de SLA.'}
        </Text>

        <View style={styles.deadlineRow}>
          <View style={styles.deadlineItem}>
            <Text
              style={[
                styles.deadlineValue,
                { color: THEME.colors.success },
                deadline === undefined && styles.unavailable,
              ]}
            >
              {count(deadline?.within)}
            </Text>

            <Text style={styles.centerHelp}>
              Dentro del plazo
            </Text>
          </View>

          <View style={styles.deadlineItem}>
            <Text
              style={[
                styles.deadlineValue,
                { color: THEME.colors.error },
                deadline === undefined && styles.unavailable,
              ]}
            >
              {count(deadline?.overdue)}
            </Text>

            <Text style={styles.centerHelp}>
              Vencidos
            </Text>
          </View>
        </View>

        <Text style={styles.help}>
          {'Pr\u00f3ximo vencimiento: '}
          {deadline?.nextDueAt
            ? new Date(deadline.nextDueAt).toLocaleString(
                'es-MX',
                { timeZone: 'America/Mexico_City' },
              )
            : 'No disponible'}
        </Text>
      </View>

      <View style={styles.card}>
        <Text style={styles.cardTitle}>
          {'Clasificaci\u00f3n por gravedad'}
        </Text>

        {severityItems.map((item) => (
          <View
            key={item.label}
            style={styles.severityRow}
          >
            <View
              style={[
                styles.severityDot,
                { backgroundColor: item.color },
              ]}
            />

            <Text style={styles.severityLabel}>
              {item.label}
            </Text>

            <Text
              style={[
                styles.severityValue,
                { color: item.color },
                item.value === undefined &&
                  styles.unavailable,
              ]}
            >
              {count(item.value)}
            </Text>
          </View>
        ))}
      </View>

      <AreaComplaintsChart
        byArea={summary?.complaints.byArea}
        totalComplaints={summary?.complaints.total}
      />

      {state === 'ready' &&
        summary &&
        summary.news.published === 0 &&
        summary.directory.active === 0 &&
        summary.complaints.open +
          summary.complaints.inProgress +
          summary.complaints.resolved +
          summary.complaints.closed === 0 && (
          <Text style={styles.help}>
            {'Todav\u00eda no hay datos para mostrar.'}
          </Text>
        )}

    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    width: '100%',
    maxWidth: 960,
    alignSelf: 'center',
    gap: THEME.spacing.lg,
  },

  welcome: {
    backgroundColor: THEME.colors.white,
    borderColor: THEME.colors.border,
    borderWidth: 1,
    borderRadius: THEME.radius.card,
    padding: THEME.spacing.lg,
    flexDirection: 'row',
    alignItems: 'center',
    gap: THEME.spacing.md,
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
    backgroundColor: '#FDECEA',
    color: THEME.colors.primaryDark,
    paddingHorizontal: THEME.spacing.sm,
    paddingVertical: THEME.spacing.xs,
    borderRadius: THEME.radius.pill,
    fontSize: 12,
    fontWeight: THEME.typography.weight.semibold,
  },

  avatar: {
    width: 60,
    height: 60,
    borderRadius: THEME.radius.pill,
    backgroundColor: '#FDECEA',
    alignItems: 'center',
    justifyContent: 'center',
  },

  connection: {
    fontSize: 12,
    fontWeight: THEME.typography.weight.semibold,
  },

  section: {
    color: THEME.colors.text,
    fontSize: THEME.typography.size.section,
    fontWeight: THEME.typography.weight.bold,
  },

  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    flexWrap: 'wrap',
    gap: THEME.spacing.sm,
  },

  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    alignItems: 'stretch',
    rowGap: THEME.spacing.md,
  },

  card: {
    width: '100%',
    backgroundColor: THEME.colors.white,
    borderRadius: THEME.radius.large,
    borderWidth: 1,
    borderColor: THEME.colors.border,
    padding: THEME.spacing.lg,
    gap: THEME.spacing.md,
    ...THEME.shadows.card,
  },

  metricCard: {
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

  iconBox: {
    width: 48,
    height: 48,
    backgroundColor: '#FDECEA',
    borderRadius: THEME.radius.medium,
    alignItems: 'center',
    justifyContent: 'center',
  },

  metric: {
    color: THEME.colors.primaryDark,
    fontSize: 28,
    fontWeight: THEME.typography.weight.heavy,
    textAlign: 'center',
  },

  unavailable: {
    fontSize: 12,
    color: THEME.colors.textSecondary,
  },

  metricTitle: {
    color: THEME.colors.text,
    fontSize: 14,
    fontWeight: THEME.typography.weight.bold,
    textAlign: 'center',
  },

  cardTitle: {
    color: THEME.colors.text,
    fontSize: 16,
    fontWeight: THEME.typography.weight.bold,
  },

  cardHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: THEME.spacing.sm,
  },

  headerTitle: {
    flex: 1,
    color: THEME.colors.text,
    fontSize: 16,
    fontWeight: THEME.typography.weight.bold,
  },

  divider: {
    height: 1,
    backgroundColor: THEME.colors.divider,
  },

  categoryList: {
    gap: THEME.spacing.md,
  },

  category: {
    gap: THEME.spacing.xs,
  },

  categoryHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: THEME.spacing.sm,
  },

  categoryName: {
    flex: 1,
    color: THEME.colors.text,
    fontSize: 13,
  },

  categoryCount: {
    color: THEME.colors.primaryDark,
    fontWeight: THEME.typography.weight.bold,
    fontSize: 13,
  },

  track: {
    width: '100%',
    height: 10,
    backgroundColor: THEME.colors.divider,
    borderRadius: THEME.radius.pill,
    overflow: 'hidden',
  },

  fill: {
    height: '100%',
    backgroundColor: THEME.colors.primaryDark,
    borderRadius: THEME.radius.pill,
  },

  provisional: {
    alignSelf: 'flex-start',
    backgroundColor: '#FFF3DC',
    color: '#805500',
    fontSize: 12,
    fontWeight: THEME.typography.weight.semibold,
    paddingHorizontal: THEME.spacing.sm,
    paddingVertical: THEME.spacing.xs,
    borderRadius: THEME.radius.pill,
  },

  deadlineRow: {
    flexDirection: 'row',
    gap: THEME.spacing.sm,
  },

  deadlineItem: {
    flex: 1,
    minHeight: 80,
    backgroundColor: THEME.colors.surface,
    borderRadius: THEME.radius.medium,
    padding: THEME.spacing.sm,
    alignItems: 'center',
    justifyContent: 'center',
    gap: THEME.spacing.xs,
  },

  deadlineValue: {
    fontSize: 24,
    fontWeight: THEME.typography.weight.heavy,
    textAlign: 'center',
  },

  severityRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: THEME.spacing.sm,
  },

  severityDot: {
    width: 10,
    height: 10,
    borderRadius: 5,
  },

  severityLabel: {
    flex: 1,
    color: THEME.colors.text,
    fontSize: 13,
  },

  severityValue: {
    fontSize: 16,
    fontWeight: THEME.typography.weight.bold,
  },

  help: {
    color: THEME.colors.textSecondary,
    fontSize: 13,
    lineHeight: 19,
  },

  centerHelp: {
    color: THEME.colors.textSecondary,
    fontSize: 12,
    lineHeight: 18,
    textAlign: 'center',
  },

  action: {
    width: '48%',
    minHeight: 110,
    alignItems: 'center',
    justifyContent: 'center',
    gap: THEME.spacing.sm,
    padding: THEME.spacing.md,
    backgroundColor: THEME.colors.white,
    borderRadius: THEME.radius.large,
    borderWidth: 1,
    borderColor: THEME.colors.border,
    ...THEME.shadows.card,
  },

  actionTitle: {
    color: THEME.colors.text,
    fontWeight: THEME.typography.weight.bold,
    textAlign: 'center',
    fontSize: 14,
  },

  pressed: {
    opacity: 0.75,
  },

  linkButton: {
    minHeight: THEME.layout.minTouchTarget,
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'flex-start',
    gap: THEME.spacing.xs,
  },

  link: {
    color: THEME.colors.primaryDark,
    fontSize: 14,
    fontWeight: THEME.typography.weight.semibold,
  },

  message: {
    gap: THEME.spacing.sm,
    alignItems: 'flex-start',
  },

  error: {
    color: THEME.colors.error,
    fontSize: 13,
    lineHeight: 19,
  },
});