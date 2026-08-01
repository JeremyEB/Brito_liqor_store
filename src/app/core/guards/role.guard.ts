import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { AuthService } from '../services/auth.service';

export const roleGuard: CanActivateFn = (route, state) => {
  const authService = inject(AuthService);
  const router = inject(Router);

  if (!authService.isAuthenticated()) {
    return router.createUrlTree(['/login'], {
      queryParams: { returnUrl: state.url },
    });
  }

  const allowedRoles = (route.data['roles'] as string[] | undefined) ?? [];
  if (allowedRoles.length === 0) {
    return true;
  }

  const employeeRole = authService.getAuthenticatedEmployee()?.role;
  const normalizedEmployeeRole = employeeRole?.trim().toLocaleLowerCase('es');
  const hasAllowedRole = allowedRoles.some(
    (role) => role.trim().toLocaleLowerCase('es') === normalizedEmployeeRole,
  );

  return hasAllowedRole ? true : router.createUrlTree(['/acceso-denegado']);
};
