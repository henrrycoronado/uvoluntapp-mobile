import { fireEvent, screen, waitFor } from '@testing-library/react-native';
import { jsonResponse, FUTURE } from '../../../shared/testing/testUtils';
import { renderScreen, sentBody } from '../../../shared/testing/renderScreen';
import { SignInScreen } from '../screens/SignInScreen';

describe('SignInScreen', () => {
  it('valida el formulario antes de llamar a la API', async () => {
    const fetchMock = jest.fn();
    await renderScreen('SignIn', SignInScreen, undefined, fetchMock);
    await fireEvent.press(screen.getByText('Iniciar sesión'));
    expect(await screen.findByText('Escribe tu correo.')).toBeTruthy();
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it('muestra un mensaje claro con credenciales incorrectas', async () => {
    const fetchMock = jest
      .fn()
      .mockResolvedValue(
        jsonResponse(401, { type: 'about:blank', title: 'x', status: 401 }),
      );
    await renderScreen('SignIn', SignInScreen, undefined, fetchMock);
    await fireEvent.changeText(
      screen.getByLabelText('Correo electrónico'),
      'ana@ucb.edu.bo',
    );
    await fireEvent.changeText(
      screen.getByLabelText('Contraseña'),
      'incorrecta',
    );
    await fireEvent.press(screen.getByText('Iniciar sesión'));
    expect(
      await screen.findByText('Correo o contraseña incorrectos.'),
    ).toBeTruthy();
  });

  it('inicia la sesión segura con los tokens recibidos', async () => {
    const tokens = { accessToken: 'a', refreshToken: 'r', expiresAt: FUTURE };
    const fetchMock = jest.fn().mockResolvedValue(jsonResponse(200, tokens));
    const { manager } = await renderScreen(
      'SignIn',
      SignInScreen,
      undefined,
      fetchMock,
    );
    await fireEvent.changeText(
      screen.getByLabelText('Correo electrónico'),
      ' ana@ucb.edu.bo ',
    );
    await fireEvent.changeText(
      screen.getByLabelText('Contraseña'),
      'correcta-123',
    );
    await fireEvent.press(screen.getByText('Iniciar sesión'));
    await waitFor(() => expect(manager.getStatus()).toBe('authenticated'));
    expect(sentBody(fetchMock)).toEqual({
      email: 'ana@ucb.edu.bo',
      password: 'correcta-123',
    });
  });
});
