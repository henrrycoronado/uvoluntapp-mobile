import { fireEvent, screen } from '@testing-library/react-native';
import { SessionManager } from '../../../shared/session/sessionManager';
import {
  FUTURE,
  jsonResponse,
  memoryStorage,
} from '../../../shared/testing/testUtils';
import { renderScreen, sentBody } from '../../../shared/testing/renderScreen';
import { ChangeEmailScreen } from '../ChangeEmailScreen';
import { InstitutionalEmailScreen } from '../InstitutionalEmailScreen';

const signedIn = () =>
  new SessionManager(
    memoryStorage({ accessToken: 'a', refreshToken: 'r', expiresAt: FUTURE }),
  );

describe('Correo institucional (HU-M1-13)', () => {
  it('rechaza un correo que no es @ucb.edu.bo sin llamar a la API', async () => {
    const fetchMock = jest.fn();
    await renderScreen(
      'InstitutionalEmail',
      InstitutionalEmailScreen,
      undefined,
      fetchMock,
      signedIn(),
    );
    await fireEvent.changeText(
      screen.getByLabelText('Correo institucional'),
      'ana@gmail.com',
    );
    await fireEvent.press(screen.getByText('Enviar código'));
    expect(
      await screen.findByText('Debe ser un correo @ucb.edu.bo.'),
    ).toBeTruthy();
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it('pide el código y luego lo verifica', async () => {
    const fetchMock = jest
      .fn()
      .mockResolvedValue(jsonResponse(200, { message: 'ok' }));
    await renderScreen(
      'InstitutionalEmail',
      InstitutionalEmailScreen,
      undefined,
      fetchMock,
      signedIn(),
    );
    await fireEvent.changeText(
      screen.getByLabelText('Correo institucional'),
      'ana@ucb.edu.bo',
    );
    await fireEvent.press(screen.getByText('Enviar código'));
    expect(
      await screen.findByText(
        /Enviamos un código de seis dígitos a ana@ucb.edu.bo/,
      ),
    ).toBeTruthy();
    expect(sentBody(fetchMock, 0)).toEqual({
      institutionalEmail: 'ana@ucb.edu.bo',
    });
    await fireEvent.changeText(screen.getByLabelText('Código'), '123456');
    await fireEvent.press(screen.getByText('Verificar'));
    expect(fetchMock.mock.calls[1][0]).toContain(
      '/profile/verify-institutional-email',
    );
    expect(sentBody(fetchMock, 1)).toEqual({ code: '123456' });
  });
});

describe('Cambio del correo de acceso (HU-M1-13)', () => {
  // La contraseña incorrecta (403 INVALID_PASSWORD) se prueba en ChangeEmailScreen.test.tsx.
  it('valida el correo antes de llamar a la API', async () => {
    const fetchMock = jest.fn();
    await renderScreen(
      'ChangeEmail',
      ChangeEmailScreen,
      undefined,
      fetchMock,
      signedIn(),
    );
    await fireEvent.press(screen.getByText('Enviar código'));
    expect(await screen.findByText('Escribe tu correo.')).toBeTruthy();
    expect(fetchMock).not.toHaveBeenCalled();
  });
});
