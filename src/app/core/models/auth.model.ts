export interface LoginRequest {
  cedula: string;
  password: string;
}

export interface AuthenticatedEmployee {
  id: number;
  fullName: string;
  cedula: string;
  role: string;
  debeCambiarPassword: boolean;
}

export interface LoginResponse {
  accessToken: string;
  expiresAt: string;
  employee: AuthenticatedEmployee;
}
