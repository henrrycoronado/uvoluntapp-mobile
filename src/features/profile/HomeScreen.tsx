import React from 'react';
import { ActivityIndicator } from 'react-native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import type { RootStackParamList } from '../../app/navigation/types';
import { getMyProfile } from '../../shared/api';
import { useResource } from '../../shared/hooks/useResource';
import { useSession } from '../../shared/session/SessionProvider';
import { AppText, Card, FormScreen, LinkButton, StatusMessage } from '../../ui';
import { hasLeadership } from './roles';

type Props = NativeStackScreenProps<RootStackParamList, 'Home'>;

function MenuItem({
  title,
  detail,
  onPress,
}: {
  title: string;
  detail: string;
  onPress: () => void;
}) {
  return (
    <Card onPress={onPress} accessibilityLabel={title}>
      <AppText variant="subtitle">{title}</AppText>
      <AppText muted>{detail}</AppText>
    </Card>
  );
}

/** Inicio del voluntario: accesos a catálogo, calendario, perfil y, si corresponde, a lo que tiene a cargo. */
export function HomeScreen({ navigation }: Props) {
  const { signOut } = useSession();
  const profile = useResource(() => getMyProfile(), []);

  return (
    <FormScreen>
      {profile.loading ? (
        <ActivityIndicator accessibilityLabel="Cargando" />
      ) : null}
      {profile.error ? (
        <StatusMessage
          kind={profile.error.kind}
          message={profile.error.message}
          onRetry={profile.reload}
        />
      ) : null}
      {profile.data ? (
        <AppText variant="title">Hola, {profile.data.firstName}</AppText>
      ) : null}
      <MenuItem
        title="Actividades"
        detail="Catálogo de actividades publicadas."
        onPress={() => navigation.navigate('Catalog')}
      />
      <MenuItem
        title="Calendario"
        detail="Actividades del mes, en hora de Bolivia."
        onPress={() => navigation.navigate('Calendar')}
      />
      <MenuItem
        title="Programas"
        detail="Programas de voluntariado activos."
        onPress={() => navigation.navigate('Programs')}
      />
      {profile.data && hasLeadership(profile.data) ? (
        <MenuItem
          title="A mi cargo"
          detail="Programas y actividades que gestionas y tu rol en cada uno."
          onPress={() => navigation.navigate('MyPrograms')}
        />
      ) : null}
      <MenuItem
        title="Mi perfil"
        detail="Tus datos, correo de acceso y correo institucional."
        onPress={() => navigation.navigate('Profile')}
      />
      <LinkButton
        label="Cerrar sesión"
        onPress={() => {
          signOut();
        }}
      />
    </FormScreen>
  );
}
