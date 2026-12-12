import React from 'react';
import { StyleSheet, View } from 'react-native';
import { imageUri } from '../../shared/api/images';
import { shortRange } from '../../shared/format/boliviaTime';
import { MODALITY_LABEL } from '../../shared/format/labels';
import { AppText, Badge, Card, LinkButton, Photo } from '../../ui';
import { fallbackPhoto, participationLabel, statusBadge } from './visual';

interface Props {
  activity: {
    id: string;
    title: string;
    programName?: string;
    groupLabel?: string;
    startsAt: string;
    endsAt: string;
    modality: 'IN_PERSON' | 'VIRTUAL' | 'HYBRID';
    location?: string;
    status: string;
    imageUrl?: string;
    requiresRegistration?: boolean;
    participation?: { groups?: unknown[] };
  };
  onPress(): void;
  /** compact: sin foto, como las actividades dentro de la ficha de un programa (EXPLORAR 02). */
  compact?: boolean;
}

/** Tarjeta de actividad del catálogo (Figma EXPLORAR 03). */
export function ActivityCard({ activity, onPress, compact }: Props) {
  const status = statusBadge(activity.status);
  const origin =
    activity.programName ?? activity.groupLabel ?? 'Actividad libre';
  return (
    <Card onPress={onPress} accessibilityLabel={activity.title}>
      {compact ? null : (
        <Photo
          uri={activity.imageUrl ? imageUri(activity.imageUrl) : undefined}
          fallback={fallbackPhoto(activity.id)}
          style={styles.image}
          accessibilityLabel={`Imagen de ${activity.title}`}
        />
      )}
      <View style={styles.badges}>
        <Badge label={status.label} tone={status.tone} />
        {compact ? null : (
          <Badge label={participationLabel(activity)} tone="neutral" />
        )}
      </View>
      <AppText variant="subtitle">{activity.title}</AppText>
      {compact ? null : (
        <AppText variant="caption" muted>
          {origin}
        </AppText>
      )}
      <AppText variant="caption" muted>
        {shortRange(activity.startsAt, activity.endsAt)} ·{' '}
        {MODALITY_LABEL[activity.modality]}
      </AppText>
      <LinkButton arrow="forward" label="Ver detalle" onPress={onPress} />
    </Card>
  );
}

const styles = StyleSheet.create({
  image: { width: '100%', height: 120, borderRadius: 10 },
  badges: { flexDirection: 'row', flexWrap: 'wrap', gap: 6 },
});
