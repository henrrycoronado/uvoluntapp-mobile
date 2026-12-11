import { fireEvent, screen, waitFor } from '@testing-library/react-native';
import { FUTURE, jsonResponse } from '../../../shared/testing/testUtils';
import { renderScreen, sentBody } from '../../../shared/testing/renderScreen';
import { CompleteGoogleProfileScreen } from '../screens/CompleteGoogleProfileScreen';
import { CompleteRegistrationScreen } from '../screens/CompleteRegistrationScreen';
import { CreatePasswordScreen } from '../screens/CreatePasswordScreen';
import { ForgotPasswordScreen } from '../screens/ForgotPasswordScreen';
import { PendingReviewScreen } from '../screens/PendingReviewScreen';
import { VerifyOtpScreen } from '../screens/VerifyOtpScreen';

const tokens = { accessToken: 'a', refreshToken: 'r', expiresAt: FUTURE };
const problem = (status: number) =>
  jsonResponse(status, {
    type: 'about:blank',
    title: 'Error del servidor.',
    status,
  });

describe('VerifyOtpScreen (HU-M1-01)', () => {
  const params = {
    email: 'eva@gmail.com',
    firstName: 'Eva',
    lastName: 'Mora',
    phone: '70000000',
  };

  it('solo admite seis dígitos y con una cuenta institucional abre la sesión', async () => {
    const fetchMock = jest.fn().mockResolvedValue(
      jsonResponse(200, {
        accountStatus: 'ACTIVE',
        requiresApprovalData: false,
        tokens,
      }),
    );
    const { manager } = await renderScreen(
      'VerifyOtp',
      VerifyOtpScreen,
      { email: 'ana@ucb.edu.bo' },
      fetchMock,
    );

    await fireEvent.changeText(
      screen.getByLabelText('Código de verificación'),
      '12a-345678',
    );
    expect(screen.getByLabelText('Código de verificación').props.value).toBe(
      '123456',
    );
    await fireEvent.press(screen.getByText('Verificar código'));

    await waitFor(() => expect(manager.getStatus()).toBe('authenticated'));
    expect(fetchMock.mock.calls[0][0]).toContain('/auth/verify-otp');
    expect(sentBody(fetchMock)).toEqual({
      email: 'ana@ucb.edu.bo',
      code: '123456',
    });
  });

  it('una cuenta externa pasa a completar la solicitud con sus datos del registro', async () => {
    const fetchMock = jest.fn().mockResolvedValue(
      jsonResponse(200, {
        accountStatus: 'PENDING_APPROVAL',
        requiresApprovalData: true,
      }),
    );
    await renderScreen(
      'VerifyOtp',
      VerifyOtpScreen,
      params,
      fetchMock,
      undefined,
      ['CompleteRegistration'],
    );

    await fireEvent.changeText(
      screen.getByLabelText('Código de verificación'),
      '123456',
    );
    await fireEvent.press(screen.getByText('Verificar código'));

    expect(
      await screen.findByText(/Pantalla CompleteRegistration/),
    ).toBeTruthy();
    expect(screen.getByText(/"phone":"70000000"/)).toBeTruthy();
  });

  it('sin datos pendientes queda en revisión, y un código vencido lo explica', async () => {
    const fetchMock = jest
      .fn()
      .mockResolvedValueOnce(problem(422))
      .mockResolvedValueOnce(
        jsonResponse(200, {
          accountStatus: 'PENDING_APPROVAL',
          requiresApprovalData: false,
        }),
      );
    await renderScreen(
      'VerifyOtp',
      VerifyOtpScreen,
      params,
      fetchMock,
      undefined,
      ['PendingReview'],
    );

    await fireEvent.changeText(
      screen.getByLabelText('Código de verificación'),
      '000000',
    );
    await fireEvent.press(screen.getByText('Verificar código'));
    expect(
      await screen.findByText(/El código es incorrecto, venció o ya se usó/),
    ).toBeTruthy();

    await fireEvent.press(screen.getByText('Verificar código'));
    expect(await screen.findByText('Pantalla PendingReview')).toBeTruthy();
  });
});

describe('ForgotPasswordScreen (HU-M1-09)', () => {
  it('valida el correo sin llamar a la API', async () => {
    const fetchMock = jest.fn();
    await renderScreen(
      'ForgotPassword',
      ForgotPasswordScreen,
      undefined,
      fetchMock,
    );

    await fireEvent.changeText(
      screen.getByLabelText('Correo electrónico'),
      'ana@',
    );
    await fireEvent.press(screen.getByText('Enviar código'));

    expect(await screen.findByText(/Escribe un correo válido/)).toBeTruthy();
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it('pide el código y pasa a restablecer con el correo limpio', async () => {
    const fetchMock = jest
      .fn()
      .mockResolvedValue(jsonResponse(200, { message: 'ok' }));
    await renderScreen(
      'ForgotPassword',
      ForgotPasswordScreen,
      undefined,
      fetchMock,
      undefined,
      ['ResetPassword'],
    );

    await fireEvent.changeText(
      screen.getByLabelText('Correo electrónico'),
      ' ana@ucb.edu.bo ',
    );
    await fireEvent.press(screen.getByText('Enviar código'));

    expect(
      await screen.findByText(
        'Pantalla ResetPassword {"email":"ana@ucb.edu.bo"}',
      ),
    ).toBeTruthy();
    expect(sentBody(fetchMock)).toEqual({ email: 'ana@ucb.edu.bo' });
  });

  it('con demasiados intentos pide esperar', async () => {
    await renderScreen(
      'ForgotPassword',
      ForgotPasswordScreen,
      undefined,
      jest.fn().mockResolvedValue(problem(429)),
    );
    await fireEvent.changeText(
      screen.getByLabelText('Correo electrónico'),
      'ana@ucb.edu.bo',
    );
    await fireEvent.press(screen.getByText('Enviar código'));
    expect(await screen.findByText(/Demasiados intentos/)).toBeTruthy();
  });
});

describe('CompleteRegistrationScreen (HU-M1-01, HU-M1-12)', () => {
  const params = {
    email: 'eva@gmail.com',
    firstName: 'Eva',
    lastName: 'Mora',
    phone: '',
  };

  it('exige teléfono y relación, y envía la solicitud', async () => {
    const fetchMock = jest
      .fn()
      .mockResolvedValue(jsonResponse(200, { message: 'ok' }));
    await renderScreen(
      'CompleteRegistration',
      CompleteRegistrationScreen,
      params,
      fetchMock,
      undefined,
      ['PendingReview'],
    );

    expect(screen.getByLabelText('Nombres').props.value).toBe('Eva');
    await fireEvent.press(screen.getByText('Enviar solicitud'));
    expect(await screen.findByText('Escribe tu teléfono.')).toBeTruthy();
    expect(
      screen.getByText('Escribe tu relación con la Pastoral.'),
    ).toBeTruthy();
    expect(fetchMock).not.toHaveBeenCalled();

    await fireEvent.changeText(screen.getByLabelText('Teléfono'), '70000000');
    await fireEvent.changeText(
      screen.getByLabelText('Relación con la Pastoral'),
      ' Exalumna ',
    );
    await fireEvent.press(screen.getByText('Enviar solicitud'));

    expect(await screen.findByText('Pantalla PendingReview')).toBeTruthy();
    expect(sentBody(fetchMock)).toEqual({
      email: 'eva@gmail.com',
      firstName: 'Eva',
      lastName: 'Mora',
      phone: '70000000',
      relationWithPastoral: 'Exalumna',
    });
  });
});

describe('PendingReviewScreen (HU-M1-12)', () => {
  it('explica la revisión y vuelve al inicio de sesión', async () => {
    await renderScreen(
      'PendingReview',
      PendingReviewScreen,
      undefined,
      jest.fn(),
      undefined,
      ['SignIn'],
    );
    expect(
      screen.getByText(/Un administrador revisará tu solicitud/),
    ).toBeTruthy();
    await fireEvent.press(screen.getByText('Volver al inicio de sesión'));
    expect(await screen.findByText('Pantalla SignIn')).toBeTruthy();
  });
});

describe('CreatePasswordScreen (HU-M1-08)', () => {
  async function fill(confirm = 'Nueva-Clave-2026') {
    await fireEvent.changeText(screen.getByLabelText('Código'), '12 34 56');
    await fireEvent.changeText(
      screen.getByLabelText('Contraseña nueva'),
      'Nueva-Clave-2026',
    );
    await fireEvent.changeText(
      screen.getByLabelText('Repite la contraseña'),
      confirm,
    );
    await fireEvent.press(screen.getByText('Crear contraseña'));
  }

  it('crea la contraseña con el código y abre la sesión', async () => {
    const fetchMock = jest
      .fn()
      .mockResolvedValue(
        jsonResponse(200, { accountStatus: 'ACTIVE', tokens }),
      );
    const { manager } = await renderScreen(
      'CreatePassword',
      CreatePasswordScreen,
      { email: 'ana@ucb.edu.bo' },
      fetchMock,
    );

    await fill();
    await waitFor(() => expect(manager.getStatus()).toBe('authenticated'));
    expect(fetchMock.mock.calls[0][0]).toContain('/auth/set-password');
    expect(sentBody(fetchMock)).toEqual({
      email: 'ana@ucb.edu.bo',
      code: '123456',
      password: 'Nueva-Clave-2026',
    });
  });

  it('no envía si las contraseñas no coinciden; una cuenta externa queda en revisión', async () => {
    const fetchMock = jest
      .fn()
      .mockResolvedValue(
        jsonResponse(200, { accountStatus: 'PENDING_APPROVAL' }),
      );
    await renderScreen(
      'CreatePassword',
      CreatePasswordScreen,
      { email: 'eva@gmail.com' },
      fetchMock,
      undefined,
      ['PendingReview'],
    );

    await fill('Otra-Clave-2026');
    expect(await screen.findByText(/no coinciden/)).toBeTruthy();
    expect(fetchMock).not.toHaveBeenCalled();

    await fireEvent.changeText(
      screen.getByLabelText('Repite la contraseña'),
      'Nueva-Clave-2026',
    );
    await fireEvent.press(screen.getByText('Crear contraseña'));
    expect(await screen.findByText('Pantalla PendingReview')).toBeTruthy();
  });
});

describe('CompleteGoogleProfileScreen (HU-M1-08)', () => {
  const params = {
    idToken: 'token-google',
    email: 'ana@ucb.edu.bo',
    firstName: 'Ana',
    lastName: 'Paz',
  };

  it('exige el teléfono y reenvía el token de Google con los datos de contacto', async () => {
    const fetchMock = jest.fn().mockResolvedValue(
      jsonResponse(200, {
        accountStatus: 'ACTIVE',
        isNewAccount: true,
        email: 'ana@ucb.edu.bo',
        requiresApprovalData: false,
        tokens,
      }),
    );
    const { manager } = await renderScreen(
      'CompleteGoogleProfile',
      CompleteGoogleProfileScreen,
      params,
      fetchMock,
    );

    expect(screen.getByText('Cuenta de Google: ana@ucb.edu.bo')).toBeTruthy();
    await fireEvent.press(screen.getByText('Crear mi cuenta'));
    expect(await screen.findByText('Escribe tu teléfono.')).toBeTruthy();
    expect(fetchMock).not.toHaveBeenCalled();

    await fireEvent.changeText(screen.getByLabelText('Teléfono'), '70000000');
    await fireEvent.press(screen.getByText('Crear mi cuenta'));

    await waitFor(() => expect(manager.getStatus()).toBe('authenticated'));
    expect(fetchMock.mock.calls[0][0]).toContain('/auth/google');
    expect(sentBody(fetchMock)).toEqual({
      idToken: 'token-google',
      firstName: 'Ana',
      lastName: 'Paz',
      phone: '70000000',
    });
  });
});
