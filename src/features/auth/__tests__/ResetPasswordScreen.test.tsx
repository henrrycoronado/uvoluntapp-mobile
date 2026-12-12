import { fireEvent, screen } from '@testing-library/react-native';
import { jsonResponse } from '../../../shared/testing/testUtils';
import { renderScreen, sentBody } from '../../../shared/testing/renderScreen';
import { ResetPasswordScreen } from '../screens/ResetPasswordScreen';

async function fill(code: string) {
  await fireEvent.changeText(
    screen.getByLabelText('Código de recuperación'),
    code,
  );
  await fireEvent.press(screen.getByText('Verificar y continuar'));
  await fireEvent.changeText(
    screen.getByLabelText('Contraseña nueva'),
    'Nueva-Clave-2026',
  );
  await fireEvent.changeText(
    screen.getByLabelText('Repite la contraseña'),
    'Nueva-Clave-2026',
  );
  await fireEvent.press(screen.getByText('Actualizar contraseña'));
}

describe('ResetPasswordScreen (HU-M1-09)', () => {
  it('envía correo, código OTP y contraseña nueva', async () => {
    const fetchMock = jest
      .fn()
      .mockResolvedValue(jsonResponse(200, { message: 'ok' }));
    await renderScreen(
      'ResetPassword',
      ResetPasswordScreen,
      { email: 'ana@ucb.edu.bo' },
      fetchMock,
    );
    await fill('123456');
    expect(await screen.findByText('Contraseña actualizada')).toBeTruthy();
    expect(fetchMock.mock.calls[0][0]).toContain('/auth/reset-password');
    expect(sentBody(fetchMock)).toEqual({
      email: 'ana@ucb.edu.bo',
      code: '123456',
      newPassword: 'Nueva-Clave-2026',
    });
  });

  it('informa el código inválido o vencido y el bloqueo por intentos', async () => {
    const fetchMock = jest
      .fn()
      .mockResolvedValueOnce(
        jsonResponse(422, { type: 'about:blank', title: 'x', status: 422 }),
      )
      .mockResolvedValueOnce(
        jsonResponse(429, { type: 'about:blank', title: 'x', status: 429 }),
      );
    await renderScreen(
      'ResetPassword',
      ResetPasswordScreen,
      { email: 'ana@ucb.edu.bo' },
      fetchMock,
    );
    await fill('000000');
    expect(
      await screen.findByText(/El código es incorrecto, venció o ya se usó/),
    ).toBeTruthy();
    // Con el código rechazado vuelve al paso del código.
    await fireEvent.press(screen.getByText('Verificar y continuar'));
    await fireEvent.press(screen.getByText('Actualizar contraseña'));
    expect(await screen.findByText(/Hiciste demasiados intentos/)).toBeTruthy();
  });

  it('no llama a la API si el código no tiene seis dígitos', async () => {
    const fetchMock = jest.fn();
    await renderScreen(
      'ResetPassword',
      ResetPasswordScreen,
      { email: 'ana@ucb.edu.bo' },
      fetchMock,
    );
    await fireEvent.changeText(
      screen.getByLabelText('Código de recuperación'),
      '12',
    );
    await fireEvent.press(screen.getByText('Verificar y continuar'));
    expect(await screen.findByText('El código tiene 6 dígitos.')).toBeTruthy();
    expect(fetchMock).not.toHaveBeenCalled();
  });
});
