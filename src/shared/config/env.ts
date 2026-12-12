import {
  API_BASE_URL as ENV_API_BASE_URL,
  GOOGLE_WEB_CLIENT_ID as ENV_GOOGLE_WEB_CLIENT_ID,
} from '@env';

/**
 * Configuración del entorno, leída de .env al compilar el bundle (ver .env.example).
 * En desarrollo, sin valor, la app usa la API local por USB: `adb reverse tcp:5207 tcp:5207`.
 * Producción debe usar HTTPS (el manifest solo permite cleartext en debug).
 */
const LOCAL_API_BASE_URL = 'http://localhost:5207/api/v1';

export const API_BASE_URL: string =
  ENV_API_BASE_URL || (__DEV__ ? LOCAL_API_BASE_URL : '');

export const REQUEST_TIMEOUT_MS = 15000;
/** Renovar el access token si le quedan menos de estos ms de vida. */
export const REFRESH_SKEW_MS = 30000;

/** Client ID OAuth Web (identificador público). El cliente Android lo reconoce Google por paquete y SHA-1. */
export const GOOGLE_WEB_CLIENT_ID: string = ENV_GOOGLE_WEB_CLIENT_ID ?? '';
