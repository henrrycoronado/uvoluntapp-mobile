import React, { useEffect, useState } from 'react';
import { ActivityIndicator, StyleSheet } from 'react-native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import type { RootStackParamList } from '../../app/navigation/types';
import {
  listCatalogActivities,
  listCatalogPeriods,
  type CatalogActivitySummary,
} from '../../shared/api';
import { useResource } from '../../shared/hooks/useResource';
import { imageUri } from '../../shared/api/images';
import {
  AppButton,
  AppText,
  Badge,
  Card,
  Chip,
  FilterBar,
  FormScreen,
  Photo,
  ScreenTitle,
  StatusMessage,
  type Filter,
} from '../../ui';
import { ActivityCard } from './ActivityCard';
import { fallbackPhoto } from './visual';

type Props = NativeStackScreenProps<RootStackParamList, 'Catalog'>;
const PAGE_SIZE = 20;

/** Estados públicos del catálogo (HU-M2-08): nunca borradores. */
const STATUS_FILTERS: { label: string; value?: string }[] = [
  { label: 'Todos los estados' },
  { label: 'Publicadas', value: 'PUBLISHED' },
  { label: 'En ejecución', value: 'IN_PROGRESS' },
  { label: 'Finalizadas', value: 'FINISHED' },
  { label: 'Canceladas', value: 'CANCELLED' },
];

/**
 * Actividades del catálogo (Figma EXPLORAR 03) con filtros de periodo y estado (HU-M2-08).
 * Con un programa elegido es la ficha del programa (EXPLORAR 02).
 */
export function CatalogScreen({
  navigation,
  route,
  embedded,
}: Props & { embedded?: boolean }) {
  const params = route.params;
  const [programId, setProgramId] = useState(params?.programId);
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

  const more = result.data
    ? result.data.meta.page < result.data.meta.totalPages
    : false;
  const isProgram = !!programId && !embedded;
  const periodFilter: Filter = {
    title: 'Periodo',
    options: [
      { label: 'Todos los periodos' },
      ...(periods.data ?? []).map(p => ({ label: p.label, value: p.id })),
    ],
    value: periodId,
    onChange: id => {
      setPage(1);
      setPeriodId(id);
    },
  };
  const statusFilter: Filter = {
    title: 'Estado',
    options: STATUS_FILTERS,
    value: status,
    onChange: value => {
      setPage(1);
      setStatus(value);
    },
  };

  const content = (
    <>
      {isProgram ? (
        <>
          <Photo
            uri={
              params?.programImageUrl
                ? imageUri(params.programImageUrl)
                : undefined
            }
            fallback={fallbackPhoto(programId)}
            style={styles.cover}
            accessibilityLabel={`Portada de ${
              params?.programName ?? 'programa'
            }`}
          />
          <Badge label="Activo" tone="success" />
          <ScreenTitle
            title={params?.programName ?? 'Programa'}
            subtitle={params?.programDescription}
          />
          <AppText variant="subtitle">Actividades del programa</AppText>
          <FilterBar filters={[periodFilter, statusFilter]} />
        </>
      ) : (
        <>
          {embedded ? null : (
            <ScreenTitle
              title="Actividades"
              subtitle="Actividades publicadas de Pastoral."
            />
          )}
          <FilterBar filters={[periodFilter, statusFilter]} />
          {programId ? (
            <Chip
              label={`Programa: ${params?.programName ?? 'seleccionado'} ✕`}
              selected
              onPress={() => {
                setPage(1);
                setProgramId(undefined);
              }}
            />
          ) : null}
          {result.data ? (
            <AppText variant="label" muted>
              {result.data.meta.totalCount === 1
                ? '1 actividad'
                : `${result.data.meta.totalCount} actividades`}
            </AppText>
          ) : null}
        </>
      )}
      {result.error ? (
        <StatusMessage
          kind={result.error.kind}
          message={result.error.message}
          onRetry={result.reload}
        />
      ) : null}
      {!result.loading && !result.error && items.length === 0 ? (
        <Card style={styles.empty}>
          <AppText variant="subtitle" style={styles.center}>
            Sin resultados
          </AppText>
          <AppText muted style={styles.center}>
            No hay actividades publicadas con estos filtros.
          </AppText>
          {periodId || status ? (
            <AppButton
              variant="outline"
              label="Limpiar filtros"
              onPress={() => {
                setPage(1);
                setPeriodId(undefined);
                setStatus(undefined);
              }}
            />
          ) : null}
        </Card>
      ) : null}
      {items.map(a => (
        <ActivityCard
          key={a.id}
          activity={a}
          compact={isProgram}
          onPress={() =>
            navigation.navigate('ActivityDetail', { activityId: a.id })
          }
        />
      ))}
      {result.loading ? (
        <ActivityIndicator accessibilityLabel="Cargando" />
      ) : null}
      {more && !result.loading ? (
        <AppButton
          variant="outline"
          label="Cargar más"
          onPress={() => setPage(p => p + 1)}
        />
      ) : null}
      <AppText variant="caption" muted>
        {isProgram
          ? 'Cambia el periodo para ver las actividades de otras gestiones. Los programas no pertenecen a un periodo: cada actividad sí.'
          : 'Se ven actividades publicadas, en ejecución, finalizadas y canceladas; nunca los borradores.'}
      </AppText>
    </>
  );
  return embedded ? content : <FormScreen>{content}</FormScreen>;
}

const styles = StyleSheet.create({
  cover: { width: '100%', height: 190, borderRadius: 12 },
  empty: { gap: 12, paddingVertical: 24 },
  center: { textAlign: 'center' },
});
