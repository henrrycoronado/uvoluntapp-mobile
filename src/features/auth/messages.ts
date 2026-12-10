import { ApiError, toUserMessage } from '../../shared/api/errors';

/** Campos extra que el backend agrega a Problem Details (accountStatus, rejectionReason...). */
export function problemField(error: unknown, field: string): unknown {
  if (!(error instanceof ApiError) || !error.problem) return undefined;
  return (error.problem as unknown as Record<string, unknown>)[field];
}

/** Mensaje común para errores sin trato propio en cada pantalla. */
export function commonMessage(error: unknown): string {
  if (error instanceof ApiError) {
    if (error.status === 400) return 'Revisa los datos ingresados.';
    if (error.status === 429)
      return 'Demasiados intentos. Espera unos minutos y vuelve a intentarlo.';
    if (error.status >= 400 && error.status < 500 && error.problem?.title)
      return error.problem.title;
  }
  return toUserMessage(error);
}

/** Código OTP inválido, vencido o agotado. */
export function codeMessage(error: unknown): string {
  if (error instanceof ApiError && error.status === 422) {
    return 'El código es incorrecto, venció o ya se usó. Revisa tu correo o pide otro.';
  }
  if (error instanceof ApiError && error.status === 429) {
    return 'Hiciste demasiados intentos. Pide un código nuevo y vuelve a intentarlo.';
  }
  return commonMessage(error);
}
