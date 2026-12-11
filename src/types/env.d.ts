declare module '@env' {
  /** URL base de la API, por ejemplo http://localhost:5207/api/v1 (con adb reverse) o http://192.168.x.x:5207/api/v1. */
  export const API_BASE_URL: string | undefined;
  /** Client ID OAuth de tipo Web; Google emite el ID token con esa audiencia. */
  export const GOOGLE_WEB_CLIENT_ID: string | undefined;
}
