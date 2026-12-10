import React, { useEffect, useState } from 'react';
import { ActivityIndicator } from 'react-native';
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

/** Catálogo de actividades publicadas con filtros por periodo y programa (HU-M2-08). */
export function CatalogScreen({ navigation, route }: Props) {
  const [programId, setProgramId] = useState(route.params?.programId);
  const programName = route.params?.programName;
  const [periodId, setPeriodId] = useState<string | undefined>();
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
      }),
    [page, periodId, programId],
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
