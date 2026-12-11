import {
  GoogleSignin,
  isErrorWithCode,
  statusCodes,
} from '@react-native-google-signin/google-signin';
import { GOOGLE_WEB_CLIENT_ID } from '../../shared/config/env';

let configured = false;

/** Error comprensible del selector de cuentas de Google. */
export class GoogleSignInError extends Error {
  constructor(readonly userMessage: string) {
    super(userMessage);
    this.name = 'GoogleSignInError';
  }
}

/**
 * Abre el selector de cuentas de Google y devuelve el ID token para la API,
 * o null si la persona canceló. La API valida el token; aquí no se decide nada.
 */
export async function requestGoogleIdToken(): Promise<string | null> {
  if (!GOOGLE_WEB_CLIENT_ID) {
    throw new GoogleSignInError(
      'El acceso con Google no está configurado en esta versión de la app.',
    );
  }
  if (!configured) {
    GoogleSignin.configure({ webClientId: GOOGLE_WEB_CLIENT_ID });
    configured = true;
  }
  try {
    await GoogleSignin.hasPlayServices({ showPlayServicesUpdateDialog: true });
    const response = await GoogleSignin.signIn();
    if (response.type === 'cancelled') return null;
    // Se cierra la sesión local de Google para que la próxima vez se pueda elegir otra cuenta.
    await GoogleSignin.signOut();
    if (!response.data.idToken) {
      throw new GoogleSignInError(
        'Google no entregó la credencial. Intenta de nuevo.',
      );
    }
    return response.data.idToken;
  } catch (error) {
    if (error instanceof GoogleSignInError) throw error;
    if (isErrorWithCode(error)) {
      if (error.code === statusCodes.SIGN_IN_CANCELLED) return null;
      if (error.code === statusCodes.IN_PROGRESS) {
        throw new GoogleSignInError(
          'Ya hay un inicio de sesión con Google en curso.',
        );
      }
      if (error.code === statusCodes.PLAY_SERVICES_NOT_AVAILABLE) {
        throw new GoogleSignInError(
          'Este teléfono no tiene Google Play Services disponibles.',
        );
      }
    }
    throw new GoogleSignInError(
      'No se pudo iniciar sesión con Google. Intenta de nuevo o usa tu correo.',
    );
  }
}
