import React, { useEffect, useState } from 'react';
import { ActivityIndicator, ScrollView, StyleSheet } from 'react-native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import type { RootStackParamList } from '../../app/navigation/types';
import {
  listCatalogActivities,
  listCatalogPeriods,
  type CatalogActivitySummary,
} from '../../shared/api';
import { useResource } from '../../shared/hooks/useResource';
import { AppButton, AppText, Chip, FormScreen, StatusMessage } from '../../ui';
import { ActivityCard } from './ActivityCard';
import { PeriodFilter } from './PeriodFilter';

type Props = NativeStackScreenProps<RootStackParamList, 'Catalog'>;
const PAGE_SIZE = 20;

/** Estados públicos del catálogo (HU-M2-08): nunca borradores. */
const STATUS_FILTERS: { label: string; value?: string }[] = [
  { label: 'Todos los estados' },
  { label: 'Próximas', value: 'PUBLISHED' },
  { label: 'En ejecución', value: 'IN_PROGRESS' },
  { label: 'Finalizadas', value: 'FINISHED' },
  { label: 'Canceladas', value: 'CANCELLED' },
];

/** Catálogo de actividades publicadas con filtros por periodo y programa (HU-M2-08). */
export function CatalogScreen({ navigation, route }: Props) {
  const [programId, setProgramId] = useState(route.params?.programId);
  const programName = route.params?.programName;
  const [periodId, setPeriodId] = useState<string | undefined>();
  const [status, setStatus] = useState<string | undefined>();
  const [page, setPage] = useState(1);
  const [items, setItems] = useState<CatalogActivitySummary[]>([]);
  const periods = useResource(() => listCatalogPeriods(), []);
  const result = useResource(
    () =>
      listCatalogActivities({
        page: String(page),
        pageSize: String(PAGE_SIZE),
        periodId,
        programId,
        status,
      }),
    [page, periodId, programId, status],
  );

  useEffect(() => {
    if (result.data) {
      const fresh = result.data.items;
      setItems(current => (page === 1 ? fresh : [...current, ...fresh]));
    }
  }, [result.data, page]);

  const changePeriod = (id?: string) => {
    setPage(1);
    setPeriodId(id);
  };
  const more = result.data
    ? result.data.meta.page < result.data.meta.totalPages
    : false;

  return (
    <FormScreen>
      <AppText variant="title">Actividades</AppText>
      <PeriodFilter
        periods={periods.data ?? []}
        selected={periodId}
        onSelect={changePeriod}
      />
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.chips}
      >
        {STATUS_FILTERS.map(f => (
          <Chip
            key={f.label}
            label={f.label}
            selected={status === f.value}
            onPress={() => {
              setPage(1);
              setStatus(f.value);
            }}
          />
        ))}
      </ScrollView>
      {programId ? (
        <Chip
          label={`Programa: ${programName ?? 'seleccionado'} ✕`}
          selected
          onPress={() => {
            setPage(1);
            setProgramId(undefined);
          }}
        />
      ) : null}
      {result.error ? (
        <StatusMessage
          kind={result.error.kind}
          message={result.error.message}
          onRetry={result.reload}
        />
      ) : null}
      {!result.loading && !result.error && items.length === 0 ? (
        <AppText muted>
          No hay actividades publicadas con estos filtros.
        </AppText>
      ) : null}
      {items.map(a => (
        <ActivityCard
          key={a.id}
          activity={a}
          onPress={() =>
            navigation.navigate('ActivityDetail', { activityId: a.id })
          }
        />
      ))}
      {result.loading ? (
        <ActivityIndicator accessibilityLabel="Cargando" />
      ) : null}
      {more && !result.loading ? (
        <AppButton label="Cargar más" onPress={() => setPage(p => p + 1)} />
      ) : null}
    </FormScreen>
  );
}

const styles = StyleSheet.create({
  chips: { gap: 8 },
});
