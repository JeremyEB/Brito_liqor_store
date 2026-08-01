import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';
import { CreateProduct, Products, UpdateProduct } from '../models/product.model';
import { Category } from '../models/category.model';
import { PaginatedResult } from './PaginatedResult';

@Injectable({
    providedIn: 'root'
})

export class InventoryServices {
    private readonly apiUrl = `${environment.apiUrl}Liqor/`;

    constructor(private http: HttpClient) {}

    getAll(): Observable<Products[]> {
        return this.http.get<Products[]>(`${this.apiUrl}GetInventory`);
    }

    getPaginated(pageNumber: number = 1, pageSize: number = 10): Observable<PaginatedResult<Products>> {
            return this.http.get<PaginatedResult<Products>>(`${this.apiUrl}GetProductsPaginated?pageNumber=${pageNumber}&pageSize=${pageSize}`);
        }

    getAllCategory(): Observable<Category[]> {
        return this.http.get<Category[]>(`${this.apiUrl}GetCategory`);
    }
    
    createProduct(product: CreateProduct): Observable<any> {
        return this.http.post(`${this.apiUrl}CreateProduct`, product);
    }

    updateProduct(id: number, product: UpdateProduct): Observable<void> {
        return this.http.put<void>(`${this.apiUrl}UpdateProduct/${id}`, product);
    }
}
