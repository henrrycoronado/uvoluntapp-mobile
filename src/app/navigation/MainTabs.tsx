import React from 'react';
import { StyleSheet, View } from 'react-native';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { ExploreScreen } from '../../features/activities/ExploreScreen';
import { HomeScreen } from '../../features/profile/HomeScreen';
import { ProfileScreen } from '../../features/profile/ProfileScreen';
import { useTheme } from '../../ui';
import type { MainTabParamList } from './types';

const Tab = createBottomTabNavigator<MainTabParamList>();
const TAB_BAR_HEIGHT = 60;

/** Indicador de la pestaña activa: punto amarillo bajo la etiqueta, como en Figma. */
function Dot({ focused }: { focused: boolean }) {
  const { colors } = useTheme();
  return (
    <View
      style={[
        styles.dot,
        focused ? { backgroundColor: colors.primary } : styles.hidden,
      ]}
    />
  );
}

const renderDot = ({ focused }: { focused: boolean }) => (
  <Dot focused={focused} />
);

/** Barra inferior de la app: Inicio, Explorar y Cuenta. Inscripciones y Avisos llegan con M4 y M6. */
export function MainTabs() {
  const { colors } = useTheme();
  // Con edge-to-edge la app dibuja bajo la barra de estado y la de navegación de Android:
  // las pestañas no tienen encabezado, así que reservan arriba el alto de la barra de estado,
  // y la barra inferior suma el alto de la navegación del sistema.
  const insets = useSafeAreaInsets();
  return (
    <Tab.Navigator
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: colors.text,
        tabBarInactiveTintColor: colors.textMuted,
        tabBarStyle: {
          backgroundColor: colors.surface,
          borderTopColor: colors.border,
          height: TAB_BAR_HEIGHT + insets.bottom,
          paddingTop: 6,
          paddingBottom: insets.bottom + 6,
        },
        tabBarLabelStyle: styles.label,
        tabBarIcon: renderDot,
        sceneStyle: {
          backgroundColor: colors.background,
          paddingTop: insets.top,
        },
      }}
    >
      <Tab.Screen name="Inicio" component={HomeScreen} />
      <Tab.Screen name="Explorar" component={ExploreScreen} />
      <Tab.Screen name="Cuenta" component={ProfileScreen} />
    </Tab.Navigator>
  );
}

const styles = StyleSheet.create({
  dot: { width: 6, height: 6, borderRadius: 3, marginTop: 4 },
  label: { fontSize: 12, fontWeight: '600' },
  hidden: { backgroundColor: 'transparent' },
});
