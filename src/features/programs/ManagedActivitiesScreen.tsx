import React from 'react';
import { ActivityIndicator } from 'react-native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import type { RootStackParamList } from '../../app/navigation/types';
import { listActivities } from '../../shared/api';
import { useResource } from '../../shared/hooks/useResource';
import { AppText, FormScreen, StatusMessage } from '../../ui';
import { ActivityCard } from '../activities/ActivityCard';

type Props = NativeStackScreenProps<RootStackParamList, 'ManagedActivities'>;

/** Actividades de un programa a cargo, incluidos borradores y canceladas que la API permite ver. */
export function ManagedActivitiesScreen({ navigation, route }: Props) {
  const { programId, programName } = route.params;
  const result = useResource(
    () => listActivities({ programId, pageSize: '100' }),
    [programId],
  );
  const items = result.data
    ? [...result.data.items].sort(
        (a, b) => Date.parse(b.startsAt) - Date.parse(a.startsAt),
      )
    : [];
  return (
    <FormScreen>
      <AppText variant="title">{programName}</AppText>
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
      {result.data && items.length === 0 ? (
        <AppText muted>Este programa todavía no tiene actividades.</AppText>
      ) : null}
      {items.map(a => (
        <ActivityCard
          key={a.id}
          activity={a}
          onPress={() =>
            navigation.navigate('ManagedActivityDetail', { activityId: a.id })
          }
        />
      ))}
    </FormScreen>
  );
}
