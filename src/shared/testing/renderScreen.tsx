import React from 'react';
import { Text } from 'react-native';
import { render } from '@testing-library/react-native';
import { NavigationContainer } from '@react-navigation/native';
import {
  createNativeStackNavigator,
  type NativeStackScreenProps,
} from '@react-navigation/native-stack';
import type { RootStackParamList } from '../../app/navigation/types';
import { SessionManager } from '../session/sessionManager';
import { SessionProvider } from '../session/SessionProvider';
import { ThemeProvider } from '../../ui';
import { configure } from '../api/generated';
import { createTransport } from '../api/transport';
import { memoryStorage } from './testUtils';

const Stack = createNativeStackNavigator<RootStackParamList>();

/** Pantalla de relleno para comprobar a dónde navega la pantalla probada. */
function Destination({ route }: { route: { name: string; params?: object } }) {
  return (
    <Text>
      Pantalla {route.name}
      {route.params ? ` ${JSON.stringify(route.params)}` : ''}
    </Text>
  );
}

/**
 * Monta una pantalla dentro de un stack real con el transporte de la app
 * y un fetch simulado. Devuelve el mock para revisar las llamadas.
 */
export async function renderScreen<K extends keyof RootStackParamList>(
  name: K,
  component: React.ComponentType<NativeStackScreenProps<RootStackParamList, K>>,
  params: RootStackParamList[K],
  fetchMock: jest.Mock,
  manager = new SessionManager(memoryStorage(null)),
  destinations: (keyof RootStackParamList)[] = [],
) {
  globalThis.fetch = fetchMock as unknown as typeof fetch;
  configure({ baseUrl: 'http://api', fetch: createTransport(manager) });
  const result = await render(
    <ThemeProvider>
      <SessionProvider manager={manager}>
        <NavigationContainer>
          <Stack.Navigator>
            <Stack.Screen
              name={name}
              component={component}
              initialParams={params as object}
            />
            {destinations.map(destination => (
              <Stack.Screen
                key={destination}
                name={destination}
                component={Destination}
              />
            ))}
          </Stack.Navigator>
        </NavigationContainer>
      </SessionProvider>
    </ThemeProvider>,
  );
  return { ...result, manager };
}

/** Cuerpo JSON enviado en la llamada n del mock de fetch. */
export function sentBody(fetchMock: jest.Mock, index = 0): unknown {
  const init = fetchMock.mock.calls[index][1] as { body?: string };
  return init.body ? JSON.parse(init.body) : undefined;
}
