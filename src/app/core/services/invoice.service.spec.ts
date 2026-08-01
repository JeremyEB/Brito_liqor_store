import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { environment } from '../../../environments/environment';
import { InvoiceService } from './invoice.service';

describe('InvoiceService payment contract', () => {
  let service: InvoiceService;
  let http: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [InvoiceService, provideHttpClient(), provideHttpClientTesting()],
    });
    service = TestBed.inject(InvoiceService);
    http = TestBed.inject(HttpTestingController);
  });

  afterEach(() => http.verify());

  it('loads payment methods from the backend', () => {
    service.getPaymentMethods().subscribe();

    const request = http.expectOne(`${environment.apiUrl}Liqor/GetPaymentMethods`);
    expect(request.request.method).toBe('GET');
    request.flush([]);
  });
});
