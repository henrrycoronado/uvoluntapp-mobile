import type { ProfileResponse, RoleAssignmentResponse } from '../../shared/api';

/** Asignaciones vigentes: no revocadas y dentro de su ventana de validez. */
export function activeRoles(
  profile: ProfileResponse,
  now: number = Date.now(),
): RoleAssignmentResponse[] {
  return profile.roles.filter(
    r =>
      !r.revokedAt &&
      (!r.validFrom || Date.parse(r.validFrom) <= now) &&
      (!r.validUntil || Date.parse(r.validUntil) > now),
  );
}

export const hasLeadership = (profile: ProfileResponse) =>
  activeRoles(profile).length > 0;
