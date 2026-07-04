import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';
import { Empleados, EmpleadosRol } from '../models/employees.model';
import { PaginatedResult } from './PaginatedResult';

@Injectable({
  providedIn: 'root',
})
export class EmployeesService {
  private readonly apiUrl = `${environment.apiUrl}Liqor/`;

  constructor(private http: HttpClient) {}

  getAll(): Observable<Empleados[]> {
    return this.http.get<Empleados[]>(`${this.apiUrl}GetEmployees`);
  }

  getAllData(): Observable<EmpleadosRol[]> {
    return this.http.get<EmpleadosRol[]>(`${this.apiUrl}GetEmployeesAllData`);
  }

  getPaginated(pageNumber: number = 1, pageSize: number = 10): Observable<PaginatedResult<EmpleadosRol>> {
    return this.http.get<PaginatedResult<EmpleadosRol>>(`${this.apiUrl}GetEmployeesPaginated?pageNumber=${pageNumber}&pageSize=${pageSize}`);
  }
}
