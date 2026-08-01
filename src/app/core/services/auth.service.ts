import { DOCUMENT } from '@angular/common';
import { HttpClient } from '@angular/common/http';
import { Inject, Injectable } from '@angular/core';
import { Observable, tap } from 'rxjs';
import { environment } from '../../../environments/environment';
import {
  AuthenticatedEmployee,
  LoginRequest,
  LoginResponse,
} from '../models/auth.model';

const ACCESS_TOKEN_KEY = 'brito.auth.accessToken';
const EMPLOYEE_KEY = 'brito.auth.employee';
const EXPIRES_AT_KEY = 'brito.auth.expiresAt';

@Injectable({ providedIn: 'root' })
export class AuthService {
  private readonly apiUrl = `${environment.apiUrl}auth`;

  constructor(
    private readonly http: HttpClient,
    @Inject(DOCUMENT) private readonly document: Document,
  ) {}

  login(request: LoginRequest): Observable<LoginResponse> {
    return this.http
      .post<LoginResponse>(`${this.apiUrl}/login`, request)
      .pipe(tap((response) => this.persistSession(response)));
  }

  logout(): void {
    const storage = this.storage;
    storage?.removeItem(ACCESS_TOKEN_KEY);
    storage?.removeItem(EMPLOYEE_KEY);
    storage?.removeItem(EXPIRES_AT_KEY);
  }

  getAccessToken(): string | null {
    return this.storage?.getItem(ACCESS_TOKEN_KEY) ?? null;
  }

  getAuthenticatedEmployee(): AuthenticatedEmployee | null {
    const serializedEmployee = this.storage?.getItem(EMPLOYEE_KEY);
    if (!serializedEmployee) return null;

    try {
      return JSON.parse(serializedEmployee) as AuthenticatedEmployee;
    } catch {
      this.logout();
      return null;
    }
  }

  isAuthenticated(): boolean {
    const token = this.getAccessToken();
    const expiresAt = this.storage?.getItem(EXPIRES_AT_KEY);
    if (!token || !expiresAt) return false;

    const expirationTime = Date.parse(expiresAt);
    if (!Number.isFinite(expirationTime) || expirationTime <= Date.now()) {
      this.logout();
      return false;
    }

    return true;
  }

  private persistSession(response: LoginResponse): void {
    const storage = this.storage;
    if (!storage) return;

    storage.setItem(ACCESS_TOKEN_KEY, response.accessToken);
    storage.setItem(EMPLOYEE_KEY, JSON.stringify(response.employee));
    storage.setItem(EXPIRES_AT_KEY, response.expiresAt);
  }

  private get storage(): Storage | null {
    return this.document.defaultView?.localStorage ?? null;
  }
}
