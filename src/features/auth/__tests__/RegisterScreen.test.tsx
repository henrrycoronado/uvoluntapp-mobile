import { fireEvent, screen, waitFor } from '@testing-library/react-native';
import { jsonResponse } from '../../../shared/testing/testUtils';
import { renderScreen, sentBody } from '../../../shared/testing/renderScreen';
import { RegisterScreen } from '../screens/RegisterScreen';

describe('RegisterScreen (HU-M1-01)', () => {
  it('registra con los datos limpios y pide el código OTP', async () => {
    const fetchMock = jest
      .fn()
      .mockResolvedValue(
        jsonResponse(201, { message: 'ok', requiresOtp: true }),
      );
    await renderScreen('Register', RegisterScreen, undefined, fetchMock);
    await fireEvent.changeText(screen.getByLabelText('Nombres'), ' Ana ');
    await fireEvent.changeText(screen.getByLabelText('Apellidos'), 'Paz');
    await fireEvent.changeText(
      screen.getByLabelText('Correo electrónico'),
      'ana@ucb.edu.bo',
    );
    await fireEvent.changeText(screen.getByLabelText('Teléfono'), '70000000');
    await fireEvent.changeText(
      screen.getByLabelText('Contraseña'),
      'Clave-2026',
    );
    await fireEvent.changeText(
      screen.getByLabelText('Repite la contraseña'),
      'Clave-2026',
    );
    await fireEvent.press(screen.getByText('Crear cuenta'));
    await waitFor(() => expect(fetchMock).toHaveBeenCalled());
    expect(sentBody(fetchMock)).toEqual({
      email: 'ana@ucb.edu.bo',
      password: 'Clave-2026',
      firstName: 'Ana',
      lastName: 'Paz',
      phone: '70000000',
    });
  });

  it('avisa cuando las contraseñas no coinciden', async () => {
    const fetchMock = jest.fn();
    await renderScreen('Register', RegisterScreen, undefined, fetchMock);
    await fireEvent.changeText(
      screen.getByLabelText('Contraseña'),
      'Clave-2026',
    );
    await fireEvent.changeText(
      screen.getByLabelText('Repite la contraseña'),
      'Otra-2026',
    );
    await fireEvent.press(screen.getByText('Crear cuenta'));
    expect(
      await screen.findByText('Las contraseñas no coinciden.'),
    ).toBeTruthy();
    expect(fetchMock).not.toHaveBeenCalled();
  });
});
