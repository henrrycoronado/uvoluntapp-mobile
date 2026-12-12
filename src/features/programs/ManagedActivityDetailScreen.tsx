import React from 'react';
import { ActivityIndicator } from 'react-native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import type { RootStackParamList } from '../../app/navigation/types';
import { getActivity, listActivityReschedules } from '../../shared/api';
import { useResource } from '../../shared/hooks/useResource';
import { formatRange } from '../../shared/format/boliviaTime';
import {
  ACTIVITY_STATUS_LABEL,
  MODALITY_LABEL,
} from '../../shared/format/labels';
import {
  AppText,
  Card,
  FormScreen,
  ScreenTitle,
  StatusMessage,
} from '../../ui';

type Props = NativeStackScreenProps<
  RootStackParamList,
  'ManagedActivityDetail'
>;

/** Ficha de solo lectura para el responsable: estado, cancelación e historial de reprogramaciones. */
export function ManagedActivityDetailScreen({ route }: Props) {
  const { activityId } = route.params;
  const activity = useResource(() => getActivity(activityId), [activityId]);
  const history = useResource(
    () => listActivityReschedules(activityId),
    [activityId],
  );

  if (activity.loading) {
    return (
      <FormScreen>
        <ActivityIndicator accessibilityLabel="Cargando" />
      </FormScreen>
    );
  }
  if (activity.error || !activity.data) {
    return (
      <FormScreen>
        <StatusMessage
          kind={activity.error?.kind ?? 'error'}
          message={activity.error?.message ?? 'No encontramos esta actividad.'}
          onRetry={activity.reload}
        />
      </FormScreen>
    );
  }

  const a = activity.data;
  return (
    <FormScreen>
      <ScreenTitle title={a.title} />
      <AppText muted>
        {a.programName ?? a.groupLabel ?? 'Actividad libre'}
      </AppText>
      <Card>
        <AppText>Estado: {ACTIVITY_STATUS_LABEL[a.status] ?? a.status}</AppText>
        <AppText>{formatRange(a.startsAt, a.endsAt)}</AppText>
        <AppText>
          {MODALITY_LABEL[a.modality]}
          {a.location ? ` · ${a.location}` : ''}
        </AppText>
        {a.requiresRegistration ? (
          <AppText>Cupo: {a.capacity ?? 'sin límite'}</AppText>
        ) : (
          <AppText>Sin inscripción previa</AppText>
        )}
        {a.cancellationReason ? (
          <AppText>Motivo de cancelación: {a.cancellationReason}</AppText>
        ) : null}
      </Card>
      <AppText variant="subtitle">Reprogramaciones</AppText>
      {history.error ? (
        <StatusMessage
          kind={history.error.kind}
          message={history.error.message}
          onRetry={history.reload}
        />
      ) : null}
      {history.data && history.data.length === 0 ? (
        <AppText muted>Sin reprogramaciones.</AppText>
      ) : null}
      {history.data?.map(r => (
        <Card key={r.id}>
          <AppText>
            De {formatRange(r.previousStartsAt, r.previousEndsAt)}
          </AppText>
          <AppText>a {formatRange(r.newStartsAt, r.newEndsAt)}</AppText>
          <AppText variant="caption" muted>
            Motivo: {r.reason}
          </AppText>
        </Card>
      ))}
    </FormScreen>
  );
}
