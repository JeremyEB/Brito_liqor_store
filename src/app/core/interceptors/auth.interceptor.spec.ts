import { provideHttpClient, withInterceptors } from '@angular/common/http';
import {
  HttpTestingController,
  provideHttpClientTesting,
} from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { Router, provideRouter } from '@angular/router';
import { AuthService } from '../services/auth.service';
import { authInterceptor } from './auth.interceptor';
import { HttpClient } from '@angular/common/http';

describe('authInterceptor', () => {
  let httpClient: HttpClient;
  let http: HttpTestingController;
  let router: Router;
  let authService: jasmine.SpyObj<AuthService>;

  beforeEach(() => {
    authService = jasmine.createSpyObj<AuthService>(
      'AuthService',
      ['getAccessToken', 'logout'],
    );
    authService.getAccessToken.and.returnValue('access-token');

    TestBed.configureTestingModule({
      providers: [
        { provide: AuthService, useValue: authService },
        provideRouter([]),
        provideHttpClient(withInterceptors([authInterceptor])),
        provideHttpClientTesting(),
      ],
    });

    httpClient = TestBed.inject(HttpClient);
    http = TestBed.inject(HttpTestingController);
    router = TestBed.inject(Router);
  });

  afterEach(() => http.verify());

  it('adds the bearer token to API requests', () => {
    httpClient.get('/api/Liqor/GetClients').subscribe();

    const request = http.expectOne('/api/Liqor/GetClients');
    expect(request.request.headers.get('Authorization')).toBe(
      'Bearer access-token',
    );
    request.flush([]);
  });

  it('does not add the token to the login endpoint', () => {
    httpClient
      .post('/api/auth/login', {
        cedula: '40212345678',
        password: 'password',
      })
      .subscribe();

    const request = http.expectOne('/api/auth/login');
    expect(request.request.headers.has('Authorization')).toBeFalse();
    request.flush({});
  });

  it('logs out and redirects when the API responds with 401', () => {
    const navigateSpy = spyOn(router, 'navigate').and.resolveTo(true);
    httpClient.get('/api/Liqor/GetClients').subscribe({ error: () => undefined });

    http
      .expectOne('/api/Liqor/GetClients')
      .flush({}, { status: 401, statusText: 'Unauthorized' });

    expect(authService.logout).toHaveBeenCalled();
    expect(navigateSpy).toHaveBeenCalledWith(['/login']);
  });
});
