import { useEffect, useRef, useState } from 'react';
import {
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';

import { Ionicons } from '@expo/vector-icons';

import BrandGradient from './brand-gradient';
import { THEME } from '../constants/theme';
import { formatNewsDate } from '../features/news/date';
import type { NewsItem } from '../sync/types';

interface NewsBannerProps {
  news: readonly NewsItem[];
  onOpenNews: (news: NewsItem) => void;
  onViewAll: () => void;
}

const MAX_NEWS = 5;
const ROTATION_MS = 6000;

function timestamp(value: string): number {
  const normalized = value
    .trim()
    .replace(' ', 'T')
    .replace(/(\.\d{3})\d+/, '$1')
    .replace(/([+-]\d{2})$/, '$1:00')
    .replace(/([+-]\d{2})(\d{2})$/, '$1:$2');

  const result = Date.parse(normalized);

  return Number.isFinite(result)
    ? result
    : Number.NEGATIVE_INFINITY;
}

export default function NewsBanner({
  news,
  onOpenNews,
  onViewAll,
}: NewsBannerProps) {
  const items = [...news]
    .sort((a, b) => {
      const first = timestamp(a.updatedAt);
      const second = timestamp(b.updatedAt);

      if (first === second) {
        return a.id.localeCompare(b.id);
      }

      return first > second ? -1 : 1;
    })
    .slice(0, MAX_NEWS);

  const revision = JSON.stringify(
    items.map(item => item.id),
  );

  const scrollRef = useRef<ScrollView>(null);

  const [width, setWidth] = useState(0);
  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false);
  const [dragging, setDragging] = useState(false);

  const [previousRevision, setPreviousRevision] =
    useState(revision);

  const [previousWidth, setPreviousWidth] =
    useState(width);

  if (
    previousRevision !== revision ||
    previousWidth !== width
  ) {
    setPreviousRevision(revision);
    setPreviousWidth(width);
    setIndex(0);
  }

  const safeIndex = Math.min(
    index,
    Math.max(0, items.length - 1),
  );

  useEffect(() => {
    scrollRef.current?.scrollTo({
      x: 0,
      animated: false,
    });
  }, [revision, width]);

  useEffect(() => {
    if (
      paused ||
      dragging ||
      width <= 0 ||
      items.length < 2
    ) {
      return;
    }

    const timer = setTimeout(() => {
      const next = (safeIndex + 1) % items.length;

      setIndex(next);

      scrollRef.current?.scrollTo({
        x: next * width,
        animated: true,
      });
    }, ROTATION_MS);

    return () => clearTimeout(timer);
  }, [
    safeIndex,
    items.length,
    revision,
    paused,
    dragging,
    width,
  ]);

  const goTo = (position: number) => {
    if (items.length === 0) return;

    const next =
      (position + items.length) % items.length;

    setIndex(next);
    setPaused(true);

    scrollRef.current?.scrollTo({
      x: next * width,
      animated: true,
    });
  };

  return (
    <View style={styles.root}>
      <View style={styles.header}>
        <Text
          style={styles.heading}
          accessibilityRole="header"
        >
          {'\u00daltimas noticias'}
        </Text>

        <Pressable
          style={styles.link}
          onPress={onViewAll}
          accessibilityRole="button"
          accessibilityLabel="Ver todas las noticias"
        >
          <Text style={styles.linkText}>
            Ver todas
          </Text>

          <Ionicons
            name="chevron-forward"
            size={16}
            color={THEME.colors.primaryDark}
            accessible={false}
          />
        </Pressable>
      </View>

      {items.length === 0 ? (
        <View style={styles.empty}>
          <Ionicons
            name="newspaper-outline"
            size={28}
            color={THEME.colors.primaryDark}
            accessible={false}
          />

          <Text style={styles.emptyText}>
            No hay noticias disponibles por el momento.
          </Text>
        </View>
      ) : (
        <>
          <View
            style={styles.viewport}
            onLayout={event => {
              setWidth(event.nativeEvent.layout.width);
            }}
          >
            {width > 0 && (
              <ScrollView
                ref={scrollRef}
                horizontal
                pagingEnabled
                showsHorizontalScrollIndicator={false}
                scrollEventThrottle={16}
                onScrollBeginDrag={() => {
                  setDragging(true);
                  setPaused(true);
                }}
                onScrollEndDrag={() => {
                  setDragging(false);
                }}
                onScroll={event => {
                  const position = Math.round(
                    event.nativeEvent.contentOffset.x / width,
                  );

                  setIndex(
                    Math.max(
                      0,
                      Math.min(position, items.length - 1),
                    ),
                  );
                }}
              >
                {items.map((item, position) => (
                  <Pressable
                    key={item.id}
                    style={{ width }}
                    onPress={() => onOpenNews(item)}
                    accessibilityRole="button"
                    accessibilityLabel={`Leer noticia: ${item.title}`}
                  >
                    <BrandGradient style={styles.banner}>
                      <View style={styles.bannerTop}>
                        <Text style={styles.date}>
                          {formatNewsDate(item.updatedAt)}
                        </Text>

                        <Text style={styles.date}>
                          {position + 1}/{items.length}
                        </Text>
                      </View>

                      {item.pending && (
                        <Text style={styles.pending}>
                          {'Pendiente de sincronizaci\u00f3n'}
                        </Text>
                      )}

                      <View style={styles.bannerContent}>
                        <View style={styles.textContent}>
                          <Text
                            style={styles.title}
                            numberOfLines={2}
                          >
                            {item.title}
                          </Text>

                          <Text
                            style={styles.description}
                            numberOfLines={2}
                          >
                            {item.body}
                          </Text>
                        </View>

                        <View style={styles.iconBox}>
                          <Ionicons
                            name="newspaper-outline"
                            size={32}
                            color={THEME.colors.white}
                            accessible={false}
                          />
                        </View>
                      </View>

                      <View style={styles.readRow}>
                        <Text style={styles.readText}>
                          Leer noticia
                        </Text>

                        <Ionicons
                          name="arrow-forward"
                          size={18}
                          color={THEME.colors.white}
                          accessible={false}
                        />
                      </View>
                    </BrandGradient>
                  </Pressable>
                ))}
              </ScrollView>
            )}
          </View>

          {items.length > 1 && (
            <View style={styles.controls}>
              <Pressable
                style={styles.control}
                onPress={() => goTo(safeIndex - 1)}
                accessibilityRole="button"
                accessibilityLabel="Noticia anterior"
              >
                <Ionicons
                  name="chevron-back"
                  size={20}
                  color={THEME.colors.primaryDark}
                />
              </Pressable>

              <View style={styles.dots}>
                {items.map((item, position) => (
                  <Pressable
                    key={item.id}
                    style={styles.dotButton}
                    onPress={() => goTo(position)}
                    accessibilityRole="button"
                    accessibilityLabel={`Noticia ${position + 1}`}
                    accessibilityState={{
                      selected: safeIndex === position,
                    }}
                  >
                    <View
                      style={[
                        styles.dot,
                        safeIndex === position &&
                          styles.activeDot,
                      ]}
                    />
                  </Pressable>
                ))}
              </View>

              <Pressable
                style={styles.control}
                onPress={() => goTo(safeIndex + 1)}
                accessibilityRole="button"
                accessibilityLabel="Siguiente noticia"
              >
                <Ionicons
                  name="chevron-forward"
                  size={20}
                  color={THEME.colors.primaryDark}
                />
              </Pressable>

              <Pressable
                style={styles.control}
                onPress={() => setPaused(value => !value)}
                accessibilityRole="button"
                accessibilityLabel={
                  paused
                    ? 'Reanudar carrusel'
                    : 'Pausar carrusel'
                }
              >
                <Ionicons
                  name={paused ? 'play' : 'pause'}
                  size={18}
                  color={THEME.colors.primaryDark}
                />
              </Pressable>
            </View>
          )}
        </>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    width: '100%',
    gap: THEME.spacing.sm,
  },

  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    flexWrap: 'wrap',
    gap: THEME.spacing.sm,
  },

  heading: {
    color: THEME.colors.text,
    fontSize: THEME.typography.size.section,
    fontWeight: THEME.typography.weight.bold,
  },

  link: {
    minHeight: THEME.layout.minTouchTarget,
    flexDirection: 'row',
    alignItems: 'center',
    gap: THEME.spacing.xs,
  },

  linkText: {
    color: THEME.colors.primaryDark,
    fontSize: THEME.typography.size.label,
    fontWeight: THEME.typography.weight.semibold,
  },

  viewport: {
    width: '100%',
    minHeight: 180,
    borderRadius: THEME.radius.card,
    overflow: 'hidden',
    backgroundColor: THEME.colors.primaryDark,
  },

  banner: {
    minHeight: 180,
    flex: 1,
    padding: THEME.spacing.lg,
    gap: THEME.spacing.md,
    justifyContent: 'space-between',
  },

  bannerTop: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },

  date: {
    color: THEME.colors.white,
    fontSize: THEME.typography.size.caption,
    fontWeight: THEME.typography.weight.medium,
  },

  bannerContent: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: THEME.spacing.md,
  },

  textContent: {
    flex: 1,
    minWidth: 0,
    gap: THEME.spacing.sm,
  },

  title: {
    color: THEME.colors.white,
    fontSize: 20,
    fontWeight: THEME.typography.weight.heavy,
    lineHeight: 26,
  },

  description: {
    color: THEME.colors.white,
    fontSize: 13,
    lineHeight: 19,
  },

  iconBox: {
    width: 56,
    height: 56,
    borderRadius: THEME.radius.large,
    backgroundColor: 'rgba(255, 255, 255, 0.15)',
    alignItems: 'center',
    justifyContent: 'center',
  },

  readRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: THEME.spacing.sm,
  },

  readText: {
    color: THEME.colors.white,
    fontSize: THEME.typography.size.label,
    fontWeight: THEME.typography.weight.bold,
  },

  pending: {
    alignSelf: 'flex-start',
    backgroundColor: THEME.colors.white,
    color: THEME.colors.primaryDark,
    paddingHorizontal: THEME.spacing.sm,
    paddingVertical: THEME.spacing.xs,
    borderRadius: THEME.radius.small,
    fontSize: THEME.typography.size.caption,
    fontWeight: THEME.typography.weight.bold,
  },

  controls: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
  },

  control: {
    width: 48,
    height: 48,
    alignItems: 'center',
    justifyContent: 'center',
  },

  dots: {
    flexDirection: 'row',
    alignItems: 'center',
  },

  dotButton: {
    minWidth: 28,
    minHeight: 48,
    alignItems: 'center',
    justifyContent: 'center',
  },

  dot: {
    width: 7,
    height: 7,
    borderRadius: THEME.radius.pill,
    backgroundColor: THEME.colors.border,
  },

  activeDot: {
    width: 20,
    backgroundColor: THEME.colors.primaryDark,
  },

  empty: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: THEME.spacing.lg,
    gap: THEME.spacing.md,
    borderRadius: THEME.radius.large,
    backgroundColor: THEME.colors.white,
    borderWidth: 1,
    borderColor: THEME.colors.border,
  },

  emptyText: {
    flex: 1,
    color: THEME.colors.textSecondary,
    fontSize: THEME.typography.size.label,
  },
});