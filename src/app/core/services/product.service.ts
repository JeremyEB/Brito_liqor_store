import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';
import { Product } from '../../core/models/product.model';

@Injectable({
    providedIn: 'root'
})

export class ProductService {
    private readonly apiUrl = `${environment.apiUrl}Liqor/`;

    constructor(private http: HttpClient) {}

    getAll(): Observable<Product[]> {
        return this.http.get<Product[]>(`${this.apiUrl}GetProducts`);
    }
}