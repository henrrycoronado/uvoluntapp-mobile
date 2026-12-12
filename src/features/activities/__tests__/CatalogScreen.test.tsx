import { fireEvent, screen, waitFor } from '@testing-library/react-native';
import { FUTURE, jsonResponse } from '../../../shared/testing/testUtils';
import { renderScreen } from '../../../shared/testing/renderScreen';
import { SessionManager } from '../../../shared/session/sessionManager';
import { memoryStorage } from '../../../shared/testing/testUtils';
import { CatalogScreen } from '../CatalogScreen';
import { OFFLINE_MESSAGE } from '../../../shared/api/errors';

const signedIn = () =>
  new SessionManager(
    memoryStorage({ accessToken: 'a', refreshToken: 'r', expiresAt: FUTURE }),
  );

function route(url: string) {
  if (url.includes('/catalog/periods')) return jsonResponse(200, []);
  return jsonResponse(200, {
    items: [
      {
        id: '1',
        title: 'Visita al hogar de ancianos',
        programName: 'Hogar',
        modality: 'IN_PERSON',
        location: 'Hogar San José',
        startsAt: '2026-12-15T12:00:00Z',
        endsAt: '2026-12-15T16:00:00Z',
        status: 'PUBLISHED',
      },
    ],
    meta: { page: 1, pageSize: 20, totalCount: 1, totalPages: 1 },
  });
}

describe('CatalogScreen (HU-M2-08)', () => {
  it('lista las actividades publicadas con su fecha en hora de Bolivia', async () => {
    const fetchMock = jest.fn((url: string) => Promise.resolve(route(url)));
    await renderScreen(
      'Catalog',
      CatalogScreen,
      undefined,
      fetchMock,
      signedIn(),
    );
    expect(await screen.findByText('Visita al hogar de ancianos')).toBeTruthy();
    expect(
      screen.getByText('15 dic. 2026 · 08:00–12:00 · Presencial'),
    ).toBeTruthy();
  });

  it('filtra por estado público y vuelve a pedir el catálogo', async () => {
    const fetchMock = jest.fn((url: string) => Promise.resolve(route(url)));
    await renderScreen(
      'Catalog',
      CatalogScreen,
      undefined,
      fetchMock,
      signedIn(),
    );
    await screen.findByText('Visita al hogar de ancianos');
    await fireEvent.press(screen.getByLabelText('Filtro Estado'));
    expect(screen.getByText('Todos los estados')).toBeTruthy();
    await fireEvent.press(screen.getByText('Canceladas'));
    await waitFor(() =>
      expect(
        fetchMock.mock.calls.some(([u]) =>
          String(u).includes('status=CANCELLED'),
        ),
      ).toBe(true),
    );
  });

  it('muestra el estado sin conexión con opción de reintentar', async () => {
    const fetchMock = jest.fn(() => Promise.reject(new Error('network')));
    await renderScreen(
      'Catalog',
      CatalogScreen,
      undefined,
      fetchMock,
      signedIn(),
    );
    expect(await screen.findByText(OFFLINE_MESSAGE)).toBeTruthy();
    expect(screen.getByText('Reintentar')).toBeTruthy();
  });
});
