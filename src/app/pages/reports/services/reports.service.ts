import { HttpClient, HttpParams } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { environment } from '../../../../environments/environment';
import { SalesReport } from '../models/sales-report.model';

@Injectable({ providedIn: 'root' })
export class ReportsService {
  private readonly apiUrl = `${environment.apiUrl}Liqor/`;

  constructor(private readonly http: HttpClient) {}

  getSalesReport(fechaDesde: string, fechaHasta: string): Observable<SalesReport> {
    const params = new HttpParams()
      .set('fechaDesde', fechaDesde)
      .set('fechaHasta', fechaHasta);

    return this.http.get<SalesReport>(`${this.apiUrl}GetSalesReport`, { params });
  }
}
