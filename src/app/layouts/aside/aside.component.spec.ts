import { ComponentFixture, TestBed } from '@angular/core/testing';

import { AsideComponent } from './aside.component';
import { testProviders } from '../../testing/test-providers';
import { AuthService } from '../../core/services/auth.service';
import { Router } from '@angular/router';
import { getSidebarMenuForRole } from './sidebar-menu.config';

describe('AsideComponent', () => {
  let component: AsideComponent;
  let fixture: ComponentFixture<AsideComponent>;
  let authService: jasmine.SpyObj<AuthService>;

  beforeEach(async () => {
    authService = jasmine.createSpyObj<AuthService>(
      'AuthService',
      ['getAuthenticatedEmployee', 'logout'],
    );
    authService.getAuthenticatedEmployee.and.returnValue({
      id: 1,
      fullName: 'Jeremy Encarnación',
      cedula: '40212345678',
      role: 'Administrador',
      debeCambiarPassword: false,
    });

    await TestBed.configureTestingModule({
      imports: [AsideComponent],
      providers: [
        ...testProviders,
        { provide: AuthService, useValue: authService },
      ],
    })
    .compileComponents();
    
    fixture = TestBed.createComponent(AsideComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('shows the authenticated employee and administrator menu', () => {
    const labels = component.visibleMenuItems.map((item) => item.label);

    expect(labels).toEqual([
      'Dashboard',
      'Facturación',
      'Clientes',
      'Empleados',
      'Inventario',
      'Pedidos',
      'Suplidores',
      'Reportes',
      'Configuración',
    ]);
    expect(fixture.nativeElement.textContent).toContain('Jeremy Encarnación');
    expect(fixture.nativeElement.textContent).toContain('Administrador');
  });

  it('filters the reusable menu for supervisor and cashier roles', () => {
    expect(getSidebarMenuForRole('Supervisor').map((item) => item.label)).toEqual([
      'Dashboard',
      'Facturación',
      'Clientes',
      'Inventario',
      'Pedidos',
      'Suplidores',
      'Reportes',
    ]);
    expect(getSidebarMenuForRole('Cajero').map((item) => item.label)).toEqual([
      'Dashboard',
      'Facturación',
      'Clientes',
    ]);
  });

  it('closes the session and redirects to login', () => {
    const router = TestBed.inject(Router);
    const navigateSpy = spyOn(router, 'navigate').and.resolveTo(true);

    component.logout();

    expect(authService.logout).toHaveBeenCalled();
    expect(navigateSpy).toHaveBeenCalledWith(['/login']);
  });
});
