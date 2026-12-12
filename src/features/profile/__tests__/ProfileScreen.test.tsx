import type React from 'react';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import type { RootStackParamList } from '../../../app/navigation/types';
import { fireEvent, screen, waitFor } from '@testing-library/react-native';
import { SessionManager } from '../../../shared/session/sessionManager';
import {
  FUTURE,
  jsonResponse,
  memoryStorage,
} from '../../../shared/testing/testUtils';
import { renderScreen, sentBody } from '../../../shared/testing/renderScreen';
import { ProfileScreen } from '../ProfileScreen';

const signedIn = () =>
  new SessionManager(
    memoryStorage({ accessToken: 'a', refreshToken: 'r', expiresAt: FUTURE }),
  );

const profile = {
  id: 'u1',
  email: 'ana@gmail.com',
  firstName: 'Ana',
  lastName: 'Paz',
  phone: '70000000',
  accountStatus: 'ACTIVE',
  institutionalEmail: null,
  institutionalEmailVerifiedAt: null,
  roles: [
    { id: 'r1', role: 'PROGRAM_LEADER', scope: 'PROGRAM', scopeId: 'p1' },
    {
      id: 'r2',
      role: 'ADMIN',
      scope: 'GLOBAL',
      revokedAt: '2026-11-01T00:00:00Z',
    },
  ],
  createdAt: '2026-11-01T00:00:00Z',
};

// El perfil vive en una pestaña; aquí se monta como pantalla suelta del stack.
const Screen = ProfileScreen as unknown as React.ComponentType<
  NativeStackScreenProps<RootStackParamList, 'Main'>
>;

const isPatch = (call: unknown[]) =>
  (call[1] as { method?: string } | undefined)?.method === 'PATCH';

describe('ProfileScreen (HU-M1-05)', () => {
  it('carga los datos, muestra solo roles vigentes y guarda los campos autorizados', async () => {
    const fetchMock = jest.fn((_url: string, init?: { method?: string }) =>
      Promise.resolve(
        jsonResponse(
          200,
          init?.method === 'PATCH'
            ? { ...profile, firstName: 'Ana María' }
            : profile,
        ),
      ),
    );
    await renderScreen('Main', Screen, undefined, fetchMock, signedIn(), [
      'ChangeEmail',
      'InstitutionalEmail',
    ]);

    expect(await screen.findByText('ana@gmail.com')).toBeTruthy();
    expect(screen.getByLabelText('Nombres').props.value).toBe('Ana');
    expect(screen.getByText('Mis ámbitos y roles')).toBeTruthy();
    expect(screen.queryByText(/Toda la Pastoral/)).toBeNull();
    expect(screen.getByText(/sin verificar/)).toBeTruthy();

    await fireEvent.changeText(screen.getByLabelText('Nombres'), ' Ana María ');
    await fireEvent.press(screen.getByText('Guardar cambios'));

    expect(await screen.findByText('Guardamos tus datos.')).toBeTruthy();
    const index = fetchMock.mock.calls.findIndex(isPatch);
    expect(String(fetchMock.mock.calls[index][0])).toContain('/profile');
    expect(sentBody(fetchMock as unknown as jest.Mock, index)).toEqual({
      firstName: 'Ana María',
      lastName: 'Paz',
      phone: '70000000',
    });
  });

  it('valida antes de enviar y muestra el error del servidor', async () => {
    const fetchMock = jest.fn((_url: string, init?: { method?: string }) =>
      Promise.resolve(
        init?.method === 'PATCH'
          ? jsonResponse(422, {
              type: 'about:blank',
              title: 'El teléfono es demasiado largo.',
              status: 422,
            })
          : jsonResponse(200, profile),
      ),
    );
    await renderScreen('Main', Screen, undefined, fetchMock, signedIn());

    await screen.findByText('ana@gmail.com');
    await fireEvent.changeText(screen.getByLabelText('Teléfono'), 'abc');
    await fireEvent.press(screen.getByText('Guardar cambios'));
    expect(
      await screen.findByText('Escribe un teléfono válido, solo números.'),
    ).toBeTruthy();
    expect(fetchMock.mock.calls.some(isPatch)).toBe(false);

    await fireEvent.changeText(screen.getByLabelText('Teléfono'), '71111111');
    await fireEvent.press(screen.getByText('Guardar cambios'));
    expect(
      await screen.findByText('El teléfono es demasiado largo.'),
    ).toBeTruthy();
  });

  it('lleva a cambiar el correo de acceso y a verificar el institucional', async () => {
    const fetchMock = jest.fn(() =>
      Promise.resolve(jsonResponse(200, profile)),
    );
    await renderScreen('Main', Screen, undefined, fetchMock, signedIn(), [
      'ChangeEmail',
      'InstitutionalEmail',
    ]);

    await fireEvent.press(
      await screen.findByLabelText('Verificar correo institucional'),
    );
    expect(await screen.findByText('Pantalla InstitutionalEmail')).toBeTruthy();
  });

  it('cerrar sesión termina la sesión', async () => {
    const fetchMock = jest.fn((_url: string) =>
      Promise.resolve(jsonResponse(200, profile)),
    );
    const { manager } = await renderScreen(
      'Main',
      Screen,
      undefined,
      fetchMock,
      signedIn(),
    );

    await fireEvent.press(await screen.findByText('Cerrar sesión'));
    await waitFor(() => expect(manager.getStatus()).toBe('unauthenticated'));
    // El cierre invalida también la sesión en la API (PUCB-113).
    expect(
      fetchMock.mock.calls.some(call =>
        String(call[0]).includes('/auth/logout'),
      ),
    ).toBe(true);
  });
});
