import React from 'react';
import { AppText, Card } from '../../ui';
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
  };
  onPress(): void;
}

export function ActivityCard({ activity, onPress }: Props) {
  const origin =
    activity.programName ?? activity.groupLabel ?? 'Actividad libre';
  return (
    <Card onPress={onPress} accessibilityLabel={activity.title}>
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
