import React, { useState } from 'react';
import { ActivityIndicator, StyleSheet, View } from 'react-native';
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
  Card,
  Chip,
  FormScreen,
  LinkButton,
  StatusMessage,
  useTheme,
} from '../../ui';
import { PeriodFilter } from './PeriodFilter';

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

/** Calendario mensual de actividades publicadas, filtrable por programa y periodo (HU-M2-08). */
export function CalendarScreen({ navigation }: Props) {
  const { spacing } = useTheme();
  const [month, setMonth] = useState(currentMonth());
  const [periodId, setPeriodId] = useState<string | undefined>();
  const [programId, setProgramId] = useState<string | undefined>();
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

  const shift = (delta: number) =>
    setMonth(m => {
      const index = m.year * 12 + m.month + delta;
      return { year: Math.floor(index / 12), month: index % 12 };
    });

  const days = result.data ? groupByDay(result.data.items) : [];
  return (
    <FormScreen>
      <View style={styles.monthBar}>
        <LinkButton label="‹ Anterior" onPress={() => shift(-1)} />
        <AppText variant="subtitle" accessibilityRole="header">
          {monthLabel(month.year, month.month)}
        </AppText>
        <LinkButton label="Siguiente ›" onPress={() => shift(1)} />
      </View>
      <PeriodFilter
        periods={periods.data ?? []}
        selected={periodId}
        onSelect={setPeriodId}
      />
      {programs.data?.items.length ? (
        <View style={[styles.wrap, { gap: spacing.sm }]}>
          <Chip
            label="Todos los programas"
            selected={!programId}
            onPress={() => setProgramId(undefined)}
          />
          {programs.data.items.map(p => (
            <Chip
              key={p.id}
              label={p.name}
              selected={programId === p.id}
              onPress={() => setProgramId(p.id)}
            />
          ))}
        </View>
      ) : null}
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
      {days.map(d => (
        <View key={d.day} style={{ gap: spacing.sm }}>
          <AppText variant="subtitle">{d.label}</AppText>
          {d.items.map(a => (
            <Card
              key={a.id}
              onPress={() =>
                navigation.navigate('ActivityDetail', { activityId: a.id })
              }
              accessibilityLabel={a.title}
            >
              <AppText style={styles.strong}>
                {formatTime(a.startsAt)} – {formatTime(a.endsAt)} · {a.title}
              </AppText>
              <AppText variant="caption" muted>
                {a.programName ?? a.groupLabel ?? 'Actividad libre'}
                {a.status === 'CANCELLED' ? ' · Cancelada' : ''}
              </AppText>
            </Card>
          ))}
        </View>
      ))}
    </FormScreen>
  );
}

const styles = StyleSheet.create({
  monthBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  wrap: { flexDirection: 'row', flexWrap: 'wrap' },
  strong: { fontWeight: '600' },
});
