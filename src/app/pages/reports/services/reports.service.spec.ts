import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { environment } from '../../../../environments/environment';
import { ReportsService } from './reports.service';

describe('ReportsService', () => {
  let service: ReportsService;
  let http: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [ReportsService, provideHttpClient(), provideHttpClientTesting()],
    });
    service = TestBed.inject(ReportsService);
    http = TestBed.inject(HttpTestingController);
  });

  afterEach(() => http.verify());

  it('requests the sales report using the selected date range', () => {
    service.getSalesReport('2026-07-01', '2026-07-15').subscribe();

    const request = http.expectOne((candidate) =>
      candidate.url === `${environment.apiUrl}Liqor/GetSalesReport` &&
      candidate.params.get('fechaDesde') === '2026-07-01' &&
      candidate.params.get('fechaHasta') === '2026-07-15',
    );

    expect(request.request.method).toBe('GET');
    request.flush({
      fechaDesde: '2026-07-01', fechaHasta: '2026-07-15', totalFacturas: 0,
      productosVendidos: 0, ventasBrutas: 0, descuentos: 0, ventasNetas: 0,
      costoTotal: 0, gananciaEstimada: 0, ticketPromedio: 0,
      ventasPorDia: [], productosMasVendidos: [],
    });
  });
});
