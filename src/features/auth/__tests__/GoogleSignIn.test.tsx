import { fireEvent, screen, waitFor } from '@testing-library/react-native';
import { GoogleSignin } from '@react-native-google-signin/google-signin';
import { FUTURE, jsonResponse } from '../../../shared/testing/testUtils';
import { renderScreen, sentBody } from '../../../shared/testing/renderScreen';
import { SignInScreen } from '../screens/SignInScreen';

const signIn = GoogleSignin.signIn as jest.Mock;

describe('Acceso con Google (HU-M1-08)', () => {
  afterEach(() => signIn.mockReset());

  it('envía el ID token a la API y abre la sesión', async () => {
    signIn.mockResolvedValue({
      type: 'success',
      data: { idToken: 'token-google' },
    });
    const tokens = { accessToken: 'a', refreshToken: 'r', expiresAt: FUTURE };
    const fetchMock = jest.fn().mockResolvedValue(
      jsonResponse(200, {
        accountStatus: 'ACTIVE',
        isNewAccount: false,
        email: 'ana@ucb.edu.bo',
        requiresApprovalData: false,
        tokens,
      }),
    );
    const { manager } = await renderScreen(
      'SignIn',
      SignInScreen,
      undefined,
      fetchMock,
    );
    await fireEvent.press(screen.getByText('Continuar con Google'));
    await waitFor(() => expect(manager.getStatus()).toBe('authenticated'));
    expect(fetchMock.mock.calls[0][0]).toContain('/auth/google');
    expect(sentBody(fetchMock)).toEqual({ idToken: 'token-google' });
  });

  it('no llama a la API si la persona cancela el selector de cuentas', async () => {
    signIn.mockResolvedValue({ type: 'cancelled', data: null });
    const fetchMock = jest.fn();
    await renderScreen('SignIn', SignInScreen, undefined, fetchMock);
    await fireEvent.press(screen.getByText('Continuar con Google'));
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it('informa cuando Google no verifica la cuenta', async () => {
    signIn.mockResolvedValue({ type: 'success', data: { idToken: 'vencido' } });
    const fetchMock = jest
      .fn()
      .mockResolvedValue(
        jsonResponse(401, { type: 'about:blank', title: 'x', status: 401 }),
      );
    await renderScreen('SignIn', SignInScreen, undefined, fetchMock);
    await fireEvent.press(screen.getByText('Continuar con Google'));
    expect(
      await screen.findByText(/Google no pudo verificar tu cuenta/),
    ).toBeTruthy();
  });
});
