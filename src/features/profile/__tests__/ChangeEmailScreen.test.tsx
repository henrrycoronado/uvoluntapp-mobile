import { fireEvent, screen } from '@testing-library/react-native';
import { SessionManager } from '../../../shared/session/sessionManager';
import {
  FUTURE,
  jsonResponse,
  memoryStorage,
} from '../../../shared/testing/testUtils';
import { renderScreen } from '../../../shared/testing/renderScreen';
import { ChangeEmailScreen } from '../ChangeEmailScreen';

async function signedIn() {
  const storage = memoryStorage({
    accessToken: 'a1',
    refreshToken: 'r1',
    expiresAt: FUTURE,
  });
  const manager = new SessionManager(storage);
  await manager.restore();
  return { manager, storage };
}

async function requestChange() {
  await fireEvent.changeText(
    screen.getByLabelText('Correo nuevo'),
    'ana.nueva@gmail.com',
  );
  await fireEvent.changeText(
    screen.getByLabelText('Contraseña actual'),
    'incorrecta',
  );
  await fireEvent.press(screen.getByText('Enviar código'));
}

describe('ChangeEmailScreen (HU-M1-13)', () => {
  it('con contraseña incorrecta (403 INVALID_PASSWORD) avisa sin renovar ni cerrar la sesión', async () => {
    const { manager, storage } = await signedIn();
    const fetchMock = jest.fn().mockResolvedValue(
      jsonResponse(403, {
        type: 'about:blank',
        title: 'Forbidden',
        status: 403,
        code: 'INVALID_PASSWORD',
      }),
    );
    await renderScreen(
      'ChangeEmail',
      ChangeEmailScreen,
      undefined,
      fetchMock,
      manager,
    );
    await requestChange();

    expect(
      await screen.findByText('La contraseña no es correcta.'),
    ).toBeTruthy();
    expect(fetchMock).toHaveBeenCalledTimes(1);
    expect(fetchMock.mock.calls[0][0]).toContain('/profile/change-email');
    expect(storage.clear).not.toHaveBeenCalled();
    expect(storage.current()?.accessToken).toBe('a1');
    // Sigue en el paso de solicitud para corregir la contraseña.
    expect(screen.getByLabelText('Contraseña actual')).toBeTruthy();
  });

  it('un 403 sin el código INVALID_PASSWORD muestra el mensaje del servidor', async () => {
    const { manager } = await signedIn();
    const fetchMock = jest
      .fn()
      .mockResolvedValue(
        jsonResponse(403, {
          type: 'about:blank',
          title: 'No tienes permiso.',
          status: 403,
          code: 'HTTP_403',
        }),
      );
    await renderScreen(
      'ChangeEmail',
      ChangeEmailScreen,
      undefined,
      fetchMock,
      manager,
    );
    await requestChange();

    expect(await screen.findByText('No tienes permiso.')).toBeTruthy();
    expect(screen.queryByText('La contraseña no es correcta.')).toBeNull();
  });
});
