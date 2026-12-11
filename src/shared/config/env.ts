/**
 * Configuración de entorno. En desarrollo la app (teléfono por USB o emulador)
 * llega a la API local con `adb reverse tcp:5207 tcp:5207`.
 * Producción debe usar HTTPS (el manifest solo permite cleartext en debug).
 */
const DEV_API_BASE_URL = 'http://localhost:5207/api/v1';
const PROD_API_BASE_URL = 'https://api.uvoluntapp.example/api/v1';

export const API_BASE_URL = __DEV__ ? DEV_API_BASE_URL : PROD_API_BASE_URL;
export const REQUEST_TIMEOUT_MS = 15000;
/** Renovar el access token si le quedan menos de estos ms de vida. */
export const REFRESH_SKEW_MS = 30000;

/**
 * Client ID OAuth de tipo Web (identificador público, no es un secreto).
 * Google emite el ID token con esta audiencia y la API lo valida con GOOGLE_CLIENT_IDS.
 * El cliente Android se reconoce por el paquete com.uvoluntapp y el SHA-1 de la firma.
 */
export const GOOGLE_WEB_CLIENT_ID =
  '12727984578-gn9qcqfiekop4bt1babguu1evlsv4bhj.apps.googleusercontent.com';
