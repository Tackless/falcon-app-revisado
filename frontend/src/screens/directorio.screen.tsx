import { useMemo, useState } from 'react';
import { Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { COLORS } from '../constants/colors';
import type { Colaborador } from '../features/directory/model';

type Props = {
  colaboradores: Colaborador[];
  origen: 'api' | 'cache';
  onAbrirPerfil: (id: number) => void;
};

export default function DirectorioScreen({ colaboradores, origen, onAbrirPerfil }: Props) {
  const [busqueda, setBusqueda] = useState('');
  const [filtro, setFiltro] = useState('Todos');
  const [filtrosAbiertos, setFiltrosAbiertos] = useState(false);
  const areas = useMemo(() => ['Todos', ...new Set(colaboradores.map(p => p.area))], [colaboradores]);
  const filtrados = useMemo(() => {
    const texto = busqueda.trim().toLocaleLowerCase('es');
    return colaboradores.filter(persona =>
      (filtro === 'Todos' || persona.area === filtro) &&
      [persona.nombre, persona.puesto, persona.area, persona.correo]
        .join(' ').toLocaleLowerCase('es').includes(texto),
    );
  }, [busqueda, filtro, colaboradores]);

  return (
    <View style={[styles.pantalla, styles.contenido]}>
      <Text style={styles.titulo}>Directorio de colaboradores</Text>
      <Text style={styles.aviso}>
        {origen === 'api'
          ? 'Datos obtenidos de la API unificada.'
          : 'Modo sin conexión: datos del último directorio sincronizado; podrían estar desactualizados.'}
      </Text>
      <View style={styles.barraBusqueda}>
        <View style={styles.buscador}>
          <Ionicons
            name="search-outline"
            size={21}
            color={COLORS.primary}
            accessible={false}
          />
          <TextInput
            style={styles.entrada}
            value={busqueda}
            onChangeText={setBusqueda}
            placeholder="Buscar colaborador..."
            placeholderTextColor={COLORS.textSecondary}
            autoCapitalize="none"
            returnKeyType="search"
            accessibilityLabel="Buscar por nombre, puesto, area o correo"
          />
          {busqueda.length > 0 && (
            <Pressable
              style={styles.limpiarBusqueda}
              onPress={() => setBusqueda('')}
              accessibilityRole="button"
              accessibilityLabel="Limpiar búsqueda"
            >
              <Ionicons
                name="close-circle-outline"
                size={19}
                color={COLORS.textSecondary}
              />
            </Pressable>
          )}
        </View>

        <Pressable
          style={[
            styles.botonFiltro,
            filtro !== 'Todos' && styles.botonFiltroActivo,
          ]}
          onPress={() => setFiltrosAbiertos(actual => !actual)}
          accessibilityRole="button"
          accessibilityLabel="Filtrar por área"
          accessibilityState={{
            expanded: filtrosAbiertos,
            selected: filtro !== 'Todos',
          }}
        >
          <Ionicons
            name="options-outline"
            size={23}
            color={
              filtro !== 'Todos'
                ? COLORS.white
                : COLORS.primary
            }
            accessible={false}
          />
        </Pressable>
      </View>

      {filtrosAbiertos && (
        <View style={styles.panelFiltros}>
          <View style={styles.encabezadoFiltros}>
            <Text style={styles.tituloFiltros}>Filtrar por área</Text>
            <Pressable
              style={styles.cerrarFiltros}
              onPress={() => setFiltrosAbiertos(false)}
              accessibilityRole="button"
              accessibilityLabel="Cerrar filtros"
            >
              <Ionicons
                name="close-outline"
                size={21}
                color={COLORS.textSecondary}
              />
            </Pressable>
          </View>

          {areas.map(opcion => {
            const seleccionado = filtro === opcion;

            return (
              <Pressable
                key={opcion}
                onPress={() => {
                  setFiltro(opcion);
                  setFiltrosAbiertos(false);
                }}
                style={[
                  styles.filtro,
                  seleccionado && styles.filtroActivo,
                ]}
                accessibilityRole="button"
                accessibilityState={{ selected: seleccionado }}
              >
                <Text
                  style={[
                    styles.textoFiltro,
                    seleccionado && styles.textoFiltroActivo,
                  ]}
                >
                  {opcion === 'Todos' ? 'Todas las áreas' : opcion}
                </Text>
                {seleccionado && (
                  <Ionicons
                    name="checkmark"
                    size={18}
                    color={COLORS.primary}
                  />
                )}
              </Pressable>
            );
          })}
        </View>
      )}

      {filtro !== 'Todos' && (
        <Pressable
          style={styles.etiquetaFiltro}
          onPress={() => {
            setFiltro('Todos');
            setFiltrosAbiertos(false);
          }}
          accessibilityRole="button"
          accessibilityLabel={`Quitar filtro de ${filtro}`}
        >
          <Text style={styles.textoEtiquetaFiltro}>{filtro}</Text>
          <Ionicons
            name="close"
            size={16}
            color={COLORS.primary}
          />
        </Pressable>
      )}

      <Text style={styles.contador}>Colaboradores encontrados: {filtrados.length}</Text>
      {filtrados.length === 0 ? (
        <Text style={styles.sinResultados}>No encontramos colaboradores con esos criterios.</Text>
      ) : filtrados.map(persona => (
        <Pressable
          key={persona.id}
          style={styles.tarjeta}
          onPress={() => onAbrirPerfil(persona.id)}
          accessibilityRole="button"
          accessibilityLabel={`Ver perfil de ${persona.nombre}`}
        >
          <View style={styles.avatar}><Text style={styles.iniciales}>{persona.iniciales}</Text></View>
          <View style={styles.informacion}>
            <Text style={styles.nombre}>{persona.nombre}</Text>
            <Text style={styles.detalle}>{persona.puesto} | {persona.area}</Text>
            <Text style={styles.correo}>{persona.correo}</Text>
          </View>
          <Text style={{ color: COLORS.primary, fontSize: 22 }}>›</Text>
        </Pressable>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  pantalla: { flex: 1, backgroundColor: COLORS.background },
  contenido: { padding: 16, paddingBottom: 32 },
  titulo: { fontSize: 21, fontWeight: '800', color: COLORS.text, marginBottom: 9 },
  aviso: { fontSize: 12, color: COLORS.textSecondary, marginBottom: 18 },
  barraBusqueda: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 12,
  },
  buscador: {
    flex: 1,
    minWidth: 0,
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 10,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: 10,
    backgroundColor: COLORS.background,
  },
  entrada: {
    flex: 1,
    minWidth: 0,
    minHeight: 48,
    marginLeft: 8,
    color: COLORS.text,
    fontSize: 14,
  },
  limpiarBusqueda: {
    minHeight: 48,
    minWidth: 40,
    alignItems: 'center',
    justifyContent: 'center',
  },
  botonFiltro: {
    width: 48,
    height: 50,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: 10,
    backgroundColor: COLORS.white,
    alignItems: 'center',
    justifyContent: 'center',
  },
  botonFiltroActivo: {
    backgroundColor: COLORS.primary,
    borderColor: COLORS.primary,
  },
  panelFiltros: {
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: 12,
    padding: 8,
    marginBottom: 12,
    backgroundColor: COLORS.white,
    gap: 3,
  },
  encabezadoFiltros: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingLeft: 10,
  },
  tituloFiltros: {
    fontSize: 14,
    fontWeight: '700',
    color: COLORS.text,
  },
  cerrarFiltros: {
    width: 48,
    height: 48,
    alignItems: 'center',
    justifyContent: 'center',
  },
  filtro: {
    minHeight: 48,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 8,
    gap: 8,
  },
  filtroActivo: {
    backgroundColor: 'rgba(149, 10, 11, 0.07)',
  },
  textoFiltro: {
    flex: 1,
    fontSize: 13,
    color: COLORS.text,
  },
  textoFiltroActivo: {
    color: COLORS.primary,
    fontWeight: '700',
  },
  etiquetaFiltro: {
    alignSelf: 'flex-start',
    flexDirection: 'row',
    alignItems: 'center',
    maxWidth: '100%',
    minHeight: 40,
    gap: 8,
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 20,
    backgroundColor: 'rgba(149, 10, 11, 0.07)',
    marginBottom: 12,
  },
  textoEtiquetaFiltro: {
    flexShrink: 1,
    fontSize: 12,
    fontWeight: '600',
    color: COLORS.primary,
  },
  contador: { fontSize: 12, color: COLORS.textSecondary, marginBottom: 12 },
  tarjeta: {
    flexDirection: 'row', alignItems: 'center', padding: 13,
    backgroundColor: COLORS.background, borderWidth: 1,
    borderColor: COLORS.border, borderRadius: 12, marginBottom: 10,
  },
  avatar: {
    width: 46, height: 46, borderRadius: 23,
    backgroundColor: COLORS.surface, alignItems: 'center', justifyContent: 'center',
  },
  iniciales: { fontWeight: '800', color: COLORS.primary, fontSize: 15 },
  informacion: { flex: 1, marginHorizontal: 12 },
  nombre: { fontSize: 14, fontWeight: '700', color: COLORS.text },
  detalle: { fontSize: 12, color: COLORS.textSecondary, marginTop: 4 },
  correo: { fontSize: 11, color: COLORS.textSecondary, marginTop: 4 },
  sinResultados: { color: COLORS.textSecondary, paddingVertical: 20 },
});
