import type { ReactNode } from 'react';
import {
  Platform,
  Pressable,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import MenuOption from '../components/menu-option';
import BrandButton from '../components/brand-button';
import ConnectivityBadge from '../components/connectivity-badge';
import type { ConnectivityState } from '../components/connectivity-badge';
import { THEME } from '../constants/theme';

interface MasScreenProps {
  name: string;
  employeeNumber: string;
  roleLabel: string;
  connectivity: ConnectivityState;
  directoryCount: number;
  newsCount: number;
  pendingCount: number;
  conflictCount: number;
  lastSync: string | null;
  onManageCollaborators?: () => void;
  onAudit?: () => void;
  onTechnicalPanel?: () => void;
  onSynchronize: () => void;
  onLogout: () => void;
  children?: ReactNode;
}

interface MetricProps {
  label: string;
  value: number;
  warning?: boolean;
}

function Metric({
  label,
  value,
  warning = false,
}: MetricProps) {
  return (
    <View style={styles.metric}>
      <Text
        style={[
          styles.metricValue,
          warning && value > 0 && styles.warningValue,
        ]}
      >
        {value}
      </Text>
      <Text style={styles.metricLabel}>{label}</Text>
    </View>
  );
}

export default function MasScreen({
  name,
  employeeNumber,
  roleLabel,
  connectivity,
  directoryCount,
  newsCount,
  pendingCount,
  conflictCount,
  lastSync,
  onManageCollaborators,
  onAudit,
  onTechnicalPanel,
  onSynchronize,
  onLogout,
  children,
}: MasScreenProps) {
  const hasAdministration = Boolean(
    onManageCollaborators || onAudit || onTechnicalPanel,
  );

  const syncing = connectivity === 'syncing';

  const lastSyncLabel = lastSync
    ? new Date(lastSync).toLocaleString()
    : 'Todav\u00eda no realizada';

  return (
    <View style={styles.container}>
      <Text style={styles.screenTitle} accessibilityRole="header">
        {'M\u00e1s'}
      </Text>

      <View style={styles.card}>
        <View style={styles.profile}>
          <View style={styles.avatar}>
            <Ionicons
              name="person-circle-outline"
              size={42}
              color={THEME.colors.primary}
              accessible={false}
            />
          </View>

          <View style={styles.profileContent}>
            <Text style={styles.profileName}>{name}</Text>

            <View style={styles.roleBadge}>
              <Text style={styles.roleLabel}>{roleLabel}</Text>
            </View>

            <Text style={styles.employeeNumber}>
              ID: {employeeNumber}
            </Text>
          </View>
        </View>
      </View>

      {hasAdministration && (
        <View style={styles.section}>
          <Text
            style={styles.sectionTitle}
            accessibilityRole="header"
          >
            {'Administraci\u00f3n'}
          </Text>

          <View style={styles.card}>
            {onManageCollaborators && (
              <MenuOption
                title={'Gesti\u00f3n de colaboradores'}
                description="Administrar cuentas de colaboradores"
                icon="people-outline"
                onPress={onManageCollaborators}
              />
            )}

            {onManageCollaborators &&
              (onAudit || onTechnicalPanel) && (
                <View style={styles.divider} />
              )}

            {onAudit && (
              <MenuOption
                title={'Auditor\u00eda'}
                description={'Consultar la bit\u00e1cora t\u00e9cnica'}
                icon="clipboard-outline"
                onPress={onAudit}
              />
            )}

            {onAudit && onTechnicalPanel && (
              <View style={styles.divider} />
            )}

            {onTechnicalPanel && (
              <MenuOption
                title={'Panel T\u00e9cnico TI'}
                description={'Cat\u00e1logos y herramientas t\u00e9cnicas'}
                icon="settings-outline"
                onPress={onTechnicalPanel}
              />
            )}
          </View>
        </View>
      )}

      <View style={styles.section}>
        <Text
          style={styles.sectionTitle}
          accessibilityRole="header"
        >
          {'Sincronizaci\u00f3n y almacenamiento'}
        </Text>

        <View style={styles.card}>
          <View style={styles.connectionRow}>
            <Text style={styles.connectionLabel}>
              {'Estado de conexi\u00f3n'}
            </Text>
            <ConnectivityBadge state={connectivity} />
          </View>

          <View style={styles.divider} />

          <View style={styles.metricRow}>
            <Metric
              label="Colaboradores"
              value={directoryCount}
            />
            <Metric
              label="Noticias"
              value={newsCount}
            />
          </View>

          <View style={styles.metricRow}>
            <Metric
              label="Por sincronizar"
              value={pendingCount}
              warning
            />
            <Metric
              label="Conflictos"
              value={conflictCount}
              warning
            />
          </View>

          {conflictCount > 0 && (
            <Text style={styles.warning}>
              {'Conflictos conservados para revisi\u00f3n: '}
              {conflictCount}
            </Text>
          )}

          <View style={styles.syncDetail}>
            <Text style={styles.detailLabel}>
              {'\u00daltima sincronizaci\u00f3n'}
            </Text>
            <Text style={styles.detailValue}>
              {lastSyncLabel}
            </Text>
          </View>

          {connectivity === 'offline' && (
            <Text style={styles.warning}>
              {Platform.OS === 'web'
                ? 'Sin conexi\u00f3n: los datos en l\u00ednea no est\u00e1n disponibles. '
                : 'Trabajando con la \u00faltima copia sincronizada. '}
              {'Un login nuevo requiere que la API vuelva a estar disponible.'}
            </Text>
          )}

          <Text style={styles.storageNote}>
            {Platform.OS === 'web'
              ? 'Los datos de esta sesi\u00f3n se mantienen temporalmente en memoria.'
              : 'La copia local permite consultar los datos previamente sincronizados.'}
          </Text>

          <BrandButton
            label="Sincronizar ahora"
            icon="refresh-outline"
            loading={syncing}
            onPress={onSynchronize}
          />
        </View>
      </View>

      {children}

      <View style={styles.section}>
        <Text
          style={styles.sectionTitle}
          accessibilityRole="header"
        >
          {'Sesi\u00f3n'}
        </Text>

        <Pressable
          accessibilityRole="button"
          accessibilityLabel={'Cerrar sesi\u00f3n'}
          onPress={onLogout}
          style={({ pressed }) => [
            styles.logoutButton,
            pressed && styles.pressed,
          ]}
        >
          <Ionicons
            name="log-out-outline"
            size={24}
            color={THEME.colors.primary}
            accessible={false}
          />
          <Text style={styles.logoutText}>
            {'Cerrar sesi\u00f3n'}
          </Text>
        </Pressable>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    width: '100%',
    gap: THEME.spacing.xl,
  },
  screenTitle: {
    color: THEME.colors.text,
    fontSize: THEME.typography.size.title,
    fontWeight: THEME.typography.weight.heavy,
  },
  section: {
    gap: THEME.spacing.md,
  },
  sectionTitle: {
    color: THEME.colors.text,
    fontSize: THEME.typography.size.section,
    fontWeight: THEME.typography.weight.bold,
  },
  card: {
    backgroundColor: THEME.colors.white,
    borderRadius: THEME.radius.card,
    padding: THEME.spacing.lg,
    gap: THEME.spacing.md,
    ...THEME.shadows.card,
  },
  profile: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: THEME.spacing.lg,
  },
  avatar: {
    width: 68,
    height: 68,
    borderRadius: THEME.radius.pill,
    backgroundColor: 'rgba(149, 10, 11, 0.07)',
    alignItems: 'center',
    justifyContent: 'center',
    flexShrink: 0,
  },
  profileContent: {
    flex: 1,
    minWidth: 0,
    gap: THEME.spacing.sm,
  },
  profileName: {
    color: THEME.colors.primary,
    fontSize: 22,
    fontWeight: THEME.typography.weight.heavy,
  },
  roleBadge: {
    alignSelf: 'flex-start',
    backgroundColor: 'rgba(149, 10, 11, 0.07)',
    borderRadius: THEME.radius.pill,
    paddingHorizontal: THEME.spacing.md,
    paddingVertical: THEME.spacing.xs,
    maxWidth: '100%',
  },
  roleLabel: {
    color: THEME.colors.primary,
    fontSize: THEME.typography.size.caption,
    fontWeight: THEME.typography.weight.bold,
  },
  employeeNumber: {
    color: THEME.colors.textSecondary,
    fontSize: THEME.typography.size.label,
  },
  divider: {
    height: StyleSheet.hairlineWidth,
    backgroundColor: THEME.colors.border,
  },
  connectionRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: THEME.spacing.sm,
  },
  connectionLabel: {
    color: THEME.colors.text,
    fontSize: THEME.typography.size.label,
    fontWeight: THEME.typography.weight.semibold,
  },
  metricRow: {
    flexDirection: 'row',
    gap: THEME.spacing.md,
  },
  metric: {
    flex: 1,
    minWidth: 0,
    minHeight: 82,
    backgroundColor: THEME.colors.surface,
    borderRadius: THEME.radius.medium,
    padding: THEME.spacing.md,
    alignItems: 'center',
    justifyContent: 'center',
    gap: THEME.spacing.xs,
  },
  metricValue: {
    color: THEME.colors.primary,
    fontSize: 24,
    fontWeight: THEME.typography.weight.heavy,
  },
  metricLabel: {
    color: THEME.colors.textSecondary,
    fontSize: THEME.typography.size.caption,
    textAlign: 'center',
  },
  warningValue: {
    color: '#A15C00',
  },
  warning: {
    backgroundColor: '#FFF4D6',
    color: '#6A4A00',
    borderRadius: THEME.radius.medium,
    padding: THEME.spacing.md,
    fontSize: THEME.typography.size.label,
    lineHeight: 21,
  },
  syncDetail: {
    gap: THEME.spacing.xs,
  },
  detailLabel: {
    color: THEME.colors.textSecondary,
    fontSize: THEME.typography.size.caption,
  },
  detailValue: {
    color: THEME.colors.text,
    fontSize: THEME.typography.size.label,
    fontWeight: THEME.typography.weight.semibold,
  },
  storageNote: {
    color: THEME.colors.textSecondary,
    fontSize: THEME.typography.size.caption,
    lineHeight: THEME.typography.lineHeight.caption,
  },
  logoutButton: {
    minHeight: THEME.layout.buttonMinHeight,
    borderWidth: 1,
    borderColor: THEME.colors.primary,
    borderRadius: THEME.radius.medium,
    backgroundColor: THEME.colors.white,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: THEME.spacing.sm,
    padding: THEME.spacing.md,
  },
  logoutText: {
    color: THEME.colors.primary,
    fontSize: THEME.typography.size.body,
    fontWeight: THEME.typography.weight.bold,
  },
  pressed: {
    opacity: 0.7,
  },
});