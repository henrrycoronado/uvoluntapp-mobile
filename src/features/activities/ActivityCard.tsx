import React from 'react';
import { StyleSheet } from 'react-native';
import { imageUri } from '../../shared/api/images';
import { AppText, Card, RemoteImage } from '../../ui';
import { formatRange } from '../../shared/format/boliviaTime';
import {
  ACTIVITY_STATUS_LABEL,
  MODALITY_LABEL,
} from '../../shared/format/labels';

interface Props {
  activity: {
    title: string;
    programName?: string;
    groupLabel?: string;
    startsAt: string;
    endsAt: string;
    modality: 'IN_PERSON' | 'VIRTUAL' | 'HYBRID';
    location?: string;
    status: string;
    imageUrl?: string;
  };
  onPress(): void;
}

export function ActivityCard({ activity, onPress }: Props) {
  const origin =
    activity.programName ?? activity.groupLabel ?? 'Actividad libre';
  return (
    <Card onPress={onPress} accessibilityLabel={activity.title}>
      {activity.imageUrl ? (
        <RemoteImage
          uri={imageUri(activity.imageUrl)}
          style={styles.image}
          accessibilityLabel={`Imagen de ${activity.title}`}
        />
      ) : null}
      <AppText variant="subtitle">{activity.title}</AppText>
      <AppText muted>{origin}</AppText>
      <AppText>{formatRange(activity.startsAt, activity.endsAt)}</AppText>
      <AppText variant="caption" muted>
        {MODALITY_LABEL[activity.modality]}
        {activity.location ? ` · ${activity.location}` : ''}
        {activity.status !== 'PUBLISHED'
          ? ` · ${ACTIVITY_STATUS_LABEL[activity.status] ?? activity.status}`
          : ''}
      </AppText>
    </Card>
  );
}

const styles = StyleSheet.create({
  image: { width: '100%', height: 140, borderRadius: 8 },
});
