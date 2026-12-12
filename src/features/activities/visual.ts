import type { BadgeTone } from '../../ui';

/** Etiqueta de estado de una actividad, con los colores del Figma. */
export function statusBadge(status: string): {
  label: string;
  tone: BadgeTone;
} {
  switch (status) {
    case 'PUBLISHED':
      return { label: 'Publicada', tone: 'published' };
    case 'IN_PROGRESS':
      return { label: 'En ejecución', tone: 'success' };
    case 'FINISHED':
      return { label: 'Finalizada', tone: 'neutral' };
    case 'CANCELLED':
      return { label: 'Cancelada', tone: 'danger' };
    default:
      return { label: status, tone: 'neutral' };
  }
}

/** Tipo de participación que muestran las tarjetas ("Inscripción con grupos", "Sin inscripción previa"…). */
export function participationLabel(activity: {
  requiresRegistration?: boolean;
  participation?: { groups?: unknown[] };
}): string {
  if (!activity.requiresRegistration) return 'Sin inscripción previa';
  return activity.participation?.groups?.length
    ? 'Inscripción por grupos'
    : 'Inscripción previa';
}

const programPhotos = [
  require('../../ui/assets/images/programa-1.jpg'),
  require('../../ui/assets/images/programa-2.jpg'),
  require('../../ui/assets/images/programa-3.jpg'),
];

/** Foto ilustrativa del Figma para un programa o actividad sin imagen propia (la misma para el mismo id). */
export function fallbackPhoto(id: string) {
  let hash = 0;
  for (const ch of id) hash = (hash * 31 + ch.charCodeAt(0)) % 1000003;
  return programPhotos[hash % programPhotos.length];
}
