import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { ExploreScreen } from '../../features/activities/ExploreScreen';
import { HomeScreen } from '../../features/profile/HomeScreen';
import { ProfileScreen } from '../../features/profile/ProfileScreen';
import { Icon, fonts, useTheme, type IconName } from '../../ui';
import type { MainTabParamList } from './types';

const Tab = createBottomTabNavigator<MainTabParamList>();
const TAB_BAR_HEIGHT = 66;

/** Ícono, etiqueta y punto amarillo de la pestaña activa, como la barra inferior del Figma. */
function tabIcon(name: IconName) {
  return function TabIcon({ focused }: { focused: boolean }) {
    const { colors } = useTheme();
    return (
      <Icon name={name} color={focused ? colors.text : colors.iconMuted} />
    );
  };
}

function TabLabel({
  focused,
  children,
}: {
  focused: boolean;
  children: string;
}) {
  const { colors } = useTheme();
  return (
    <View style={styles.labelBox}>
      <Text
        style={[
          styles.label,
          {
            color: focused ? colors.text : colors.iconMuted,
            fontFamily: focused ? fonts.semibold : fonts.medium,
          },
        ]}
      >
        {children}
      </Text>
      <View
        style={[
          styles.dot,
          focused ? { backgroundColor: colors.primary } : null,
        ]}
      />
    </View>
  );
}

const renderLabel = ({
  focused,
  children,
}: {
  focused: boolean;
  children: string;
}) => <TabLabel focused={focused}>{children}</TabLabel>;

const inicioIcon = tabIcon('inicio');
const explorarIcon = tabIcon('explorar');
const cuentaIcon = tabIcon('cuenta');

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
        tabBarStyle: {
          backgroundColor: colors.surface,
          borderTopColor: colors.borderSoft,
          height: TAB_BAR_HEIGHT + insets.bottom,
          paddingTop: 6,
          paddingBottom: insets.bottom + 6,
        },
        tabBarLabel: renderLabel,
        sceneStyle: {
          backgroundColor: colors.background,
          paddingTop: insets.top,
        },
      }}
    >
      <Tab.Screen
        name="Inicio"
        component={HomeScreen}
        options={{ tabBarIcon: inicioIcon }}
      />
      <Tab.Screen
        name="Explorar"
        component={ExploreScreen}
        options={{ tabBarIcon: explorarIcon }}
      />
      <Tab.Screen
        name="Cuenta"
        component={ProfileScreen}
        options={{ tabBarIcon: cuentaIcon }}
      />
    </Tab.Navigator>
  );
}

const styles = StyleSheet.create({
  labelBox: { alignItems: 'center', gap: 3 },
  label: { fontSize: 10 },
  dot: { width: 4, height: 4, borderRadius: 2 },
});
