import { API_BASE_URL, REQUEST_TIMEOUT_MS } from '../config/env';
import { sessionManager } from './index';
import { ApiError, OfflineError } from './errors';
import type { ProblemDetails } from './generated';

/** Límites de la API para imágenes (ImageProcessor): 5 MB y JPEG, PNG o WebP. */
export const IMAGE_MAX_BYTES = 5 * 1024 * 1024;
export const IMAGE_TYPES = ['image/jpeg', 'image/png', 'image/webp'];

/** URL absoluta de lectura a partir del `imageUrl` relativo que entrega la API (redirige a R2). */
export function imageUri(
  imageUrl: string | null | undefined,
  thumbnail = true,
): string | undefined {
  if (!imageUrl) return undefined;
  return `${API_BASE_URL}${imageUrl.replace(/^\/api\/v1/, '')}${
    thumbnail ? '?thumbnail=true' : ''
  }`;
}

export interface PickedImage {
  uri: string;
  type: string;
  fileName: string;
  fileSize?: number;
}

/**
 * Sube o reemplaza una imagen con multipart/form-data. El cliente generado no cubre cuerpos
 * multipart, por eso esta llamada usa fetch con el token vigente de la sesión segura.
 */
export async function uploadImage(
  path: string,
  image: PickedImage,
): Promise<void> {
  const token = await sessionManager.getAccessToken();
  const body = new FormData();
  body.append('file', {
    uri: image.uri,
    type: image.type,
    name: image.fileName,
  } as unknown as Blob);
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), REQUEST_TIMEOUT_MS * 2);
  let response: Response;
  try {
    response = await fetch(`${API_BASE_URL}${path}`, {
      method: 'PUT',
      headers: token ? { Authorization: `Bearer ${token}` } : {},
      body,
      signal: controller.signal,
    });
  } catch {
    throw new OfflineError();
  } finally {
    clearTimeout(timer);
  }
  if (!response.ok) {
    let problem: ProblemDetails | undefined;
    try {
      problem = (await response.json()) as ProblemDetails;
    } catch {
      problem = undefined;
    }
    throw new ApiError(response.status, problem);
  }
}
