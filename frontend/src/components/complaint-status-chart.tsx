import { useState } from 'react';
import {
  Pressable,
  StyleSheet,
  Text,
  View,
} from 'react-native';

import Svg, { Circle } from 'react-native-svg';

import { THEME } from '../constants/theme';

type StatusCounts = {
  open: number;
  inReview: number;
  closed: number;
};

type Props = {
  total: number | undefined;
  counts: StatusCounts | null;
};

const RADIUS = 60;
const CIRCUMFERENCE = 2 * Math.PI * RADIUS;

export default function ComplaintStatusChart({
  total,
  counts,
}: Props) {
  const [selected, setSelected] =
    useState<number | null>(null);

  if (total === undefined || counts === null) {
    return (
      <Text style={styles.help}>
        No disponible
      </Text>
    );
  }

  const segments = [
    {
      label: 'Caso abierto',
      value: counts.open,
      color: THEME.colors.primaryDark,
    },
    {
      label: 'En revisi\u00f3n',
      value: counts.inReview,
      color: '#B7791F',
    },
    {
      label: 'Cerrado',
      value: counts.closed,
      color: THEME.colors.success,
    },
  ];

  const sum = segments.reduce(
    (result, item) => result + item.value,
    0,
  );

  const consistent = sum === total;

  const activeIndex =
    selected !== null &&
    segments[selected]?.value > 0
      ? selected
      : null;

  const activeSegment =
    activeIndex === null
      ? null
      : segments[activeIndex];

  const percentage = (value: number) =>
    total > 0
      ? `${((value / total) * 100).toFixed(1)}%`
      : '0%';

  let offset = 0;

  return (
    <View style={styles.root}>
      <Text style={styles.subtitle}>
        {'Distribuci\u00f3n de reportes por estado'}
      </Text>

      {!consistent && (
        <Text style={styles.warning}>
          Los conteos por estado no coinciden con el total.
          No es posible representar la distribución.
        </Text>
      )}

      {consistent && total === 0 && (
        <Text style={styles.help}>
          Sin reportes registrados.
        </Text>
      )}

      <View style={styles.chartRow}>
        {consistent && (
          <View
            style={styles.chart}
            accessible
            accessibilityLabel={
              `Total de reportes: ${total}`
            }
          >
            <Svg
              width="100%"
              height="100%"
              viewBox="0 0 160 160"
            >
              <Circle
                cx={80}
                cy={80}
                r={RADIUS}
                fill="none"
                stroke={THEME.colors.divider}
                strokeWidth={19}
              />

              {total > 0 &&
                segments.map((item, index) => {
                  const length =
                    (item.value / total) *
                    CIRCUMFERENCE;

                  const start = offset;
                  offset += length;

                  if (item.value === 0) {
                    return null;
                  }

                  return (
                    <Circle
                      key={item.label}
                      cx={80}
                      cy={80}
                      r={RADIUS}
                      fill="none"
                      stroke={item.color}
                      strokeWidth={19}
                      strokeDasharray={[
                        length,
                        Math.max(
                          0,
                          CIRCUMFERENCE - length,
                        ),
                      ]}
                      strokeDashoffset={-start}
                      rotation={-90}
                      originX={80}
                      originY={80}
                      opacity={
                        activeIndex === null ||
                        activeIndex === index
                          ? 1
                          : 0.2
                      }
                    />
                  );
                })}
            </Svg>

            <View
              style={styles.chartCenter}
              pointerEvents="none"
            >
              <Text
                style={styles.total}
                adjustsFontSizeToFit
                numberOfLines={1}
              >
                {activeSegment?.value ?? total}
              </Text>

              <Text style={styles.centerLabel}>
                {activeSegment
                  ? percentage(activeSegment.value)
                  : 'Reportes'}
              </Text>
            </View>
          </View>
        )}

        <View style={styles.legend}>
          {!consistent && (
            <Text style={styles.help}>
              Total de reportes: {total}
            </Text>
          )}

          {segments.map((item, index) => (
            <Pressable
              key={item.label}
              disabled={!consistent || item.value === 0}
              accessibilityRole="button"
              accessibilityLabel={
                `${item.label}: ${item.value}` +
                (consistent
                  ? `, ${percentage(item.value)}`
                  : '')
              }
              accessibilityState={{
                selected: activeIndex === index,
                disabled:
                  !consistent || item.value === 0,
              }}
              onPress={() =>
                setSelected((previous) =>
                  previous === index ? null : index,
                )
              }
              style={[
                styles.legendItem,
                activeIndex === index &&
                  styles.selectedItem,
              ]}
            >
              <View
                style={[
                  styles.dot,
                  { backgroundColor: item.color },
                ]}
              />

              <View style={styles.legendText}>
                <Text style={styles.legendLabel}>
                  {item.label}
                </Text>

                {consistent && (
                  <Text style={styles.help}>
                    {percentage(item.value)}
                  </Text>
                )}
              </View>

              <Text
                style={[
                  styles.legendValue,
                  { color: item.color },
                ]}
              >
                {item.value}
              </Text>
            </Pressable>
          ))}
        </View>
      </View>

      {consistent && total > 0 && (
        <Text style={styles.help}>
          Selecciona un estado para consultar su proporción.
        </Text>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    gap: THEME.spacing.md,
  },

  subtitle: {
    color: THEME.colors.textSecondary,
    fontSize: THEME.typography.size.label,
  },

  chartRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'center',
    justifyContent: 'center',
    gap: THEME.spacing.sm,
  },

  chart: {
    width: 140,
    height: 140,
    position: 'relative',
  },

  chartCenter: {
    position: 'absolute',
    top: 30,
    bottom: 30,
    left: 30,
    right: 30,
    alignItems: 'center',
    justifyContent: 'center',
  },

  total: {
    color: THEME.colors.text,
    fontSize: 30,
    fontWeight: THEME.typography.weight.heavy,
    maxWidth: '100%',
  },

  centerLabel: {
    color: THEME.colors.textSecondary,
    fontSize: 11,
    textAlign: 'center',
  },

  legend: {
    flexGrow: 1,
    flexBasis: 125,
    minWidth: 125,
    gap: THEME.spacing.xs,
  },

  legendItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: THEME.spacing.sm,
    padding: THEME.spacing.xs,
    borderRadius: THEME.radius.small,
    minHeight: THEME.layout.minTouchTarget,
  },

  selectedItem: {
    backgroundColor: THEME.colors.surface,
  },

  dot: {
    width: 10,
    height: 10,
    borderRadius: 5,
  },

  legendText: {
    flex: 1,
    gap: 2,
  },

  legendLabel: {
    color: THEME.colors.text,
    fontSize: 12,
    fontWeight: THEME.typography.weight.medium,
  },

  legendValue: {
    fontSize: 18,
    fontWeight: THEME.typography.weight.heavy,
  },

  help: {
    color: THEME.colors.textSecondary,
    fontSize: 12,
    lineHeight: 18,
  },

  warning: {
    color: THEME.colors.error,
    fontSize: 12,
    lineHeight: 18,
  },
});