import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';
import { CreateSupplier, Supplier, UpdateSupplier } from '../models/supplier.model';
import { PaginatedResult } from './PaginatedResult';

@Injectable({
    providedIn: 'root'
})

export class SupplierService {
    private readonly apiUrl = `${environment.apiUrl}Liqor/`;

    constructor(private http: HttpClient) {}

    getAll(): Observable<Supplier[]> {
        return this.http.get<Supplier[]>(`${this.apiUrl}GetSupplier`);
    }

    getPaginated(pageNumber: number = 1, pageSize: number = 10): Observable<PaginatedResult<Supplier>> {
        return this.http.get<PaginatedResult<Supplier>>(`${this.apiUrl}GetSuppliersPaginated?pageNumber=${pageNumber}&pageSize=${pageSize}`);
    }

    createSupplier(supplier: CreateSupplier): Observable<any> {
        return this.http.post(`${this.apiUrl}CreateSupplier`, supplier)
    }

    updateSupplier(id: number, supplier: UpdateSupplier): Observable<void> {
        return this.http.put<void>(`${this.apiUrl}UpdateSupplier/${id}`, supplier);
    }
}
