import React from 'react';
import { ActivityIndicator, StyleSheet, View } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import type { RootStackParamList } from '../../app/navigation/types';
import { getMyProfile } from '../../shared/api';
import { useResource } from '../../shared/hooks/useResource';
import {
  AppButton,
  AppText,
  Card,
  FormScreen,
  StatusMessage,
  useTheme,
} from '../../ui';
import { hasLeadership } from './roles';

type Nav = NativeStackNavigationProp<RootStackParamList>;

function Shortcut({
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

/** Inicio del voluntario (Figma MOB · HOME 01 y 01B con accesos de consulta para responsables). */
export function HomeScreen() {
  const navigation = useNavigation<Nav>();
  const { colors, radius, spacing } = useTheme();
  const profile = useResource(() => getMyProfile(), []);

  return (
    <FormScreen>
      <AppText muted>Espacio personal</AppText>
      <View>
        <AppText variant="title">Inicio</AppText>
        <AppText muted>Un vistazo a tu participación.</AppText>
      </View>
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
      <View
        style={[
          styles.hero,
          {
            backgroundColor: colors.primarySoft,
            borderColor: colors.primary,
            borderRadius: radius.lg,
            padding: spacing.md,
          },
        ]}
      >
        <AppText variant="overline" style={{ color: colors.success }}>
          Tu espacio de voluntariado
        </AppText>
        <AppText variant="subtitle" style={styles.greeting}>
          {profile.data
            ? `¡Qué bueno verte, ${profile.data.firstName}!`
            : '¡Qué bueno verte!'}
        </AppText>
        <AppText muted>
          Sigue participando en nuestra comunidad. Explora actividades y mantén
          tus avances organizados.
        </AppText>
        <AppButton
          label="Explorar actividades"
          onPress={() => navigation.navigate('Catalog')}
        />
      </View>
      <Shortcut
        title="Calendario"
        detail="Actividades del mes, en hora de Bolivia."
        onPress={() => navigation.navigate('Calendar')}
      />
      <Shortcut
        title="Programas"
        detail="Programas de voluntariado activos."
        onPress={() => navigation.navigate('Programs')}
      />
      {profile.data && hasLeadership(profile.data) ? (
        <Shortcut
          title="A mi cargo"
          detail="Programas y actividades que gestionas y tu rol en cada uno. La gestión se hace en la consola web."
          onPress={() => navigation.navigate('MyPrograms')}
        />
      ) : null}
    </FormScreen>
  );
}

const styles = StyleSheet.create({
  hero: { gap: 10, borderWidth: 1 },
  greeting: { fontSize: 22 },
});
