import React from 'react';
import { ActivityIndicator } from 'react-native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import type { RootStackParamList } from '../../app/navigation/types';
import { getCatalogActivity } from '../../shared/api';
import { useResource } from '../../shared/hooks/useResource';
import { formatRange } from '../../shared/format/boliviaTime';
import {
  ACTIVITY_STATUS_LABEL,
  MODALITY_LABEL,
} from '../../shared/format/labels';
import { Linking, StyleSheet } from 'react-native';
import { imageUri } from '../../shared/api/images';
import {
  AppText,
  Card,
  FormScreen,
  LinkButton,
  RemoteImage,
  StatusMessage,
} from '../../ui';

type Props = NativeStackScreenProps<RootStackParamList, 'ActivityDetail'>;

function Row({
  label,
  value,
}: {
  label: string;
  value?: string | number | null;
}) {
  if (value === undefined || value === null || value === '') return null;
  return (
    <>
      <AppText variant="caption" muted>
        {label}
      </AppText>
      <AppText>{String(value)}</AppText>
    </>
  );
}

/** Detalle de una actividad del catálogo: fecha, lugar, cupo y condiciones tal como los entrega la API. */
export function ActivityDetailScreen({ route }: Props) {
  const activity = useResource(
    () => getCatalogActivity(route.params.activityId),
    [route.params.activityId],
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
  // Una actividad SIMPLE (sin inscripción previa) no tiene grupos ni cupos (HU-M2-05).
  const groups = a.requiresRegistration ? a.participation?.groups ?? [] : [];
  const latitude = a.participation?.latitude;
  const longitude = a.participation?.longitude;
  const hasMap = latitude != null && longitude != null;
  const capacity = !a.requiresRegistration
    ? null
    : groups.length
    ? 'Por grupo'
    : a.capacity ?? 'Sin límite de cupo';
  return (
    <FormScreen>
      {a.imageUrl ? (
        <RemoteImage
          uri={imageUri(a.imageUrl, false)}
          style={styles.image}
          accessibilityLabel={`Imagen de ${a.title}`}
        />
      ) : null}
      <AppText variant="title">{a.title}</AppText>
      <AppText muted>
        {a.programName ?? a.groupLabel ?? 'Actividad libre'}
      </AppText>
      <Card>
        <Row
          label="Estado"
          value={ACTIVITY_STATUS_LABEL[a.status] ?? a.status}
        />
        <Row
          label="Fecha (hora de Bolivia)"
          value={formatRange(a.startsAt, a.endsAt)}
        />
        <Row label="Modalidad" value={MODALITY_LABEL[a.modality]} />
        <Row label="Lugar" value={a.location} />
        {hasMap ? (
          <LinkButton
            label="Ver ubicación en el mapa"
            onPress={() => {
              Linking.openURL(
                `geo:${latitude},${longitude}?q=${latitude},${longitude}`,
              ).catch(() => undefined);
            }}
          />
        ) : null}
        <Row label="Cupo" value={capacity} />
        <Row label="Horas previstas" value={a.expectedHours} />
        <Row
          label="Inscripción previa"
          value={
            a.requiresRegistration
              ? 'Requiere inscripción'
              : 'No requiere inscripción'
          }
        />
      </Card>
      {a.description ? (
        <Card>
          <AppText variant="subtitle">Descripción</AppText>
          <AppText>{a.description}</AppText>
        </Card>
      ) : null}
      {a.participationConditions ? (
        <Card>
          <AppText variant="subtitle">Condiciones de participación</AppText>
          <AppText>{a.participationConditions}</AppText>
        </Card>
      ) : null}
      {groups.length ? (
        <Card>
          <AppText variant="subtitle">Grupos y turnos</AppText>
          <AppText variant="caption" muted>
            {a.participation?.allowMultipleGroups
              ? 'Multirregistro habilitado: puedes inscribirte en varios grupos si sus horarios no se solapan.'
              : 'Solo puedes inscribirte en un grupo.'}
          </AppText>
          {groups.map(g => (
            <AppText key={g.id}>
              {g.name} · {formatRange(g.startsAt, g.endsAt)}
              {g.capacity ? ` · cupo ${g.capacity}` : ''}
            </AppText>
          ))}
        </Card>
      ) : null}
    </FormScreen>
  );
}

const styles = StyleSheet.create({
  image: { width: '100%', height: 200, borderRadius: 12 },
});
