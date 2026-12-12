import React from 'react';
import { ActivityIndicator } from 'react-native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import type { RootStackParamList } from '../../app/navigation/types';
import { getCatalogActivity } from '../../shared/api';
import { useResource } from '../../shared/hooks/useResource';
import {
  formatRange,
  formatTime,
  shortDateTime,
} from '../../shared/format/boliviaTime';
import { MODALITY_LABEL } from '../../shared/format/labels';
import { Linking, StyleSheet, View } from 'react-native';
import { imageUri } from '../../shared/api/images';
import {
  AppText,
  Badge,
  Card,
  DataRow,
  FormScreen,
  LinkButton,
  Photo,
  ScreenTitle,
  StatusMessage,
  fonts,
  useTheme,
} from '../../ui';
import { fallbackPhoto, participationLabel, statusBadge } from './visual';

type Props = NativeStackScreenProps<RootStackParamList, 'ActivityDetail'>;

/** Detalle de una actividad del catálogo (Figma EXPLORAR 07 a 11), con los datos que entrega la API. */
export function ActivityDetailScreen({ route }: Props) {
  const { colors } = useTheme();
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
  const status = statusBadge(a.status);
  const closed = a.status === 'CANCELLED' || a.status === 'FINISHED';
  return (
    <FormScreen>
      <Photo
        uri={a.imageUrl ? imageUri(a.imageUrl, false) : undefined}
        fallback={fallbackPhoto(a.id)}
        style={styles.image}
        accessibilityLabel={`Imagen de ${a.title}`}
      />
      {a.status === 'CANCELLED' ? (
        <View
          style={[styles.alert, { backgroundColor: colors.errorBackground }]}
        >
          <AppText style={[styles.alertTitle, { color: colors.error }]}>
            Actividad cancelada
          </AppText>
          <AppText variant="caption" style={{ color: colors.error }}>
            Se conserva para consulta. No admite inscripciones ni registro de
            asistencia.
          </AppText>
        </View>
      ) : null}
      <View style={styles.badges}>
        <Badge label={status.label} tone={status.tone} />
        <Badge
          label={closed ? 'Solo consulta' : participationLabel(a)}
          tone="neutral"
        />
      </View>
      <ScreenTitle
        title={a.title}
        subtitle={
          a.programName
            ? `Programa: ${a.programName}`
            : a.groupLabel ?? 'Actividad libre'
        }
      />
      {a.description ? (
        <Card>
          <AppText variant="heading">Acerca de la actividad</AppText>
          <AppText muted>{a.description}</AppText>
        </Card>
      ) : null}
      <Card style={styles.section}>
        <AppText variant="heading">Fecha y horario</AppText>
        <DataRow label="Inicio" value={shortDateTime(a.startsAt)} />
        <DataRow label="Fin" value={shortDateTime(a.endsAt)} />
        <DataRow label="Modalidad" value={MODALITY_LABEL[a.modality]} />
        <AppText variant="caption" muted>
          {formatRange(a.startsAt, a.endsAt)} · hora de Bolivia
        </AppText>
      </Card>
      {a.location || hasMap ? (
        <Card style={styles.section}>
          <AppText variant="heading">Lugar y ubicación</AppText>
          {a.location ? <AppText variant="strong">{a.location}</AppText> : null}
          {hasMap ? (
            <>
              <View
                style={[styles.map, { backgroundColor: colors.mapPlaceholder }]}
              >
                <AppText variant="caption" muted>
                  {latitude?.toFixed(5)}, {longitude?.toFixed(5)}
                </AppText>
              </View>
              <LinkButton
                arrow="external"
                label="Ver ubicación en el mapa"
                onPress={() => {
                  Linking.openURL(
                    `geo:${latitude},${longitude}?q=${latitude},${longitude}`,
                  ).catch(() => undefined);
                }}
              />
            </>
          ) : null}
        </Card>
      ) : null}
      <Card style={styles.section}>
        <AppText variant="heading">Participación</AppText>
        {a.status === 'CANCELLED' ? (
          <AppText muted>
            La actividad está cancelada: no se registra asistencia ni se
            acreditan horas.
          </AppText>
        ) : !a.requiresRegistration ? (
          <AppText muted>
            Sin inscripción previa. El encargado registra la asistencia en el
            lugar desde su aplicación.
          </AppText>
        ) : null}
        <DataRow
          label="Inscripción previa"
          value={
            a.requiresRegistration
              ? 'Requiere inscripción'
              : 'No requiere inscripción'
          }
        />
        <DataRow label="Cupo" value={capacity} />
        <DataRow label="Horas previstas" value={a.expectedHours} />
        {a.participationConditions ? (
          <DataRow label="Requisitos" value={a.participationConditions} />
        ) : (
          <DataRow label="Requisitos" value="Ninguna" />
        )}
      </Card>
      {groups.length ? (
        <Card style={styles.section}>
          <AppText variant="heading">Grupos y turnos</AppText>
          <AppText variant="caption" muted>
            {a.participation?.allowMultipleGroups
              ? 'Multirregistro habilitado: puedes inscribirte en varios grupos si sus horarios no se solapan.'
              : 'Solo puedes inscribirte en un grupo.'}
          </AppText>
          {groups.map(g => (
            <View
              key={g.id}
              style={[styles.group, { borderColor: colors.borderSoft }]}
            >
              <AppText variant="strong">
                {g.name} · {formatTime(g.startsAt)}–{formatTime(g.endsAt)}
              </AppText>
              {g.capacity ? (
                <AppText variant="caption" style={{ color: colors.success }}>
                  Cupo {g.capacity}
                </AppText>
              ) : null}
            </View>
          ))}
        </Card>
      ) : null}
    </FormScreen>
  );
}

const styles = StyleSheet.create({
  image: { width: '100%', height: 190, borderRadius: 12 },
  badges: { flexDirection: 'row', flexWrap: 'wrap', gap: 6 },
  section: { gap: 10 },
  alert: { borderRadius: 12, padding: 14, gap: 4 },
  alertTitle: { fontFamily: fonts.semibold, fontSize: 14 },
  map: {
    height: 140,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  group: { borderWidth: 1, borderRadius: 12, padding: 12, gap: 4 },
});
