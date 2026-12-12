/** Bolivia usa UTC-4 todo el año (sin horario de verano). */
const OFFSET_MS = -4 * 60 * 60 * 1000;

const DAYS = [
  'domingo',
  'lunes',
  'martes',
  'miércoles',
  'jueves',
  'viernes',
  'sábado',
];
const MONTHS = [
  'enero',
  'febrero',
  'marzo',
  'abril',
  'mayo',
  'junio',
  'julio',
  'agosto',
  'septiembre',
  'octubre',
  'noviembre',
  'diciembre',
];

const pad = (n: number) => String(n).padStart(2, '0');

/** Fecha y hora "de pared" en Bolivia, expresadas con los getters UTC. */
function local(iso: string): Date {
  return new Date(Date.parse(iso) + OFFSET_MS);
}

/** Clave de día en Bolivia, AAAA-MM-DD. */
export function dayKey(iso: string): string {
  const d = local(iso);
  return `${d.getUTCFullYear()}-${pad(d.getUTCMonth() + 1)}-${pad(
    d.getUTCDate(),
  )}`;
}

export function formatTime(iso: string): string {
  const d = local(iso);
  return `${pad(d.getUTCHours())}:${pad(d.getUTCMinutes())}`;
}

/** "lunes 15 de diciembre de 2026" */
export function formatDay(iso: string): string {
  const d = local(iso);
  return `${DAYS[d.getUTCDay()]} ${d.getUTCDate()} de ${
    MONTHS[d.getUTCMonth()]
  } de ${d.getUTCFullYear()}`;
}

/** "lunes 15 de diciembre de 2026, 08:00 a 12:00" (o con ambas fechas si cruza de día). */
export function formatRange(startIso: string, endIso: string): string {
  if (dayKey(startIso) === dayKey(endIso)) {
    return `${formatDay(startIso)}, ${formatTime(startIso)} a ${formatTime(
      endIso,
    )}`;
  }
  return `${formatDay(startIso)}, ${formatTime(startIso)} al ${formatDay(
    endIso,
  )}, ${formatTime(endIso)}`;
}

export function monthLabel(year: number, month: number): string {
  const name = MONTHS[month];
  return `${name.charAt(0).toUpperCase()}${name.slice(1)} de ${year}`;
}

/** Límites UTC de un mes calendario de Bolivia, para filtrar en la API. */
export function monthRange(
  year: number,
  month: number,
): { from: string; to: string } {
  const from = new Date(Date.UTC(year, month, 1) - OFFSET_MS);
  const to = new Date(Date.UTC(year, month + 1, 1) - OFFSET_MS - 1);
  return { from: from.toISOString(), to: to.toISOString() };
}

/** Año y mes actuales en Bolivia. */
export function currentMonth(now: number = Date.now()): {
  year: number;
  month: number;
} {
  const d = new Date(now + OFFSET_MS);
  return { year: d.getUTCFullYear(), month: d.getUTCMonth() };
}

const SHORT_MONTHS = MONTHS.map(m => `${m.slice(0, 3)}.`);

/** "28 nov. 2026" (formato corto de las tarjetas del Figma). */
export function shortDate(iso: string): string {
  const d = local(iso);
  return `${d.getUTCDate()} ${
    SHORT_MONTHS[d.getUTCMonth()]
  } ${d.getUTCFullYear()}`;
}

/** "28 nov. 2026 · 09:00–12:00", o con ambas fechas si cruza de día. */
export function shortRange(startIso: string, endIso: string): string {
  if (dayKey(startIso) === dayKey(endIso)) {
    return `${shortDate(startIso)} · ${formatTime(startIso)}–${formatTime(
      endIso,
    )}`;
  }
  return `${shortDate(startIso)} ${formatTime(startIso)} – ${shortDate(
    endIso,
  )} ${formatTime(endIso)}`;
}

/** "28 nov. 2026 · 09:00" */
export function shortDateTime(iso: string): string {
  return `${shortDate(iso)} · ${formatTime(iso)}`;
}
