import {
  Image,
  Platform,
  StyleSheet,
  Text,
  View,
  useWindowDimensions,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import FormField from '../components/form-field';
import BrandButton from '../components/brand-button';
import BrandGradient from '../components/brand-gradient';
import ConnectivityBadge from '../components/connectivity-badge';
import type { ConnectivityState } from '../components/connectivity-badge';
import { THEME } from '../constants/theme';

interface LoginScreenProps {
  employeeId: string;
  password: string;
  loading: boolean;
  connectivity: ConnectivityState;
  sessionMessage?: string;
  onEmployeeIdChange: (value: string) => void;
  onPasswordChange: (value: string) => void;
  onLogin: () => void;
}

export default function LoginScreen({
  employeeId,
  password,
  loading,
  connectivity,
  sessionMessage,
  onEmployeeIdChange,
  onPasswordChange,
  onLogin,
}: LoginScreenProps) {
  const { width } = useWindowDimensions();

  const isTablet =
    width >= THEME.layout.tabletBreakpoint;

  return (
    <View
      style={[
        styles.container,
        isTablet && styles.tabletContainer,
      ]}
    >
      <View
        style={[
          styles.hero,
          isTablet && styles.tabletHero,
        ]}
      >
        <Image
          source={require('../../assets/login-hero.jpg')}
          style={styles.heroImage}
          resizeMode="cover"
          accessibilityLabel="Instalaciones de FALCÓN"
        />

        <BrandGradient style={styles.heroOverlay}>
          <View />
        </BrandGradient>

        <View style={styles.connectivity}>
          <ConnectivityBadge state={connectivity} />
        </View>

        <View style={styles.heroIdentity}>
          <Text style={styles.brandName}>
            FALCÓN
          </Text>

        </View>
      </View>

      <View
        style={[
          styles.card,
          isTablet && styles.tabletCard,
        ]}
      >
        <View style={styles.intro}>
          <Text
            style={styles.title}
            accessibilityRole="header"
          >
            Bienvenidos
          </Text>

          <Text style={styles.subtitle}>
            Accede a tu cuenta personal
          </Text>
        </View>

        {sessionMessage ? (
          <View
            style={styles.notice}
            accessibilityLiveRegion="polite"
          >
            <Ionicons
              name="information-circle-outline"
              size={22}
              color="#6A4A00"
              accessible={false}
            />

            <Text style={styles.noticeText}>
              {sessionMessage}
            </Text>
          </View>
        ) : null}

        <View style={styles.form}>
          <FormField
            label="ID de empleado"
            icon="id-card-outline"
            placeholder="Escribe tu ID"
            value={employeeId}
            onChangeText={onEmployeeIdChange}
            autoCapitalize="characters"
            autoCorrect={false}
            maxLength={50}
            editable={!loading}
            returnKeyType="next"
          />

          <FormField
            label="Contraseña"
            icon="lock-closed-outline"
            placeholder="Tu contraseña"
            value={password}
            onChangeText={onPasswordChange}
            isPassword
            autoCapitalize="none"
            autoCorrect={false}
            maxLength={128}
            editable={!loading}
            returnKeyType="done"
          />

          <BrandButton
            label="Iniciar sesión"
            icon="arrow-forward-outline"
            loading={loading}
            disabled={loading}
            onPress={onLogin}
          />
        </View>

        <View style={styles.separator} />

        <View style={styles.security}>
          <Ionicons
            name="shield-checkmark-outline"
            size={24}
            color={THEME.colors.primaryDark}
            accessible={false}
          />

          <View style={styles.securityContent}>
            <Text style={styles.securityTitle}>
              Acceso seguro
            </Text>

            <Text style={styles.securityText}>
              {Platform.OS === 'web'
                ? 'La sesi\u00f3n Web solo permanece en memoria y requiere conexi\u00f3n.'
                : 'Las contrase\u00f1as nunca se guardan localmente. Solo una sesi\u00f3n ya validada y vigente puede reutilizar la cach\u00e9 offline.'}
            </Text>
          </View>
        </View>
      </View>

      <Text style={styles.footer}>
        FALCÓN · Plataforma institucional
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    width: '100%',
    alignSelf: 'center',
    paddingBottom: THEME.spacing.xl,
  },
  tabletContainer: {
    paddingBottom: THEME.spacing.xxl,
  },
  hero: {
    width: '100%',
    height: 200,
    backgroundColor: THEME.colors.primaryDark,
    overflow: 'hidden',
    justifyContent: 'center',
    alignItems: 'center',
  },
  tabletHero: {
    height: 340,
  },
  heroImage: {
    position: 'absolute',
    top: 0,
    left: 0,
    width: '100%',
    height: '100%',
  },
  heroOverlay: {
    ...StyleSheet.absoluteFill,
    opacity: 0.7,
  },
  connectivity: {
    position: 'absolute',
    top: THEME.spacing.lg,
    right: THEME.spacing.lg,
    maxWidth: '90%',
  },
  heroIdentity: {
    alignItems: 'center',
    paddingHorizontal: THEME.spacing.lg,
    paddingBottom: THEME.spacing.xl,
    gap: THEME.spacing.sm,
  },
  brandName: {
    color: THEME.colors.white,
    fontSize: 38,
    fontWeight: THEME.typography.weight.heavy,
    letterSpacing: 5,
    textAlign: 'center',
    textShadowColor: 'rgba(0,0,0,0.75)',
    textShadowOffset: { width: 0, height: 1 },
    textShadowRadius: 5,
  },
  card: {
    width: '90%',
    maxWidth: THEME.layout.loginMaxWidth,
    alignSelf: 'center',
    marginTop: -32,
    zIndex: 1,
    backgroundColor: THEME.colors.white,
    borderRadius: THEME.radius.card,
    padding: THEME.spacing.xl,
    gap: THEME.spacing.xl,
    ...THEME.shadows.card,
  },
  tabletCard: {
    padding: THEME.spacing.xxl,
  },
  intro: {
    gap: THEME.spacing.sm,
  },
  title: {
    textAlign: 'center',
    color: THEME.colors.text,
    fontSize: THEME.typography.size.title,
    fontWeight: THEME.typography.weight.bold,
    lineHeight: THEME.typography.lineHeight.title,
  },
  subtitle: {
    textAlign: 'center',
    color: THEME.colors.textSecondary,
    fontSize: THEME.typography.size.body,
    lineHeight: THEME.typography.lineHeight.body,
  },
  form: {
    gap: THEME.spacing.lg,
  },
  notice: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: THEME.spacing.sm,
    padding: THEME.spacing.md,
    backgroundColor: '#FFF4D6',
    borderRadius: THEME.radius.medium,
  },
  noticeText: {
    flex: 1,
    color: '#6A4A00',
    fontSize: THEME.typography.size.label,
    lineHeight: 20,
  },
  separator: {
    height: 1,
    backgroundColor: THEME.colors.divider,
  },
  security: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: THEME.spacing.md,
  },
  securityContent: {
    flex: 1,
    gap: THEME.spacing.xs,
  },
  securityTitle: {
    color: THEME.colors.text,
    fontSize: THEME.typography.size.label,
    fontWeight: THEME.typography.weight.semibold,
  },
  securityText: {
    color: THEME.colors.textSecondary,
    fontSize: THEME.typography.size.caption,
    lineHeight: THEME.typography.lineHeight.caption,
  },
  footer: {
    marginTop: THEME.spacing.xl,
    paddingHorizontal: THEME.spacing.lg,
    color: THEME.colors.textMuted,
    fontSize: THEME.typography.size.caption,
    lineHeight: THEME.typography.lineHeight.caption,
    textAlign: 'center',
  },
});
