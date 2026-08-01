import { ComponentFixture, TestBed } from '@angular/core/testing';
import { Router } from '@angular/router';
import { of } from 'rxjs';
import { AuthService } from '../../core/services/auth.service';
import { testProviders } from '../../testing/test-providers';
import { LoginComponent } from './login.component';

describe('LoginComponent', () => {
  let component: LoginComponent;
  let fixture: ComponentFixture<LoginComponent>;
  let authService: AuthService;
  let router: Router;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [LoginComponent],
      providers: testProviders,
    }).compileComponents();

    fixture = TestBed.createComponent(LoginComponent);
    component = fixture.componentInstance;
    authService = TestBed.inject(AuthService);
    router = TestBed.inject(Router);
    fixture.detectChanges();
  });

  it('creates the login form', () => {
    expect(component.loginForm.controls.cedula).toBeTruthy();
    expect(component.loginForm.controls.password).toBeTruthy();
  });

  it('does not submit invalid credentials', () => {
    const loginSpy = spyOn(authService, 'login');

    component.submit();

    expect(loginSpy).not.toHaveBeenCalled();
    expect(component.loginForm.touched).toBeTrue();
  });

  it('removes the cedula mask and redirects after login', () => {
    const loginSpy = spyOn(authService, 'login').and.returnValue(
      of({
        accessToken: 'token',
        expiresAt: '2099-01-01T00:00:00Z',
        employee: {
          id: 1,
          fullName: 'Jeremy Encarnación',
          cedula: '40212345678',
          role: 'Administrador',
          debeCambiarPassword: false,
        },
      }),
    );
    const navigateSpy = spyOn(router, 'navigate').and.resolveTo(true);
    component.loginForm.setValue({
      cedula: '402-1234567-8',
      password: 'password',
    });

    component.submit();

    expect(loginSpy).toHaveBeenCalledWith({
      cedula: '40212345678',
      password: 'password',
    });
    expect(navigateSpy).toHaveBeenCalledWith(['/dashboard']);
  });
});
