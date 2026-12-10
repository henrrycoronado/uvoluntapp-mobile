import {
  currentMonth,
  dayKey,
  formatRange,
  formatTime,
  monthRange,
} from '../boliviaTime';
import { groupByDay } from '../../../features/activities/CalendarScreen';
import type { CatalogActivitySummary } from '../../api';

describe('hora de Bolivia (UTC-4)', () => {
  it('muestra la hora local y cambia de día según Bolivia', () => {
    expect(formatTime('2026-12-15T12:00:00Z')).toBe('08:00');
    expect(dayKey('2026-12-16T02:30:00Z')).toBe('2026-12-15');
    expect(formatRange('2026-12-15T12:00:00Z', '2026-12-15T16:00:00Z')).toBe(
      'martes 15 de diciembre de 2026, 08:00 a 12:00',
    );
  });

  it('calcula los límites del mes en UTC', () => {
    expect(monthRange(2026, 11)).toEqual({
      from: '2026-12-01T04:00:00.000Z',
      to: '2027-01-01T03:59:59.999Z',
    });
    expect(currentMonth(Date.parse('2027-01-01T03:00:00Z'))).toEqual({
      year: 2026,
      month: 11,
    });
  });

  it('agrupa el calendario por día en orden cronológico', () => {
    const base = { modality: 'IN_PERSON', status: 'PUBLISHED' } as const;
    const items = [
      {
        ...base,
        id: 'b',
        title: 'B',
        startsAt: '2026-12-16T13:00:00Z',
        endsAt: '2026-12-16T15:00:00Z',
      },
      {
        ...base,
        id: 'a',
        title: 'A',
        startsAt: '2026-12-15T12:00:00Z',
        endsAt: '2026-12-15T14:00:00Z',
      },
      {
        ...base,
        id: 'c',
        title: 'C',
        startsAt: '2026-12-16T02:00:00Z',
        endsAt: '2026-12-16T03:00:00Z',
      },
    ] as CatalogActivitySummary[];
    const days = groupByDay(items);
    expect(days.map(d => d.day)).toEqual(['2026-12-15', '2026-12-16']);
    expect(days[0].items.map(i => i.id)).toEqual(['a', 'c']);
  });
});
