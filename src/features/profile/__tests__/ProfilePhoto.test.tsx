import React from 'react';
import {
  fireEvent,
  render,
  screen,
  waitFor,
} from '@testing-library/react-native';
import { launchImageLibrary } from 'react-native-image-picker';
import { sessionManager } from '../../../shared/api';
import { FUTURE, jsonResponse } from '../../../shared/testing/testUtils';
import { ThemeProvider } from '../../../ui';
import { ProfilePhoto } from '../ProfilePhoto';

const pick = launchImageLibrary as jest.Mock;

async function renderPhoto(imageUrl?: string) {
  const onChanged = jest.fn();
  const onMessage = jest.fn();
  await render(
    <ThemeProvider>
      <ProfilePhoto
        imageUrl={imageUrl}
        initials="AP"
        onChanged={onChanged}
        onMessage={onMessage}
      />
    </ThemeProvider>,
  );
  return { onChanged, onMessage };
}

describe('Foto de perfil (HU-M1-05)', () => {
  beforeEach(async () => {
    await sessionManager.startSession({
      accessToken: 'token-a',
      refreshToken: 'r',
      expiresAt: FUTURE,
    });
  });
  afterEach(() => pick.mockReset());

  it('sube la foto elegida con multipart y el token de la sesión', async () => {
    pick.mockResolvedValue({
      assets: [
        {
          uri: 'file:///foto.jpg',
          type: 'image/jpeg',
          fileName: 'foto.jpg',
          fileSize: 1000,
        },
      ],
    });
    const fetchMock = jest.fn().mockResolvedValue(jsonResponse(204));
    globalThis.fetch = fetchMock as unknown as typeof fetch;
    const { onChanged } = await renderPhoto();
    await fireEvent.press(screen.getByText('Subir foto'));
    await waitFor(() => expect(onChanged).toHaveBeenCalled());
    const [url, init] = fetchMock.mock.calls[0] as [
      string,
      { method: string; headers: Record<string, string>; body: unknown },
    ];
    expect(url).toMatch(/\/me\/profile-image$/);
    expect(init.method).toBe('PUT');
    expect(init.headers.Authorization).toBe('Bearer token-a');
    expect(init.body).toBeInstanceOf(FormData);
  });

  it('rechaza formatos y tamaños que la API no acepta, sin llamarla', async () => {
    const fetchMock = jest.fn();
    globalThis.fetch = fetchMock as unknown as typeof fetch;
    pick.mockResolvedValue({
      assets: [
        { uri: 'file:///foto.gif', type: 'image/gif', fileName: 'foto.gif' },
      ],
    });
    const { onMessage } = await renderPhoto();
    await fireEvent.press(screen.getByText('Subir foto'));
    await waitFor(() =>
      expect(onMessage).toHaveBeenCalledWith({
        kind: 'error',
        text: 'La foto debe ser JPEG, PNG o WebP.',
      }),
    );
    pick.mockResolvedValue({
      assets: [
        {
          uri: 'file:///g.jpg',
          type: 'image/jpeg',
          fileName: 'g.jpg',
          fileSize: 6 * 1024 * 1024,
        },
      ],
    });
    await fireEvent.press(screen.getByText('Subir foto'));
    await waitFor(() =>
      expect(onMessage).toHaveBeenCalledWith({
        kind: 'error',
        text: 'La foto supera los 5 MB.',
      }),
    );
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it('ofrece cambiar o quitar cuando ya hay foto', async () => {
    await renderPhoto('/api/v1/me/profile-image');
    expect(screen.getByText('Cambiar foto')).toBeTruthy();
    expect(screen.getByText('Quitar foto')).toBeTruthy();
  });
});
