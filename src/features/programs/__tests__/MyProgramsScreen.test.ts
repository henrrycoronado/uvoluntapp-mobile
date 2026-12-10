import { configure } from '../../../shared/api/generated';
import { jsonResponse } from '../../../shared/testing/testUtils';
import { loadResponsibilities, roleFor } from '../MyProgramsScreen';

const role = (over: object) => ({
  id: 'r',
  userId: 'u',
  grantedBy: 'g',
  createdAt: '2026-01-01T00:00:00Z',
  ...over,
});

describe('A mi cargo (HU-M2-12)', () => {
  it('solo muestra los programas que la API marca como gestionables y el rol en cada uno', async () => {
    const profile = {
      id: 'u',
      email: 'ana@ucb.edu.bo',
      firstName: 'Ana',
      lastName: 'Paz',
      accountStatus: 'ACTIVE',
      createdAt: '2026-01-01T00:00:00Z',
      roles: [
        role({
          id: 'r1',
          role: 'PROGRAM_LEADER',
          scope: 'PROGRAM',
          scopeId: 'p1',
        }),
        role({
          id: 'r2',
          role: 'OPERATIONAL_LEADER',
          scope: 'ACTIVITY',
          scopeId: 'a9',
        }),
        role({
          id: 'r3',
          role: 'PROGRAM_LEADER',
          scope: 'PROGRAM',
          scopeId: 'p2',
          revokedAt: '2026-02-01T00:00:00Z',
        }),
      ],
    };
    const programs = {
      items: [
        {
          id: 'p1',
          name: 'Hogar',
          status: 'ACTIVE',
          createdAt: 'x',
          canManage: true,
        },
        {
          id: 'p2',
          name: 'Ajeno',
          status: 'ACTIVE',
          createdAt: 'x',
          canManage: false,
        },
      ],
      meta: { page: 1, pageSize: 100, totalCount: 2, totalPages: 1 },
    };
    const activity = {
      id: 'a9',
      title: 'Colecta',
      periodId: 'x',
      modality: 'IN_PERSON',
      status: 'PUBLISHED',
      startsAt: '2026-12-15T12:00:00Z',
      endsAt: '2026-12-15T16:00:00Z',
      createdAt: 'x',
    };
    configure({
      baseUrl: 'http://api',
      fetch: async url => {
        if (url.includes('/profile')) return jsonResponse(200, profile);
        if (url.includes('/programs')) return jsonResponse(200, programs);
        return jsonResponse(200, activity);
      },
    });

    const result = await loadResponsibilities();
    expect(result.programs.map(p => [p.program.name, p.role])).toEqual([
      ['Hogar', 'Líder de programa'],
    ]);
    expect(result.activities.map(a => [a.activity.title, a.role])).toEqual([
      ['Colecta', 'Líder operativo'],
    ]);
  });

  it('usa el rol global cuando no hay uno del programa', () => {
    expect(
      roleFor([role({ role: 'ADMIN', scope: 'GLOBAL' })] as never, 'p1'),
    ).toBe('Administrador');
  });
});
