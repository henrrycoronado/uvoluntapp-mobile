export const MODALITY_LABEL: Record<
  'IN_PERSON' | 'VIRTUAL' | 'HYBRID',
  string
> = {
  IN_PERSON: 'Presencial',
  VIRTUAL: 'Virtual',
  HYBRID: 'Híbrida',
};

export const ACTIVITY_STATUS_LABEL: Record<string, string> = {
  DRAFT: 'Borrador',
  PUBLISHED: 'Publicada',
  IN_PROGRESS: 'En curso',
  FINISHED: 'Finalizada',
  CANCELLED: 'Cancelada',
};

export const PROGRAM_STATUS_LABEL: Record<string, string> = {
  DRAFT: 'Borrador',
  ACTIVE: 'Activo',
  INACTIVE: 'Inactivo',
};

export const ROLE_LABEL: Record<
  'ADMIN' | 'PROGRAM_LEADER' | 'OPERATIONAL_LEADER',
  string
> = {
  ADMIN: 'Administrador',
  PROGRAM_LEADER: 'Líder de programa',
  OPERATIONAL_LEADER: 'Líder operativo',
};
