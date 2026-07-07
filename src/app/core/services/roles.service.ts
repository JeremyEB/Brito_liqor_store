import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';
import { Roles } from '../models/roles.models';

@Injectable({
    providedIn: 'root'
})

export class rolesServices {
    private readonly apiUrl = `${environment.apiUrl}Liqor/`;

    constructor(private http: HttpClient) {}

    getAll(): Observable<Roles[]> {
        return this.http.get<Roles[]>(`${this.apiUrl}GetAllRolesData`);
    }

}