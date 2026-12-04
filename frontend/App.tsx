import { Ionicons } from '@expo/vector-icons';
import CollapsibleCard from './src/components/collapsible-card';
import MasScreen from './src/screens/mas.screen';
import { useCallback, useEffect, useRef, useState } from 'react';
import {
  Alert,
  Platform,
  SafeAreaView,
  ScrollView,
  StatusBar,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import {
  deactivateNews,
  createNewsOnline,
  getMe,
  login,
  logout,
  listDirectory,
  listNews,
  updateNews,
} from './src/api/client';
import { adaptDirectory, type Colaborador } from './src/features/directory/model';
import type { NewsFormInput } from './src/features/news/model';
import DirectorioScreen from './src/screens/directorio.screen';
import PerfilColaboradorScreen from './src/screens/perfil-colaborador.screen';
import NoticiasScreen from './src/screens/noticias.screen';
import InicioScreen from './src/screens/inicio.screen';
import LoginScreen from './src/screens/login.screen';
import AppHeader from './src/components/app-header';
import BottomNavigation from './src/components/bottom-navigation';
import { COLORS } from './src/constants/colors';
import MiPerfilScreen from './src/screens/mi-perfil.screen';
import DetalleNoticiaScreen from './src/screens/detalle-noticia.screen';
import FalconTeEscuchaScreen from './src/screens/falcon-te-escucha.screen';
import AdminDashboardScreen from './src/screens/admin-dashboard.screen';
import AdministracionScreen from './src/screens/administracion.screen';
import PanelTecnicoTiScreen from './src/screens/panel-tecnico-ti.screen';
import SoporteTiScreen from './src/screens/soporte-ti.screen';
import {
  canAccessTechnicalPanel,
  canManageCollaborators,
  canViewAudit,
} from './src/features/administration/access';
import { formatRoleLabel } from './src/features/administration/model';
import { canShowAdminDashboard } from './src/features/admin/dashboard';
import type { NewsItem , LocalDashboard } from './src/sync/types';
import {
  cacheProfile,
  clearTransientDashboard,
  initializeDatabase,
  loadLocalDashboard,
  queueDemoNews,
  removeCachedNews,
} from './src/storage/database';
import {
  clearSecureSession,
  loadSecureSession,
  saveSecureSession,
  type StoredSession,
} from './src/storage/session';
import { runSynchronization } from './src/sync/engine';

type ConnectivityState = 'initializing' | 'online' | 'offline' | 'syncing';

const EMPTY_DASHBOARD: LocalDashboard = {
  profile: null,
  directory: [],
  news: [],
  pendingCount: 0,
  conflictCount: 0,
  lastSync: null,
};

export default function App() {
  const [employeeId, setEmployeeId] = useState('');
  const [password, setPassword] = useState('');
  const [session, setSession] = useState<StoredSession | null>(null);
  const [dashboard, setDashboard] = useState(EMPTY_DASHBOARD);
  const [connectivity, setConnectivity] =
    useState<ConnectivityState>('initializing');
  const [sessionMessage, setSessionMessage] = useState('');
  const [draftTitle, setDraftTitle] = useState('');
  const [draftBody, setDraftBody] = useState('');
  const syncInProgress = useRef(new Set<number>());
  const sessionRef = useRef<StoredSession | null>(null);
  const logoutInProgress = useRef(false);
  const [panel, setPanel] = useState<'inicio' | 'directorio' | 'perfil' | 'noticias' | 'noticia' | 'escucha' | 'mi-perfil' | 'mas' | 'administracion' | 'auditoria' | 'panel-ti'>('inicio');
  const [technicalPanelOrigin, setTechnicalPanelOrigin] = useState<'inicio' | 'mas'>('inicio');
  const [directoryPeople, setDirectoryPeople] = useState<Colaborador[]>([]);
  const [directoryOrigin, setDirectoryOrigin] = useState<'api' | 'cache'>('cache');
  const [selectedPerson, setSelectedPerson] = useState<Colaborador | null>(null);
  const [selectedNews, setSelectedNews] = useState<NewsItem | null>(null);
  const [newsOrigin, setNewsOrigin] = useState<'inicio' | 'noticias'>('noticias');
  const [hasConnection, setHasConnection] = useState(false);
  const previousNewsIds = useRef(new Set<string>());

  useEffect(() => {
    const currentIds = new Set(dashboard.news.map((item) => item.id));
    if (selectedNews && previousNewsIds.current.has(selectedNews.id) && !currentIds.has(selectedNews.id)) {
      setSelectedNews(null);
      setPanel('noticias');
    }
    previousNewsIds.current = currentIds;
  }, [dashboard.news, selectedNews]);

  const refreshLocal = useCallback(async (activeSession: StoredSession) => {
    const local = await loadLocalDashboard(activeSession.user.id);
    if (sessionRef.current === activeSession) {
      setDashboard(local);
      const people = adaptDirectory(local.directory);
      setDirectoryPeople(people);
      setSelectedPerson((previous) => previous ? people.find((person) => person.id === previous.id) ?? null : null);
    }
  }, []);

  const synchronize = useCallback(
    async (activeSession: StoredSession) => {
      const userId = activeSession.user.id;
      const isCurrent = () =>
        sessionRef.current === activeSession &&
        sessionRef.current?.user.id === userId;

      if (!isCurrent() || syncInProgress.current.has(userId)) return;

      syncInProgress.current.add(userId);
      setConnectivity('syncing');

      try {
        await runSynchronization(activeSession.token, userId, isCurrent);
        if (!isCurrent()) return;
        await refreshLocal(activeSession);
        if (isCurrent()) {
          setHasConnection(true);
          setConnectivity('online');
        }
      } catch {
        if (isCurrent()) {
          await refreshLocal(activeSession);
          if (isCurrent()) {
            setHasConnection(false);
            setConnectivity('offline');
          }
        }
      } finally {
        syncInProgress.current.delete(userId);
      }
    },
    [refreshLocal],
  );

  useEffect(() => {
    let active = true;
    const initialize = async () => {
      try {
        const stored = await loadSecureSession();
        if (!active) return;
        setConnectivity('offline');
        if (stored.session) {
          await initializeDatabase(stored.session.user.id);
          const local = await loadLocalDashboard(stored.session.user.id);
          if (!active) return;
          sessionRef.current = stored.session;
          setDashboard(local);
          setSession(stored.session);
        } else if (stored.expired) {
          setDashboard(EMPTY_DASHBOARD);
          setSessionMessage(
            'La sesión local expiró. Se requiere conexión para volver a iniciar sesión.',
          );
        }
      } catch {
        if (active) {
          setConnectivity('offline');
          setSessionMessage('No fue posible inicializar la copia local.');
        }
      }
    };
    void initialize();
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    if (!session) return undefined;
    const initialTimer = setTimeout(() => {
      void synchronize(session);
    }, 0);
    const timer = setInterval(() => void synchronize(session), 4_000);
    const expiryTimer = setTimeout(() => {
      if (sessionRef.current !== session) return;
      sessionRef.current = null;
      setPanel('inicio');
      setDirectoryPeople([]);
      setSelectedPerson(null);
      setSelectedNews(null);
      setDashboard(EMPTY_DASHBOARD);
      clearTransientDashboard(session.user.id);
      void clearSecureSession();
      setSession(null);
      setHasConnection(false);
      setConnectivity('offline');
      setSessionMessage(
        'La sesión local expiró. Se requiere conexión para volver a iniciar sesión.',
      );
    }, Math.max(0, session.expiresAt - Date.now()));
    return () => {
      clearTimeout(initialTimer);
      clearInterval(timer);
      clearTimeout(expiryTimer);
    };
  }, [session, synchronize]);

  const handleLogin = async () => {
    if (logoutInProgress.current) return;
    if (!employeeId.trim() || !password) {
      Alert.alert('Campos requeridos', 'Escribe tu ID de empleado y contraseña.');
      return;
    }
    setConnectivity('syncing');
    try {
      const authenticated = await login(employeeId, password);
      const user = await getMe(authenticated.token);
      await initializeDatabase(user.id);
      const stored = await saveSecureSession({ ...authenticated, user });
      await cacheProfile(user.id, user, stored.expiresAt);
      sessionRef.current = stored;
      setPanel('inicio');
      setDirectoryPeople([]);
      setSelectedPerson(null);
      setSelectedNews(null);
      setSession(stored);
      setPassword('');
      setSessionMessage('');
      await refreshLocal(stored);
      await synchronize(stored);
    } catch (error) {
      setConnectivity('offline');
      Alert.alert(
        'No se pudo iniciar sesión',
        error instanceof Error ? error.message : 'Error inesperado.',
      );
    }
  };

  const handleLogout = async () => {
    if (!session || logoutInProgress.current) return;
    logoutInProgress.current = true;
    sessionRef.current = null;
    setPanel('inicio');
    setDirectoryPeople([]);
    setSelectedPerson(null);
    setSelectedNews(null);
    setSession(null);
    setDashboard(EMPTY_DASHBOARD);
    clearTransientDashboard(session.user.id);
    setDraftTitle('');
    setDraftBody('');
    setConnectivity('syncing');
    try {
      await logout(session.token);
    } catch {
      // El cierre local prevalece; el token corto expirará en el servidor.
    } finally {
      await clearSecureSession();
      logoutInProgress.current = false;
      setSession(null);
      setHasConnection(false);
      setConnectivity('offline');
      setSessionMessage('Sesión cerrada en este dispositivo.');
    }
  };

  const handleQueueNews = async () => {
    const title = draftTitle.trim();
    const body = draftBody.trim();
    if (!title || !body) {
      Alert.alert('Datos requeridos', 'Escribe título y contenido de prueba.');
      return;
    }
    if (!session || sessionRef.current !== session ||
        !canCreateNews) return;

    if (Platform.OS === 'web') await createNewsOnline(session.token, { title, body });
    else await queueDemoNews(session.user.id, title, body);
    setDraftTitle('');
    setDraftBody('');
    await refreshLocal(session);
    void synchronize(session);
  };

  const handleCreateNews = useCallback(
    async (input: NewsFormInput): Promise<void> => {
      const activeSession = sessionRef.current;
      if (
        !activeSession ||
        (activeSession.user.role !== 'editor_noticias' &&
          activeSession.user.role !== 'administrador')
      ) {
        throw new Error('No tienes permisos para publicar noticias.');
      }
      if (Platform.OS === 'web') await createNewsOnline(activeSession.token, input);
      else await queueDemoNews(activeSession.user.id, input.title, input.body);
      await refreshLocal(activeSession);
      void synchronize(activeSession);
    },
    [refreshLocal, synchronize],
  );

  const handleSearchNews = useCallback(
    async (search: string): Promise<NewsItem[]> => {
      const activeSession = sessionRef.current;
      if (!activeSession) {
        throw new Error('Sesión no disponible.');
      }
      return listNews(activeSession.token, search);
    },
    [],
  );

  const handleEditNews = useCallback(
    async (id: string, input: NewsFormInput): Promise<NewsItem> => {
      const activeSession = sessionRef.current;
      if (
        !activeSession ||
        (activeSession.user.role !== 'editor_noticias' &&
          activeSession.user.role !== 'administrador')
      ) {
        throw new Error('No tienes permisos para editar noticias.');
      }
      const updated = await updateNews(activeSession.token, id, input);
      if (sessionRef.current === activeSession) {
        setSelectedNews(updated);
      }
      await synchronize(activeSession);
      return updated;
    },
    [synchronize],
  );

  const handleDeactivateNews = useCallback(
    async (id: string): Promise<void> => {
      const activeSession = sessionRef.current;
      if (
        !activeSession ||
        (activeSession.user.role !== 'editor_noticias' &&
          activeSession.user.role !== 'administrador')
      ) {
        throw new Error('No tienes permisos para retirar noticias.');
      }
      await deactivateNews(activeSession.token, id);
      await removeCachedNews(activeSession.user.id, id);
      await refreshLocal(activeSession);
      if (sessionRef.current === activeSession) {
        setSelectedNews(null);
        setPanel('noticias');
      }
      void synchronize(activeSession);
    },
    [refreshLocal, synchronize],
  );

  const openDirectory = async (activeSession: StoredSession) => {
    if (sessionRef.current !== activeSession) return;
    setDirectoryPeople(adaptDirectory(dashboard.directory));
    setDirectoryOrigin('cache');
    setSelectedPerson(null);
    setPanel('directorio');
    try {
      const items = await listDirectory(activeSession.token);
      if (sessionRef.current !== activeSession) return;
      setDirectoryPeople(adaptDirectory(items));
      setDirectoryOrigin('api');
    } catch {
      // El Directorio continua disponible desde SQLite del usuario activo.
    }
  };

  const canCreateNews =
    session?.user.role === 'editor_noticias' ||
    session?.user.role === 'administrador';

  const activeNews = selectedNews
    ? (() => {
        const synced = dashboard.news.find((item) => item.id === selectedNews.id);
        if (!synced) return selectedNews;
        return synced.version > selectedNews.version ||
          (selectedNews.pending && !synced.pending)
          ? synced
          : selectedNews;
      })()
    : null;

  const backDestination =
    panel === 'administracion' || panel === 'auditoria'
      ? 'mas'
      : panel === 'panel-ti'
        ? technicalPanelOrigin
        : panel === 'perfil'
          ? 'directorio'
          : panel === 'noticia'
            ? newsOrigin
            : 'inicio';

  const backLabel =
    backDestination === 'mas'
      ? 'Volver a M\u00e1s'
      : backDestination === 'directorio'
        ? 'Volver al directorio'
        : backDestination === 'noticias'
          ? 'Volver a noticias'
          : 'Volver a Inicio';

  const activeNavigationPanel =
    panel === 'administracion' || panel === 'auditoria'
      ? 'mas'
      : panel === 'panel-ti'
        ? technicalPanelOrigin
        : panel === 'escucha'
          ? 'inicio'
          : panel === 'noticia'
            ? newsOrigin
            : panel;

  return (
    <SafeAreaView style={styles.safe}>
      <StatusBar barStyle="light-content" backgroundColor={COLORS.primaryDark} />
      {session && <AppHeader connectivity={connectivity} />}

      <ScrollView
        contentContainerStyle={session ? styles.content : styles.loginContent}
        keyboardShouldPersistTaps={session ? 'never' : 'handled'}
      >

        {session && panel !== 'inicio' && panel !== 'mas' ? (
          <View>
            <TouchableOpacity
              style={styles.backButton}
              onPress={() => setPanel(backDestination)}
              accessibilityRole="button"
              accessibilityLabel={backLabel}
              activeOpacity={0.65}
            >
              <Ionicons
                name="chevron-back"
                size={20}
                color={COLORS.primary}
                accessible={false}
              />
              <Text style={styles.backButtonText}>
                {backLabel}
              </Text>
            </TouchableOpacity>
            {panel === 'directorio' ? (
              <DirectorioScreen
                colaboradores={directoryPeople}
                origen={directoryOrigin}
                onAbrirPerfil={(id) => {
                  const person = directoryPeople.find(entry => entry.id === id);
                  if (person) { setSelectedPerson(person); setPanel('perfil'); }
                }}
              />
            ) : panel === 'perfil' && selectedPerson ? (
              <PerfilColaboradorScreen colaborador={selectedPerson} />
            ) : panel === 'perfil' ? (
              <View style={styles.card}><Text style={styles.warning}>El perfil ya no está disponible.</Text></View>
            ) : panel === 'noticias' ? (
              <NoticiasScreen
                noticias={dashboard.news}
                isOnline={hasConnection}
                canCreate={canCreateNews}
                onAbrirNoticia={(news) => {
                  setNewsOrigin('noticias');
                  setSelectedNews(news);
                  setPanel('noticia');
                }}
                onBuscarRemoto={handleSearchNews}
                onCrearNoticia={handleCreateNews}
              />
            ) : panel === 'noticia' && activeNews ? (
              <DetalleNoticiaScreen
                noticia={activeNews}
                canEdit={canCreateNews}
                isOnline={hasConnection}
                onEditarNoticia={handleEditNews}
                onRetirarNoticia={handleDeactivateNews}
              />
            ) : panel === 'escucha' ? (
              <FalconTeEscuchaScreen
                key={session.user.id}
                token={session.token}
                user={session.user}
                isOnline={hasConnection}
              />
            ) : panel === 'administracion' && canManageCollaborators(session.user.role) ? (
              <AdministracionScreen key={session.user.id} token={session.token} isOnline={hasConnection} currentEmployeeNumber={session.user.employeeNumber} />
            ) : panel === 'panel-ti' && canAccessTechnicalPanel(session.user.role) ? (
              <PanelTecnicoTiScreen key={session.user.id} token={session.token} isOnline={hasConnection} />
            ) : panel === 'auditoria' && canViewAudit(session.user.role) ? (
              <SoporteTiScreen key={session.user.id} token={session.token} isOnline={hasConnection} />
            ) : panel === 'mi-perfil' ? (
              <MiPerfilScreen
                name={session.user.name}
                employeeNumber={session.user.employeeNumber}
                role={session.user.role}
              />
            ) : null}
          </View>
        ) : session && panel === 'inicio' && canShowAdminDashboard(session.user.role) ? (
          <AdminDashboardScreen
            key={session.user.id}
            name={session.user.name}
            token={session.token}
            online={hasConnection}
            news={dashboard.news}
            onOpenNews={(news) => {
              setNewsOrigin('inicio');
              setSelectedNews(news);
              setPanel('noticia');
            }}
            onDirectory={() => void openDirectory(session)}
            onNews={() => setPanel('noticias')}
            onProfile={() => setPanel('mi-perfil')}
            onComplaints={() => setPanel('escucha')}
          />
        ) : session && panel === 'inicio' ? (
          <InicioScreen
            name={session.user.name}
            roleLabel={formatRoleLabel(session.user.role)}
            news={dashboard.news}
            onOpenNews={(news) => {
              setNewsOrigin('inicio');
              setSelectedNews(news);
              setPanel('noticia');
            }}
            onDirectory={() => void openDirectory(session)}
            onNews={() => setPanel('noticias')}
            onProfile={() => setPanel('mi-perfil')}
            onComplaints={() => setPanel('escucha')}
            onTechnicalPanel={
              canAccessTechnicalPanel(session.user.role)
                ? () => {
                    setTechnicalPanelOrigin('inicio');
                    setPanel('panel-ti');
                  }
                : undefined
            }
          />
        ) : session ? (
          <MasScreen
            name={session.user.name}
            employeeNumber={session.user.employeeNumber}
            roleLabel={formatRoleLabel(session.user.role)}
            connectivity={connectivity}
            directoryCount={dashboard.directory.length}
            newsCount={dashboard.news.length}
            pendingCount={dashboard.pendingCount}
            conflictCount={dashboard.conflictCount}
            lastSync={dashboard.lastSync}
            onManageCollaborators={
              canManageCollaborators(session.user.role)
                ? () => setPanel('administracion')
                : undefined
            }
            onAudit={
              !canAccessTechnicalPanel(session.user.role) &&
              canViewAudit(session.user.role)
                ? () => setPanel('auditoria')
                : undefined
            }
            onTechnicalPanel={
              canAccessTechnicalPanel(session.user.role)
                ? () => {
                    setTechnicalPanelOrigin('mas');
                    setPanel('panel-ti');
                  }
                : undefined
            }
            onSynchronize={() => void synchronize(session)}
            onLogout={() => void handleLogout()}
          >
            <>
              {canCreateNews && <CollapsibleCard
                title={'Operaci\u00f3n de prueba'}
                description={'Pruebas de almacenamiento y sincronizaci\u00f3n'}
                icon="flask-outline"
                showCollapseAction
              >
              <Text style={styles.help}>
                {Platform.OS === 'web' ? 'Se publica en línea mediante la API.' : 'Se guarda primero en SQLite. Si no hay API, permanece marcada como PENDIENTE DE SINCRONIZACIÓN.'}
              </Text>
              <TextInput
                style={styles.input}
                value={draftTitle}
                onChangeText={setDraftTitle}
                placeholder="Título de noticia sintética"
                maxLength={160}
              />
              <TextInput
                style={[styles.input, styles.multiline]}
                value={draftBody}
                onChangeText={setDraftBody}
                placeholder="Contenido de prueba"
                maxLength={2000}
                multiline
              />
              <TouchableOpacity
                style={styles.primaryButton}
                onPress={() => void handleQueueNews()}
                accessibilityRole="button"
              >
                <Text style={styles.primaryButtonText}>Guardar localmente</Text>
              </TouchableOpacity>
            </CollapsibleCard>}

              <CollapsibleCard
                title="Noticias sincronizadas"
                description={`${dashboard.news.length} ${dashboard.news.length === 1 ? 'noticia almacenada' : 'noticias almacenadas'}`}
                icon="newspaper-outline"
                showCollapseAction
              >
              {dashboard.news.length === 0 ? (
                <Text style={styles.help}>No hay noticias en la copia local.</Text>
              ) : (
                dashboard.news.map((news) => (
                  <View style={styles.news} key={news.id}>
                    <Text style={styles.newsTitle}>{news.title}</Text>
                    <Text style={styles.newsBody}>{news.body}</Text>
                    {news.pending && (
                      <Text style={styles.pending}>PENDIENTE DE SINCRONIZACIÓN</Text>
                    )}
                  </View>
                ))
              )}
            </CollapsibleCard>
            </>
          </MasScreen>
        ) : (
          <LoginScreen
            employeeId={employeeId}
            password={password}
            loading={connectivity === 'syncing'}
            connectivity={connectivity}
            sessionMessage={sessionMessage}
            onEmployeeIdChange={setEmployeeId}
            onPasswordChange={setPassword}
            onLogin={() => void handleLogin()}
          />
        )}
      </ScrollView>
      {session && (
        <BottomNavigation
          activePanel={activeNavigationPanel}
          onNavigate={(destination) => {
            if (destination === 'directorio') {
              void openDirectory(session);
            } else {
              setPanel(destination);
            }
          }}
        />
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  backButton: {
    alignSelf: 'flex-start',
    flexDirection: 'row',
    alignItems: 'center',
    minHeight: 48,
    paddingHorizontal: 4,
    gap: 4,
    marginBottom: 4,
  },
  backButtonText: {
    color: COLORS.primary,
    fontSize: 14,
    fontWeight: '500',
  },
  profileName: {
    fontSize: 22,
    fontWeight: '800',
    color: '#8E1616',
    marginTop: 20,
  },
  profileDetail: {
    fontSize: 16,
    color: '#444444',
    marginTop: 16,
  },
  profileNote: {
    fontSize: 14,
    color: '#666666',
    marginTop: 28,
    lineHeight: 21,
  },
  homeImage: {
    width: 170,
    height: 72,
  },
  homeEyebrow: {
    color: '#8E1616',
    fontSize: 11,
    fontWeight: '800',
    letterSpacing: 1.5,
    textAlign: 'center',
  },
  homeTitle: {
    color: '#222222',
    fontSize: 26,
    fontWeight: '800',
    textAlign: 'center',
    marginTop: 7,
  },
  homeName: {
    color: '#8E1616',
    fontSize: 19,
    fontWeight: '700',
    textAlign: 'center',
    marginTop: 14,
    marginBottom: 7,
  },
  homeMetrics: {
    marginTop: 20,
    marginBottom: 6,
    padding: 14,
    gap: 9,
    borderRadius: 12,
    backgroundColor: '#F5F5F5',
    borderWidth: 1,
    borderColor: '#E0E0E0',
  },
  homeMetric: {
    color: '#444444',
    fontSize: 14,
    fontWeight: '600',
  },
  homeAction: {
    backgroundColor: '#B71C1C',
    borderRadius: 12,
    minHeight: 56,
    paddingHorizontal: 16,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 13,
  },
  homeActionText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '700',
    textAlign: 'center',
  },
  safe: { flex: 1, backgroundColor: '#F2F2F2' },
  content: { padding: 20, gap: 16, paddingBottom: 40 },
  loginContent: {
    flexGrow: 1,
    paddingBottom: 24,
  },
  image: { alignSelf: 'center', width: 210, height: 90 },
  card: {
    backgroundColor: '#FFFFFF',
    borderRadius: 18,
    padding: 20,
    shadowColor: '#000000',
    shadowOpacity: 0.1,
    shadowRadius: 10,
    shadowOffset: { width: 0, height: 5 },
    elevation: 3,
  },
  title: { color: '#242424', fontSize: 25, fontWeight: '700', textAlign: 'center' },
  sectionTitle: { color: '#242424', fontSize: 19, fontWeight: '700' },
  subtitle: { color: '#666666', textAlign: 'center', marginTop: 6, marginBottom: 20 },
  name: { color: '#7A0010', fontSize: 20, fontWeight: '700', textAlign: 'center', marginTop: 14 },
  detail: { color: '#444444', textAlign: 'center', marginTop: 5 },
  metrics: { marginTop: 16, gap: 5 },
  metric: { color: '#444444', fontSize: 14 },
  lastSync: { color: '#777777', fontSize: 12, marginTop: 14 },
  warning: {
    backgroundColor: '#FFF4D6',
    color: '#6A4A00',
    borderRadius: 9,
    padding: 12,
    marginVertical: 14,
    lineHeight: 18,
  },
  conflict: { color: '#8A2C0D', fontWeight: '700', marginTop: 12 },
  input: {
    borderColor: '#D5D5D5',
    borderWidth: 1,
    borderRadius: 10,
    paddingHorizontal: 14,
    paddingVertical: 12,
    fontSize: 16,
    color: '#202020',
    marginTop: 12,
  },
  multiline: { minHeight: 88, textAlignVertical: 'top' },
  primaryButton: {
    backgroundColor: '#C8102E',
    borderRadius: 10,
    minHeight: 50,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 14,
  },
  primaryButtonText: { color: '#FFFFFF', fontSize: 16, fontWeight: '700' },
  secondaryButton: {
    borderColor: '#C8102E',
    borderWidth: 1,
    borderRadius: 10,
    minHeight: 48,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 16,
  },
  logoutButton: {
    borderColor: '#C8102E',
    borderWidth: 1,
    borderRadius: 10,
    minHeight: 48,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#FFFFFF',
  },
  secondaryButtonText: { color: '#7A0010', fontSize: 16, fontWeight: '700' },
  help: { color: '#777777', fontSize: 12, lineHeight: 17, marginTop: 8 },
  news: { borderTopWidth: 1, borderTopColor: '#EEEEEE', marginTop: 14, paddingTop: 12 },
  newsTitle: { color: '#333333', fontWeight: '700', fontSize: 15 },
  newsBody: { color: '#555555', marginTop: 5, lineHeight: 19 },
  pending: { color: '#A15C00', fontSize: 11, fontWeight: '800', marginTop: 8 },
});
