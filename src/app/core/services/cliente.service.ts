import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';
import { Cliente, CreateClient, UpdateClient } from '../models/clients.model';
import { PaginatedResult } from './PaginatedResult';

@Injectable({
    providedIn: 'root'
})

export class ClientService {
    private readonly apiUrl = `${environment.apiUrl}Liqor/`;


    constructor(private http: HttpClient) {}

    getAll(): Observable<Cliente[]> {
        return this.http.get<Cliente[]>(`${this.apiUrl}GetClients`);
    }

    createClient(client: CreateClient): Observable<any> {
        return this.http.post(`${this.apiUrl}CreateClient`, client)
    }

    updateClient(id: number, client: UpdateClient): Observable<void> {
        return this.http.put<void>(`${this.apiUrl}UpdateClient/${id}`, client);
    }

    getPaginated(pageNumber: number = 1, pageSize: number = 10): Observable<PaginatedResult<Cliente>> {
        return this.http.get<PaginatedResult<Cliente>>(`${this.apiUrl}GetClientsPaginated?pageNumber=${pageNumber}&pageSize=${pageSize}`);
    }
}
