import { useState } from 'react';
import { useNavigation } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import type { RootStackParamList } from '../../app/navigation/types';
import { ApiError, googleAuth, type GoogleAuthRequest } from '../../shared/api';
import { useSession } from '../../shared/session/SessionProvider';
import type { Message } from './FormMessage';
import { GoogleSignInError, requestGoogleIdToken } from './google';
import { commonMessage } from './messages';

type Nav = NativeStackNavigationProp<RootStackParamList>;

/** Acceso con Google (HU-M1-08): la API valida el token y decide si hay sesión, datos pendientes o revisión. */
export function useGoogleAuth(setMessage: (message: Message) => void) {
  const navigation = useNavigation<Nav>();
  const { signIn } = useSession();
  const [busy, setBusy] = useState(false);

  async function submit(request: GoogleAuthRequest) {
    const result = await googleAuth(request);
    if (result.tokens) {
      await signIn(result.tokens);
    } else if (result.requiresProfileData) {
      navigation.navigate('CompleteGoogleProfile', {
        idToken: request.idToken,
        email: result.email,
        firstName: result.firstName ?? '',
        lastName: result.lastName ?? '',
      });
    } else if (result.requiresApprovalData) {
      navigation.navigate('CompleteRegistration', {
        email: result.email,
        firstName: result.firstName ?? '',
        lastName: result.lastName ?? '',
        phone: '',
      });
    } else if (result.accountStatus === 'PENDING_APPROVAL') {
      setMessage({
        kind: 'ok',
        text: 'Tu cuenta está en revisión. Te avisaremos por correo cuando un administrador la apruebe.',
      });
    } else {
      setMessage({
        kind: 'error',
        text: 'Tu cuenta no está activa. Si crees que es un error, contacta a la Pastoral.',
      });
    }
  }

  function describe(error: unknown): string {
    if (error instanceof GoogleSignInError) return error.userMessage;
    if (
      error instanceof ApiError &&
      (error.status === 400 || error.status === 401)
    ) {
      return 'Google no pudo verificar tu cuenta. Intenta de nuevo o usa tu correo.';
    }
    if (error instanceof ApiError && error.status === 422) {
      return 'Tu cuenta no está activa. Si crees que es un error, contacta a la Pastoral.';
    }
    if (error instanceof ApiError && error.status === 409) {
      return 'No pudimos vincular tu cuenta de Google. Inicia sesión con tu correo y contraseña.';
    }
    return commonMessage(error);
  }

  async function run(action: () => Promise<void>) {
    setMessage(null);
    setBusy(true);
    try {
      await action();
    } catch (error) {
      setMessage({ kind: 'error', text: describe(error) });
    } finally {
      setBusy(false);
    }
  }

  return {
    busy,
    /** Abre el selector de Google y envía el token a la API. */
    start: () =>
      run(async () => {
        const idToken = await requestGoogleIdToken();
        if (idToken) await submit({ idToken });
      }),
    /** Repite la solicitud con los datos que pidió la API. */
    complete: (request: GoogleAuthRequest) => run(() => submit(request)),
  };
}
