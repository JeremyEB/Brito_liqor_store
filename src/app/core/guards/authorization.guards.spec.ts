import { TestBed } from '@angular/core/testing';
import {
  ActivatedRouteSnapshot,
  Router,
  RouterStateSnapshot,
  UrlTree,
  provideRouter,
} from '@angular/router';
import { AuthService } from '../services/auth.service';
import { authGuard } from './auth.guard';
import { roleGuard } from './role.guard';

describe('authorization guards', () => {
  let authService: jasmine.SpyObj<AuthService>;
  let router: Router;

  beforeEach(() => {
    authService = jasmine.createSpyObj<AuthService>(
      'AuthService',
      ['isAuthenticated', 'getAuthenticatedEmployee'],
    );

    TestBed.configureTestingModule({
      providers: [
        { provide: AuthService, useValue: authService },
        provideRouter([]),
      ],
    });
    router = TestBed.inject(Router);
  });

  it('authGuard allows a valid non-expired session', () => {
    authService.isAuthenticated.and.returnValue(true);

    const result = TestBed.runInInjectionContext(() =>
      authGuard(
        {} as ActivatedRouteSnapshot,
        { url: '/facturacion' } as RouterStateSnapshot,
      ),
    );

    expect(result).toBeTrue();
  });

  it('authGuard redirects unauthenticated users and preserves the return URL', () => {
    authService.isAuthenticated.and.returnValue(false);

    const result = TestBed.runInInjectionContext(() =>
      authGuard(
        {} as ActivatedRouteSnapshot,
        { url: '/reportes' } as RouterStateSnapshot,
      ),
    ) as UrlTree;

    expect(router.serializeUrl(result)).toBe(
      '/login?returnUrl=%2Freportes',
    );
  });

  it('roleGuard allows a role declared in route data ignoring case', () => {
    authService.isAuthenticated.and.returnValue(true);
    authService.getAuthenticatedEmployee.and.returnValue({
      id: 1,
      fullName: 'Supervisor',
      cedula: '40212345678',
      role: 'supervisor',
      debeCambiarPassword: false,
    });
    const route = {
      data: { roles: ['Administrador', 'Supervisor'] },
    } as unknown as ActivatedRouteSnapshot;

    const result = TestBed.runInInjectionContext(() =>
      roleGuard(route, { url: '/reportes' } as RouterStateSnapshot),
    );

    expect(result).toBeTrue();
  });

  it('roleGuard redirects a role without permission', () => {
    authService.isAuthenticated.and.returnValue(true);
    authService.getAuthenticatedEmployee.and.returnValue({
      id: 2,
      fullName: 'Cajero',
      cedula: '40212345678',
      role: 'Cajero',
      debeCambiarPassword: false,
    });
    const route = {
      data: { roles: ['Administrador'] },
    } as unknown as ActivatedRouteSnapshot;

    const result = TestBed.runInInjectionContext(() =>
      roleGuard(route, { url: '/empleados' } as RouterStateSnapshot),
    ) as UrlTree;

    expect(router.serializeUrl(result)).toBe('/acceso-denegado');
  });
});
