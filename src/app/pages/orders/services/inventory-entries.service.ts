import { HttpClient, HttpParams } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { EMPTY, expand, map, Observable, reduce } from 'rxjs';
import { environment } from '../../../../environments/environment';
import { PaginatedResult } from '../../../core/services/PaginatedResult';
import {
  CreateInventoryEntryRequest,
  CreateInventoryEntryResponse,
  InventoryEntryDetail,
  InventoryEntryListItem,
} from '../models/inventory-entry.model';

@Injectable({ providedIn: 'root' })
export class InventoryEntriesService {
  private readonly apiUrl = `${environment.apiUrl}Liqor/`;

  constructor(private readonly http: HttpClient) {}

  getPaginated(pageNumber = 1, pageSize = 10): Observable<PaginatedResult<InventoryEntryListItem>> {
    const params = new HttpParams()
      .set('pageNumber', pageNumber)
      .set('pageSize', Math.min(pageSize, 100));

    return this.http.get<PaginatedResult<InventoryEntryListItem>>(
      `${this.apiUrl}GetInventoryEntriesPaginated`,
      { params },
    );
  }

  getAll(): Observable<InventoryEntryListItem[]> {
    return this.getPaginated(1, 100).pipe(
      expand((page) =>
        page.pageNumber < page.totalPages
          ? this.getPaginated(page.pageNumber + 1, 100)
          : EMPTY,
      ),
      map((page) => page.items),
      reduce((entries, pageEntries) => entries.concat(pageEntries), [] as InventoryEntryListItem[]),
    );
  }

  getById(id: number): Observable<InventoryEntryDetail> {
    return this.http.get<InventoryEntryDetail>(`${this.apiUrl}GetInventoryEntryById/${id}`);
  }

  create(request: CreateInventoryEntryRequest): Observable<CreateInventoryEntryResponse> {
    return this.http.post<CreateInventoryEntryResponse>(
      `${this.apiUrl}CreateInventoryEntry`,
      request,
    );
  }
}
