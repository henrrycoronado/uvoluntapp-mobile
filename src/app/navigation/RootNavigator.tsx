import React from 'react';
import { ActivityIndicator, StyleSheet, View } from 'react-native';
import {
  DarkTheme,
  DefaultTheme,
  NavigationContainer,
} from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { ActivityDetailScreen } from '../../features/activities/ActivityDetailScreen';
import { CalendarScreen } from '../../features/activities/CalendarScreen';
import { CatalogScreen } from '../../features/activities/CatalogScreen';
import { CompleteGoogleProfileScreen } from '../../features/auth/screens/CompleteGoogleProfileScreen';
import { CompleteRegistrationScreen } from '../../features/auth/screens/CompleteRegistrationScreen';
import { CreatePasswordScreen } from '../../features/auth/screens/CreatePasswordScreen';
import { ForgotPasswordScreen } from '../../features/auth/screens/ForgotPasswordScreen';
import { PendingReviewScreen } from '../../features/auth/screens/PendingReviewScreen';
import { RegisterScreen } from '../../features/auth/screens/RegisterScreen';
import { ResetPasswordScreen } from '../../features/auth/screens/ResetPasswordScreen';
import { SignInScreen } from '../../features/auth/screens/SignInScreen';
import { VerifyOtpScreen } from '../../features/auth/screens/VerifyOtpScreen';
import { ChangeEmailScreen } from '../../features/profile/ChangeEmailScreen';
import { InstitutionalEmailScreen } from '../../features/profile/InstitutionalEmailScreen';
import { ManagedActivitiesScreen } from '../../features/programs/ManagedActivitiesScreen';
import { ManagedActivityDetailScreen } from '../../features/programs/ManagedActivityDetailScreen';
import { MyProgramsScreen } from '../../features/programs/MyProgramsScreen';
import { ProgramsScreen } from '../../features/programs/ProgramsScreen';
import { useSession } from '../../shared/session/SessionProvider';
import { fonts, useTheme } from '../../ui';

const backArrow = require('../../ui/assets/icons/atras.png');
import { MainTabs } from './MainTabs';
import type { RootStackParamList } from './types';

const Stack = createNativeStackNavigator<RootStackParamList>();

/** Sesión restaurada => pantallas del voluntario; sin sesión (o refresh fallido) => acceso. */
export function RootNavigator() {
  const { status } = useSession();
  const { colors, mode } = useTheme();

  if (status === 'loading') {
    return (
      <View style={styles.center}>
        <ActivityIndicator accessibilityLabel="Cargando" />
      </View>
    );
  }

  return (
    <NavigationContainer theme={mode === 'dark' ? DarkTheme : DefaultTheme}>
      <Stack.Navigator
        screenOptions={{
          headerShadowVisible: false,
          headerStyle: { backgroundColor: colors.background },
          headerTintColor: colors.text,
          // Encabezado del Figma: flecha ← y título en Inter SemiBold 16, sobre el fondo de la pantalla.
          headerTitleStyle: { fontFamily: fonts.semibold, fontSize: 16 },
          headerBackImageSource: backArrow,
          headerBackButtonDisplayMode: 'minimal',
          contentStyle: { backgroundColor: colors.background },
        }}
      >
        {status === 'authenticated' ? (
          <>
            <Stack.Screen
              name="Main"
              component={MainTabs}
              options={{ headerShown: false }}
            />
            <Stack.Screen
              name="Catalog"
              component={CatalogScreen}
              options={{ title: 'Actividades' }}
            />
            <Stack.Screen
              name="Calendar"
              component={CalendarScreen}
              options={{ title: 'Calendario' }}
            />
            <Stack.Screen
              name="Programs"
              component={ProgramsScreen}
              options={{ title: 'Programas' }}
            />
            <Stack.Screen
              name="ActivityDetail"
              component={ActivityDetailScreen}
              options={{ title: 'Actividad' }}
            />
            <Stack.Screen
              name="ChangeEmail"
              component={ChangeEmailScreen}
              options={{ title: 'Correo de acceso' }}
            />
            <Stack.Screen
              name="InstitutionalEmail"
              component={InstitutionalEmailScreen}
              options={{ title: 'Correo institucional' }}
            />
            <Stack.Screen
              name="MyPrograms"
              component={MyProgramsScreen}
              options={{ title: 'A mi cargo' }}
            />
            <Stack.Screen
              name="ManagedActivities"
              component={ManagedActivitiesScreen}
              options={{ title: 'Actividades del programa' }}
            />
            <Stack.Screen
              name="ManagedActivityDetail"
              component={ManagedActivityDetailScreen}
              options={{ title: 'Ficha de actividad' }}
            />
          </>
        ) : (
          // Las pantallas de acceso no tienen barra superior: llevan el logo arriba, como en el Figma.
          <Stack.Group screenOptions={{ headerShown: false }}>
            <Stack.Screen
              name="SignIn"
              component={SignInScreen}
              options={{ title: 'Iniciar sesión' }}
            />
            <Stack.Screen
              name="Register"
              component={RegisterScreen}
              options={{ title: 'Crear cuenta' }}
            />
            <Stack.Screen
              name="VerifyOtp"
              component={VerifyOtpScreen}
              options={{ title: 'Verificar correo' }}
            />
            <Stack.Screen
              name="CompleteRegistration"
              component={CompleteRegistrationScreen}
              options={{ title: 'Completar solicitud' }}
            />
            <Stack.Screen
              name="PendingReview"
              component={PendingReviewScreen}
              options={{ title: 'En revisión' }}
            />
            <Stack.Screen
              name="ForgotPassword"
              component={ForgotPasswordScreen}
              options={{ title: 'Recuperar acceso' }}
            />
            <Stack.Screen
              name="ResetPassword"
              component={ResetPasswordScreen}
              options={{ title: 'Nueva contraseña' }}
            />
            <Stack.Screen
              name="CreatePassword"
              component={CreatePasswordScreen}
              options={{ title: 'Crear contraseña' }}
            />
            <Stack.Screen
              name="CompleteGoogleProfile"
              component={CompleteGoogleProfileScreen}
              options={{ title: 'Completar datos' }}
            />
          </Stack.Group>
        )}
      </Stack.Navigator>
    </NavigationContainer>
  );
}

const styles = StyleSheet.create({
  center: { flex: 1, justifyContent: 'center' },
});
