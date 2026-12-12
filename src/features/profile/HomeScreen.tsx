import React from 'react';
import { ActivityIndicator, Pressable, StyleSheet, View } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import type { RootStackParamList } from '../../app/navigation/types';
import { getMyProfile } from '../../shared/api';
import { useResource } from '../../shared/hooks/useResource';
import {
  AppButton,
  AppText,
  FormScreen,
  Icon,
  ScreenTitle,
  StatusMessage,
  TabHeader,
  fonts,
  useTheme,
} from '../../ui';
import { hasLeadership } from './roles';

type Nav = NativeStackNavigationProp<RootStackParamList>;

/** Inicio del voluntario (Figma MOB · HOME 01 y 01B, con el acceso de consulta para responsables). */
export function HomeScreen() {
  const navigation = useNavigation<Nav>();
  const { colors } = useTheme();
  const profile = useResource(() => getMyProfile(), []);
  const data = profile.data;
  const initials = data
    ? `${data.firstName.charAt(0)}${data.lastName.charAt(0)}`.toUpperCase()
    : undefined;

  return (
    <FormScreen>
      <TabHeader label="Espacio personal" initials={initials} />
      <ScreenTitle title="Inicio" subtitle="Un vistazo a tu participación." />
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
          styles.welcome,
          {
            backgroundColor: colors.welcome,
            borderColor: colors.welcomeBorder,
          },
        ]}
      >
        <AppText variant="overline" style={{ color: colors.success }}>
          Tu espacio de voluntariado
        </AppText>
        <AppText style={styles.greeting}>
          {data ? `¡Qué bueno verte, ${data.firstName}!` : '¡Qué bueno verte!'}
        </AppText>
        <AppText muted style={styles.lead}>
          Sigue participando en nuestra comunidad. Explora actividades y mantén
          tus avances organizados.
        </AppText>
        <AppButton
          compact
          label="Explorar actividades"
          onPress={() => navigation.navigate('Catalog')}
        />
      </View>
      {data && hasLeadership(data) ? (
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Programas a tu cargo"
          onPress={() => navigation.navigate('MyPrograms')}
          style={[
            styles.console,
            {
              backgroundColor: colors.console,
              borderColor: colors.consoleBorder,
            },
          ]}
        >
          <Icon name="consola" color={colors.consoleText} />
          <View style={styles.consoleText}>
            <AppText
              style={[styles.consoleTitle, { color: colors.consoleText }]}
            >
              Programas a tu cargo
            </AppText>
            <AppText variant="caption" muted>
              Consulta tu equipo; la gestión se hace en la consola web.
            </AppText>
          </View>
          <Icon name="chevron" size={18} color={colors.iconMuted} />
        </Pressable>
      ) : null}
    </FormScreen>
  );
}

const styles = StyleSheet.create({
  welcome: { gap: 12, borderWidth: 1, borderRadius: 16, padding: 20 },
  greeting: { fontFamily: fonts.display, fontSize: 22 },
  lead: { fontSize: 13, lineHeight: 19 },
  console: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    borderWidth: 1,
    borderRadius: 14,
    paddingVertical: 14,
    paddingHorizontal: 16,
  },
  consoleText: { flex: 1, gap: 2 },
  consoleTitle: { fontFamily: fonts.semibold, fontSize: 15 },
});
