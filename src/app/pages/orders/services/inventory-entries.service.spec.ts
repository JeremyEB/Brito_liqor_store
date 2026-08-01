import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { environment } from '../../../../environments/environment';
import { CreateInventoryEntryRequest } from '../models/inventory-entry.model';
import { InventoryEntriesService } from './inventory-entries.service';

describe('InventoryEntriesService', () => {
  let service: InventoryEntriesService;
  let http: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [InventoryEntriesService, provideHttpClient(), provideHttpClientTesting()],
    });
    service = TestBed.inject(InventoryEntriesService);
    http = TestBed.inject(HttpTestingController);
  });

  afterEach(() => http.verify());

  it('lists inventory entries with pagination capped at 100', () => {
    service.getPaginated(2, 150).subscribe();

    const request = http.expectOne((candidate) =>
      candidate.url === `${environment.apiUrl}Liqor/GetInventoryEntriesPaginated` &&
      candidate.params.get('pageNumber') === '2' &&
      candidate.params.get('pageSize') === '100',
    );
    expect(request.request.method).toBe('GET');
    request.flush({ items: [], totalCount: 0, pageNumber: 2, pageSize: 100, totalPages: 0 });
  });

  it('gets the complete entry by URL id', () => {
    service.getById(15).subscribe();

    const request = http.expectOne(`${environment.apiUrl}Liqor/GetInventoryEntryById/15`);
    expect(request.request.method).toBe('GET');
    request.flush({ details: [] });
  });

  it('creates an entry without client-calculated fields', () => {
    const body: CreateInventoryEntryRequest = {
      supplierId: 3,
      employeeId: 2,
      supplierInvoiceNumber: 'FAC-2026-00125',
      observation: 'Reposición semanal',
      details: [{
        productId: 5,
        quantity: 12,
        unitCost: 325.5,
        profitMargin: 30,
        finalPrice: 423.15,
      }],
    };

    service.create(body).subscribe();

    const request = http.expectOne(`${environment.apiUrl}Liqor/CreateInventoryEntry`);
    expect(request.request.method).toBe('POST');
    expect(request.request.body).toEqual(body);
    expect(request.request.body.totalPurchase).toBeUndefined();
    expect(request.request.body.details[0].lineTotal).toBeUndefined();
    expect(request.request.body.details[0].productName).toBeUndefined();
    request.flush({ message: 'Entrada creada.', entryId: 15 }, { status: 201, statusText: 'Created' });
  });
});
