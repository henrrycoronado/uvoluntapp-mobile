import React from 'react';
import { ActivityIndicator } from 'react-native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import type { RootStackParamList } from '../../app/navigation/types';
import {
  getActivity,
  getMyProfile,
  listPrograms,
  type ActivityResponse,
  type ProgramResponse,
  type RoleAssignmentResponse,
} from '../../shared/api';
import { useResource } from '../../shared/hooks/useResource';
import { formatRange } from '../../shared/format/boliviaTime';
import { PROGRAM_STATUS_LABEL, ROLE_LABEL } from '../../shared/format/labels';
import {
  AppText,
  Badge,
  Card,
  FormScreen,
  ScreenTitle,
  StatusMessage,
} from '../../ui';
import { activeRoles } from '../profile/roles';

type Props = NativeStackScreenProps<RootStackParamList, 'MyPrograms'>;

export interface MyResponsibilities {
  programs: { program: ProgramResponse; role: string }[];
  activities: { activity: ActivityResponse; role: string }[];
}

/** Rol con el que la persona gestiona un programa: el de ese ámbito o, si no, el global. */
export function roleFor(
  roles: RoleAssignmentResponse[],
  programId: string,
): string {
  const scoped = roles.find(
    r => r.scope === 'PROGRAM' && r.scopeId === programId,
  );
  if (scoped) return ROLE_LABEL[scoped.role];
  const global = roles.find(r => r.scope === 'GLOBAL');
  return global ? ROLE_LABEL[global.role] : 'Equipo del programa';
}

/** Lo que la API reconoce como a cargo de la persona; nunca recursos ajenos. */
export async function loadResponsibilities(): Promise<MyResponsibilities> {
  const [profile, page] = await Promise.all([
    getMyProfile(),
    listPrograms({ pageSize: '100' }),
  ]);
  const roles = activeRoles(profile);
  const programs = page.items
    .filter(p => p.canManage)
    .map(program => ({ program, role: roleFor(roles, program.id) }));
  const delegated = roles.filter(r => r.scope === 'ACTIVITY' && r.scopeId);
  const settled = await Promise.allSettled(
    delegated.map(r => getActivity(r.scopeId as string)),
  );
  const activities = settled.flatMap((s, i) =>
    s.status === 'fulfilled'
      ? [{ activity: s.value, role: ROLE_LABEL[delegated[i].role] }]
      : [],
  );
  return { programs, activities };
}

/** Programas y actividades a cargo del líder o delegado (HU-M2-12). La gestión de equipos sigue en la web. */
export function MyProgramsScreen({ navigation }: Props) {
  const data = useResource(loadResponsibilities, []);

  if (data.loading) {
    return (
      <FormScreen>
        <ActivityIndicator accessibilityLabel="Cargando" />
      </FormScreen>
    );
  }
  if (data.error || !data.data) {
    return (
      <FormScreen>
        <StatusMessage
          kind={data.error?.kind ?? 'error'}
          message={
            data.error?.message ?? 'No pudimos cargar tus responsabilidades.'
          }
          onRetry={data.reload}
        />
      </FormScreen>
    );
  }

  const { programs, activities } = data.data;
  return (
    <FormScreen>
      <ScreenTitle
        title="A mi cargo"
        subtitle="Programas y actividades que coordinas. Desde el móvil solo consultas; la gestión se hace en la consola web."
      />
      <AppText variant="subtitle">Programas</AppText>
      {programs.length === 0 ? (
        <AppText muted>No tienes programas a cargo.</AppText>
      ) : null}
      {programs.map(({ program, role }) => (
        <Card
          key={program.id}
          accessibilityLabel={program.name}
          onPress={() =>
            navigation.navigate('ManagedActivities', {
              programId: program.id,
              programName: program.name,
            })
          }
        >
          <Badge
            label={PROGRAM_STATUS_LABEL[program.status] ?? program.status}
            tone={program.status === 'ACTIVE' ? 'success' : 'neutral'}
          />
          <AppText variant="subtitle">{program.name}</AppText>
          <AppText muted>Tu rol: {role}</AppText>
        </Card>
      ))}
      <AppText variant="subtitle">Actividades delegadas</AppText>
      {activities.length === 0 ? (
        <AppText muted>No tienes actividades delegadas.</AppText>
      ) : null}
      {activities.map(({ activity, role }) => (
        <Card
          key={activity.id}
          accessibilityLabel={activity.title}
          onPress={() =>
            navigation.navigate('ManagedActivityDetail', {
              activityId: activity.id,
            })
          }
        >
          <AppText variant="subtitle">{activity.title}</AppText>
          <AppText muted>Tu rol: {role}</AppText>
          <AppText variant="caption" muted>
            {formatRange(activity.startsAt, activity.endsAt)}
          </AppText>
        </Card>
      ))}
    </FormScreen>
  );
}
