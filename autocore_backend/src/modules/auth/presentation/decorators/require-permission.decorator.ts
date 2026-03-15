import { SetMetadata } from '@nestjs/common';
import { REQUIRE_PERMISSION } from '../../application/constants';

/**
 * Declares the permission required for the route (e.g. 'service-order:create').
 * AuthorizationGuard must be applied for this to be enforced.
 */
export const RequirePermission = (permission: string) =>
  SetMetadata(REQUIRE_PERMISSION, permission);
