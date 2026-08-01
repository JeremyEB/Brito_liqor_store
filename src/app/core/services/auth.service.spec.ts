import { provideHttpClient } from '@angular/common/http';
import {
  HttpTestingController,
  provideHttpClientTesting,
} from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { environment } from '../../../environments/environment';
import { LoginResponse } from '../models/auth.model';
import { AuthService } from './auth.service';

describe('AuthService', () => {
  let service: AuthService;
  let http: HttpTestingController;

  const response: LoginResponse = {
    accessToken: 'test-token',
    expiresAt: '2099-01-01T00:00:00Z',
    employee: {
      id: 1,
      fullName: 'Jeremy Encarnación',
      cedula: '40212345678',
      role: 'Administrador',
      debeCambiarPassword: false,
    },
  };

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        AuthService,
        provideHttpClient(),
        provideHttpClientTesting(),
      ],
    });
    service = TestBed.inject(AuthService);
    http = TestBed.inject(HttpTestingController);
    localStorage.clear();
  });

  afterEach(() => {
    http.verify();
    localStorage.clear();
  });

  it('posts the expected login contract and persists the session', () => {
    service.login({ cedula: '40212345678', password: 'password' }).subscribe();

    const request = http.expectOne(`${environment.apiUrl}auth/login`);
    expect(request.request.method).toBe('POST');
    expect(request.request.body).toEqual({
      cedula: '40212345678',
      password: 'password',
    });
    request.flush(response);

    expect(service.getAccessToken()).toBe('test-token');
    expect(service.getAuthenticatedEmployee()).toEqual(response.employee);
    expect(service.isAuthenticated()).toBeTrue();
    expect(localStorage.length).toBe(3);
    const persistedValues = Object.keys(localStorage)
      .map((key) => localStorage.getItem(key))
      .join(' ');
    expect(persistedValues).not.toContain('password');
  });

  it('clears an expired session', () => {
    service.login({ cedula: '40212345678', password: 'password' }).subscribe();
    http.expectOne(`${environment.apiUrl}auth/login`).flush({
      ...response,
      expiresAt: '2020-01-01T00:00:00Z',
    });

    expect(service.isAuthenticated()).toBeFalse();
    expect(service.getAccessToken()).toBeNull();
    expect(service.getAuthenticatedEmployee()).toBeNull();
  });

  it('logout removes every persisted session value', () => {
    service.login({ cedula: '40212345678', password: 'password' }).subscribe();
    http.expectOne(`${environment.apiUrl}auth/login`).flush(response);

    expect(service.getAccessToken()).toBe('test-token');
    expect(service.getAuthenticatedEmployee()).toEqual(response.employee);
    expect(localStorage.length).toBe(3);

    service.logout();

    expect(service.getAccessToken()).toBeNull();
    expect(service.getAuthenticatedEmployee()).toBeNull();
    expect(service.isAuthenticated()).toBeFalse();
    expect(localStorage.length).toBe(0);
  });
});
