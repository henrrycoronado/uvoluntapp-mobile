import React, { useState } from 'react';
import { ActivityIndicator, Pressable, StyleSheet, View } from 'react-native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import type { RootStackParamList } from '../../app/navigation/types';
import {
  listCatalogActivities,
  listCatalogPeriods,
  listCatalogPrograms,
  type CatalogActivitySummary,
} from '../../shared/api';
import { useResource } from '../../shared/hooks/useResource';
import {
  currentMonth,
  dayKey,
  formatDay,
  formatTime,
  monthLabel,
  monthRange,
} from '../../shared/format/boliviaTime';
import {
  AppText,
  Badge,
  Card,
  FilterBar,
  FormScreen,
  LinkButton,
  ScreenTitle,
  StatusMessage,
  useTheme,
} from '../../ui';
import { statusBadge } from './visual';

type Props = NativeStackScreenProps<RootStackParamList, 'Calendar'>;

/** Agrupa por día de Bolivia, en orden cronológico. */
export function groupByDay(
  items: CatalogActivitySummary[],
): { day: string; label: string; items: CatalogActivitySummary[] }[] {
  const sorted = [...items].sort(
    (a, b) => Date.parse(a.startsAt) - Date.parse(b.startsAt),
  );
  const groups = new Map<string, CatalogActivitySummary[]>();
  sorted.forEach(a => {
    const key = dayKey(a.startsAt);
    groups.set(key, [...(groups.get(key) ?? []), a]);
  });
  return [...groups.entries()].map(([day, list]) => ({
    day,
    label: formatDay(list[0].startsAt),
    items: list,
  }));
}

const WEEKDAYS = ['L', 'M', 'M', 'J', 'V', 'S', 'D'];
const pad = (n: number) => String(n).padStart(2, '0');

/** Celdas del mes, de lunes a domingo, con los días vecinos en gris (Figma EXPLORAR 04). */
function monthCells(year: number, month: number) {
  const first = new Date(Date.UTC(year, month, 1));
  const lead = (first.getUTCDay() + 6) % 7;
  const start = Date.UTC(year, month, 1 - lead);
  const count =
    Math.ceil(
      (lead + new Date(Date.UTC(year, month + 1, 0)).getUTCDate()) / 7,
    ) * 7;
  return Array.from({ length: count }, (_, i) => {
    const d = new Date(start + i * 86400000);
    return {
      key: `${d.getUTCFullYear()}-${pad(d.getUTCMonth() + 1)}-${pad(
        d.getUTCDate(),
      )}`,
      day: d.getUTCDate(),
      inMonth: d.getUTCMonth() === month,
    };
  });
}

/** Calendario mensual de actividades publicadas, filtrable por periodo y programa (HU-M2-08, Figma EXPLORAR 04). */
export function CalendarScreen({
  navigation,
  embedded,
}: Props & { embedded?: boolean }) {
  const { colors } = useTheme();
  const [month, setMonth] = useState(currentMonth());
  const [periodId, setPeriodId] = useState<string | undefined>();
  const [programId, setProgramId] = useState<string | undefined>();
  const [selected, setSelected] = useState<string | undefined>();
  const periods = useResource(() => listCatalogPeriods(), []);
  const programs = useResource(
    () => listCatalogPrograms({ pageSize: '100' }),
    [],
  );
  const range = monthRange(month.year, month.month);
  const result = useResource(
    () =>
      listCatalogActivities({
        pageSize: '100',
        fromDate: range.from,
        toDate: range.to,
        periodId,
        programId,
      }),
    [range.from, periodId, programId],
  );

  const shift = (delta: number) => {
    setSelected(undefined);
    setMonth(m => {
      const index = m.year * 12 + m.month + delta;
      return { year: Math.floor(index / 12), month: index % 12 };
    });
  };

  const days = result.data ? groupByDay(result.data.items) : [];
  const withActivity = new Set(days.map(d => d.day));
  const visible = selected ? days.filter(d => d.day === selected) : days;

  const content = (
    <>
      {embedded ? null : (
        <ScreenTitle
          title="Calendario"
          subtitle="Actividades del mes, en hora de Bolivia."
        />
      )}
      <FilterBar
        filters={[
          {
            title: 'Periodo',
            options: [
              { label: 'Todos los periodos' },
              ...(periods.data ?? []).map(p => ({
                label: p.label,
                value: p.id,
              })),
            ],
            value: periodId,
            onChange: setPeriodId,
          },
          {
            title: 'Programa',
            options: [
              { label: 'Todos los programas' },
              ...(programs.data?.items ?? []).map(p => ({
                label: p.name,
                value: p.id,
              })),
            ],
            value: programId,
            onChange: setProgramId,
          },
        ]}
      />
      <Card style={styles.calendar}>
        <View style={styles.monthBar}>
          <AppText variant="subtitle" accessibilityRole="header">
            {monthLabel(month.year, month.month).replace(' de ', ' ')}
          </AppText>
          <View style={styles.arrows}>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Mes anterior"
              onPress={() => shift(-1)}
              hitSlop={10}
            >
              <AppText style={styles.arrow}>‹</AppText>
            </Pressable>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Mes siguiente"
              onPress={() => shift(1)}
              hitSlop={10}
            >
              <AppText style={styles.arrow}>›</AppText>
            </Pressable>
          </View>
        </View>
        <View style={styles.grid}>
          {WEEKDAYS.map((w, i) => (
            <View key={`w${i}`} style={styles.cell}>
              <AppText variant="caption" muted>
                {w}
              </AppText>
            </View>
          ))}
          {monthCells(month.year, month.month).map(c => {
            const active = c.key === selected;
            const has = c.inMonth && withActivity.has(c.key);
            return (
              <Pressable
                key={c.key}
                disabled={!c.inMonth}
                accessibilityRole="button"
                accessibilityLabel={`Día ${c.day}${
                  has ? ', con actividades' : ''
                }`}
                accessibilityState={{ selected: active }}
                onPress={() => setSelected(active ? undefined : c.key)}
                style={styles.cell}
              >
                <View
                  style={[
                    styles.day,
                    active && { backgroundColor: colors.text },
                  ]}
                >
                  <AppText
                    style={[
                      styles.dayText,
                      {
                        color: active
                          ? colors.background
                          : c.inMonth
                          ? colors.text
                          : colors.iconMuted,
                      },
                    ]}
                  >
                    {c.day}
                  </AppText>
                  <View
                    style={[
                      styles.dot,
                      has
                        ? {
                            backgroundColor: active
                              ? colors.primary
                              : colors.success,
                          }
                        : null,
                    ]}
                  />
                </View>
              </Pressable>
            );
          })}
        </View>
      </Card>
      {result.loading ? (
        <ActivityIndicator accessibilityLabel="Cargando" />
      ) : null}
      {result.error ? (
        <StatusMessage
          kind={result.error.kind}
          message={result.error.message}
          onRetry={result.reload}
        />
      ) : null}
      {!result.loading && !result.error && days.length === 0 ? (
        <AppText muted>No hay actividades este mes con estos filtros.</AppText>
      ) : null}
      {visible.map(d => (
        <View key={d.day} style={styles.dayGroup}>
          <AppText variant="subtitle">
            {d.label.charAt(0).toUpperCase() + d.label.slice(1)}
          </AppText>
          {d.items.map(a => {
            const badge = statusBadge(a.status);
            const open = () =>
              navigation.navigate('ActivityDetail', { activityId: a.id });
            return (
              <Card key={a.id} onPress={open} accessibilityLabel={a.title}>
                <Badge label={badge.label} tone={badge.tone} />
                <AppText variant="subtitle">{a.title}</AppText>
                <AppText muted>
                  {formatTime(a.startsAt)}–{formatTime(a.endsAt)} ·{' '}
                  {a.programName ?? a.groupLabel ?? 'Actividad libre'}
                </AppText>
                <LinkButton
                  arrow="forward"
                  label="Ver detalle"
                  onPress={open}
                />
              </Card>
            );
          })}
        </View>
      ))}
      <AppText variant="caption" muted>
        Lista y calendario usan la misma fuente y los mismos filtros.
      </AppText>
    </>
  );
  return embedded ? content : <FormScreen>{content}</FormScreen>;
}

const styles = StyleSheet.create({
  calendar: { gap: 12 },
  monthBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  arrows: { flexDirection: 'row', gap: 18 },
  arrow: { fontSize: 22, lineHeight: 24 },
  grid: { flexDirection: 'row', flexWrap: 'wrap' },
  cell: { width: `${100 / 7}%`, alignItems: 'center', paddingVertical: 4 },
  day: {
    width: 40,
    height: 44,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
  },
  dayText: { fontSize: 15, fontWeight: '500' },
  dot: { width: 5, height: 5, borderRadius: 3, marginTop: 2 },
  dayGroup: { gap: 10 },
});
