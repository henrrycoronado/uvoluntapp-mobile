import { Linking } from 'react-native';
import { fireEvent, screen, waitFor } from '@testing-library/react-native';
import { SessionManager } from '../../../shared/session/sessionManager';
import {
  FUTURE,
  jsonResponse,
  memoryStorage,
} from '../../../shared/testing/testUtils';
import { renderScreen } from '../../../shared/testing/renderScreen';
import { ManagedActivitiesScreen } from '../../programs/ManagedActivitiesScreen';
import { ManagedActivityDetailScreen } from '../../programs/ManagedActivityDetailScreen';
import { ProgramsScreen } from '../../programs/ProgramsScreen';
import { ActivityDetailScreen } from '../ActivityDetailScreen';
import { CalendarScreen } from '../CalendarScreen';

const signedIn = () =>
  new SessionManager(
    memoryStorage({ accessToken: 'a', refreshToken: 'r', expiresAt: FUTURE }),
  );
const page = (items: unknown[]) => ({
  items,
  meta: { page: 1, pageSize: 100, totalCount: items.length, totalPages: 1 },
});

const base = {
  id: 'a1',
  title: 'Colecta',
  programName: 'Comunitario',
  modality: 'IN_PERSON',
  location: 'Campus',
  startsAt: '2026-12-15T12:00:00Z',
  endsAt: '2026-12-15T16:00:00Z',
  status: 'PUBLISHED',
  requiresRegistration: false,
  capacity: null,
  participationConditions: 'Ninguna',
  participation: { groups: [], allowMultipleGroups: false },
};

describe('ActivityDetailScreen (HU-M2-05, HU-M2-08)', () => {
  it('una actividad SIMPLE no muestra cupo ni grupos', async () => {
    const fetchMock = jest.fn().mockResolvedValue(jsonResponse(200, base));
    await renderScreen(
      'ActivityDetail',
      ActivityDetailScreen,
      { activityId: 'a1' },
      fetchMock,
      signedIn(),
    );

    expect(await screen.findByText('Colecta')).toBeTruthy();
    expect(fetchMock.mock.calls[0][0]).toContain('/catalog/activities/a1');
    expect(screen.getByText('No requiere inscripción')).toBeTruthy();
    expect(
      screen.getByText(/^martes 15 de diciembre de 2026, 08:00 a 12:00/),
    ).toBeTruthy();
    expect(screen.queryByText('Cupo')).toBeNull();
    expect(screen.queryByText('Grupos y turnos')).toBeNull();
    expect(screen.getByText('Ninguna')).toBeTruthy();
  });

  it('con inscripción y grupos muestra cada turno con su cupo', async () => {
    const groups = [
      {
        id: 'g1',
        name: 'Mañana',
        startsAt: '2026-12-15T12:00:00Z',
        endsAt: '2026-12-15T14:00:00Z',
        capacity: 5,
      },
      {
        id: 'g2',
        name: 'Tarde',
        startsAt: '2026-12-15T14:00:00Z',
        endsAt: '2026-12-15T16:00:00Z',
        capacity: 3,
      },
    ];
    const fetchMock = jest.fn().mockResolvedValue(
      jsonResponse(200, {
        ...base,
        requiresRegistration: true,
        participation: { groups, allowMultipleGroups: true },
      }),
    );
    await renderScreen(
      'ActivityDetail',
      ActivityDetailScreen,
      { activityId: 'a1' },
      fetchMock,
      signedIn(),
    );

    expect(await screen.findByText('Grupos y turnos')).toBeTruthy();
    expect(screen.getByText(/Multirregistro habilitado/)).toBeTruthy();
    expect(screen.getByText('Requiere inscripción')).toBeTruthy();
    expect(screen.getByText('Por grupo')).toBeTruthy();
    expect(screen.getByText('Mañana · 08:00–10:00')).toBeTruthy();
    expect(screen.getByText('Cupo 5')).toBeTruthy();
    expect(screen.getByText('Tarde · 10:00–12:00')).toBeTruthy();
    expect(screen.getByText('Cupo 3')).toBeTruthy();
  });

  it('con inscripción sin grupos muestra el cupo de la actividad', async () => {
    const fetchMock = jest.fn().mockResolvedValue(
      jsonResponse(200, {
        ...base,
        requiresRegistration: true,
        capacity: 20,
      }),
    );
    await renderScreen(
      'ActivityDetail',
      ActivityDetailScreen,
      { activityId: 'a1' },
      fetchMock,
      signedIn(),
    );
    expect(await screen.findByText('20')).toBeTruthy();
  });

  it('con coordenadas ofrece abrir el mapa', async () => {
    const openURL = jest.spyOn(Linking, 'openURL').mockResolvedValue(undefined);
    const fetchMock = jest.fn().mockResolvedValue(
      jsonResponse(200, {
        ...base,
        participation: {
          groups: [],
          allowMultipleGroups: false,
          latitude: -17.78,
          longitude: -63.18,
        },
      }),
    );
    await renderScreen(
      'ActivityDetail',
      ActivityDetailScreen,
      { activityId: 'a1' },
      fetchMock,
      signedIn(),
    );

    await fireEvent.press(
      await screen.findByLabelText('Ver ubicación en el mapa'),
    );
    expect(openURL).toHaveBeenCalledWith('geo:-17.78,-63.18?q=-17.78,-63.18');
    openURL.mockRestore();
  });

  it('si la actividad no existe lo dice y deja reintentar', async () => {
    const fetchMock = jest.fn().mockResolvedValue(
      jsonResponse(404, {
        type: 'about:blank',
        title: 'Recurso no encontrado.',
        status: 404,
      }),
    );
    await renderScreen(
      'ActivityDetail',
      ActivityDetailScreen,
      { activityId: 'x' },
      fetchMock,
      signedIn(),
    );
    expect(await screen.findByText('Reintentar')).toBeTruthy();
  });
});

describe('CalendarScreen y PeriodFilter (HU-M2-08)', () => {
  // Una actividad a mitad del mes actual en Bolivia, para no depender de la fecha de ejecución.
  const now = new Date(Date.now() - 4 * 3600_000);
  const mid = new Date(
    Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), 15, 22, 0),
  );
  const late = new Date(
    Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), 15, 13, 0),
  );

  function route(url: string) {
    if (url.includes('/catalog/periods'))
      return jsonResponse(200, [
        { id: 'per1', label: '2026-II', status: 'ACTIVE' },
      ]);
    if (url.includes('/catalog/programs'))
      return jsonResponse(200, page([{ id: 'p1', name: 'Hogar' }]));
    return jsonResponse(
      200,
      page([
        {
          ...base,
          id: 'b',
          title: 'Vigilia',
          startsAt: mid.toISOString(),
          endsAt: new Date(mid.getTime() + 3600_000).toISOString(),
        },
        {
          ...base,
          id: 'a',
          title: 'Misa',
          status: 'CANCELLED',
          startsAt: late.toISOString(),
          endsAt: new Date(late.getTime() + 3600_000).toISOString(),
        },
      ]),
    );
  }

  it('agrupa por día en orden, marca las canceladas y filtra por periodo y programa', async () => {
    const fetchMock = jest.fn((url: string) => Promise.resolve(route(url)));
    await renderScreen(
      'Calendar',
      CalendarScreen,
      undefined,
      fetchMock,
      signedIn(),
      ['ActivityDetail'],
    );

    expect(await screen.findByText('Misa')).toBeTruthy();
    expect(screen.getByText('Vigilia')).toBeTruthy();
    expect(screen.getByText('CANCELADA')).toBeTruthy();
    expect(screen.getAllByText(/^09:00–10:00 · /)).toHaveLength(1);
    expect(screen.getAllByText(/^18:00–19:00 · /)).toHaveLength(1);

    await fireEvent.press(screen.getByLabelText('Filtro Periodo'));
    await fireEvent.press(screen.getByText('2026-II'));
    await waitFor(() =>
      expect(
        fetchMock.mock.calls.some(([u]) => String(u).includes('periodId=per1')),
      ).toBe(true),
    );
    await fireEvent.press(screen.getByLabelText('Filtro Programa'));
    await fireEvent.press(await screen.findByText('Hogar'));
    await waitFor(() =>
      expect(
        fetchMock.mock.calls.some(([u]) => String(u).includes('programId=p1')),
      ).toBe(true),
    );

    await fireEvent.press(await screen.findByLabelText('Vigilia'));
    expect(
      await screen.findByText('Pantalla ActivityDetail {"activityId":"b"}'),
    ).toBeTruthy();
  });

  it('cambia de mes y pide el nuevo rango', async () => {
    const fetchMock = jest.fn((url: string) =>
      Promise.resolve(
        url.includes('/catalog/activities')
          ? jsonResponse(200, page([]))
          : route(url),
      ),
    );
    await renderScreen(
      'Calendar',
      CalendarScreen,
      undefined,
      fetchMock,
      signedIn(),
    );

    expect(
      await screen.findByText('No hay actividades este mes con estos filtros.'),
    ).toBeTruthy();
    const before = fetchMock.mock.calls.filter(([u]) =>
      String(u).includes('/catalog/activities'),
    ).length;
    await fireEvent.press(screen.getByLabelText('Mes siguiente'));
    await waitFor(() =>
      expect(
        fetchMock.mock.calls.filter(([u]) =>
          String(u).includes('/catalog/activities'),
        ).length,
      ).toBeGreaterThan(before),
    );
    await fireEvent.press(screen.getByLabelText('Filtro Periodo'));
    await fireEvent.press(screen.getByText('Todos los periodos'));
  });
});

describe('Programas (HU-M2-02, HU-M2-12)', () => {
  it('lista los programas activos y abre sus actividades', async () => {
    const fetchMock = jest.fn().mockResolvedValue(
      jsonResponse(
        200,
        page([
          {
            id: 'p1',
            name: 'Comunitario',
            description: 'Servicio',
            referenceSchedule: 'Sábados 9:00',
            contact: 'pastoral@ucb.edu.bo',
          },
        ]),
      ),
    );
    await renderScreen(
      'Programs',
      ProgramsScreen,
      undefined,
      fetchMock,
      signedIn(),
      ['Catalog'],
    );

    expect(
      await screen.findByText('Horario de referencia: Sábados 9:00'),
    ).toBeTruthy();
    expect(screen.getByText('Contacto: pastoral@ucb.edu.bo')).toBeTruthy();
    await fireEvent.press(screen.getByLabelText('Comunitario'));
    expect(
      await screen.findByText(
        'Pantalla Catalog {"programId":"p1","programName":"Comunitario","programDescription":"Servicio"}',
      ),
    ).toBeTruthy();
  });

  it('sin programas activos lo dice', async () => {
    await renderScreen(
      'Programs',
      ProgramsScreen,
      undefined,
      jest.fn().mockResolvedValue(jsonResponse(200, page([]))),
      signedIn(),
    );
    expect(
      await screen.findByText('No hay programas activos por ahora.'),
    ).toBeTruthy();
  });

  it('el responsable ve las actividades de su programa, más recientes primero, incluido el borrador', async () => {
    const fetchMock = jest.fn().mockResolvedValue(
      jsonResponse(
        200,
        page([
          {
            ...base,
            id: 'old',
            title: 'Antigua',
            startsAt: '2026-11-01T12:00:00Z',
            endsAt: '2026-11-01T13:00:00Z',
          },
          {
            ...base,
            id: 'new',
            title: 'Borrador nuevo',
            status: 'DRAFT',
            startsAt: '2026-12-20T12:00:00Z',
            endsAt: '2026-12-20T13:00:00Z',
          },
        ]),
      ),
    );
    await renderScreen(
      'ManagedActivities',
      ManagedActivitiesScreen,
      { programId: 'p1', programName: 'Comunitario' },
      fetchMock,
      signedIn(),
      ['ManagedActivityDetail'],
    );

    expect(await screen.findByText('Borrador nuevo')).toBeTruthy();
    expect(fetchMock.mock.calls[0][0]).toContain('programId=p1');
    const titles = screen
      .getAllByText(/^(Antigua|Borrador nuevo)$/)
      .map(node => node.props.children);
    expect(titles).toEqual(['Borrador nuevo', 'Antigua']);
    await fireEvent.press(screen.getByText('Antigua'));
    expect(
      await screen.findByText(
        'Pantalla ManagedActivityDetail {"activityId":"old"}',
      ),
    ).toBeTruthy();
  });

  it('la ficha del responsable muestra cancelación e historial de reprogramaciones', async () => {
    const fetchMock = jest.fn((url: string) =>
      Promise.resolve(
        url.includes('/reschedules')
          ? jsonResponse(200, [
              {
                id: 'h1',
                reason: 'Lluvia',
                previousStartsAt: '2026-12-14T12:00:00Z',
                previousEndsAt: '2026-12-14T16:00:00Z',
                newStartsAt: '2026-12-15T12:00:00Z',
                newEndsAt: '2026-12-15T16:00:00Z',
              },
            ])
          : jsonResponse(200, {
              ...base,
              status: 'CANCELLED',
              cancellationReason: 'Sin sede',
              requiresRegistration: true,
              capacity: 10,
            }),
      ),
    );
    await renderScreen(
      'ManagedActivityDetail',
      ManagedActivityDetailScreen,
      { activityId: 'a1' },
      fetchMock,
      signedIn(),
    );

    expect(
      await screen.findByText('Motivo de cancelación: Sin sede'),
    ).toBeTruthy();
    expect(screen.getByText('Cupo: 10')).toBeTruthy();
    expect(await screen.findByText('Motivo: Lluvia')).toBeTruthy();
    expect(
      screen.getByText('De lunes 14 de diciembre de 2026, 08:00 a 12:00'),
    ).toBeTruthy();
  });

  it('una actividad SIMPLE del responsable no muestra cupo', async () => {
    const fetchMock = jest.fn((url: string) =>
      Promise.resolve(
        url.includes('/reschedules')
          ? jsonResponse(200, [])
          : jsonResponse(200, base),
      ),
    );
    await renderScreen(
      'ManagedActivityDetail',
      ManagedActivityDetailScreen,
      { activityId: 'a1' },
      fetchMock,
      signedIn(),
    );

    expect(await screen.findByText('Sin inscripción previa')).toBeTruthy();
    expect(screen.queryByText(/^Cupo/)).toBeNull();
    expect(await screen.findByText('Sin reprogramaciones.')).toBeTruthy();
  });
});
