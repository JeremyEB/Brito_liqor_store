import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { ClientService } from './cliente.service';
import { EmployeesService } from './employees.service';
import { SupplierService } from './supplier.service';
import { InventoryServices } from './inventory.service';
import { environment } from '../../../environments/environment';

describe('Update services contract', () => {
  let http: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [provideHttpClient(), provideHttpClientTesting()],
    });
    http = TestBed.inject(HttpTestingController);
  });

  afterEach(() => http.verify());

  it('updates a client using the id in the URL', () => {
    const service = TestBed.inject(ClientService);
    const body = { name: 'Juan', last_Name: 'Pérez', phone: '8095551234', address: '', cedula: '', is_Inactive: false };

    service.updateClient(15, body).subscribe();

    const request = http.expectOne(`${environment.apiUrl}Liqor/UpdateClient/15`);
    expect(request.request.method).toBe('PUT');
    expect(request.request.body).toEqual(body);
    request.flush(null, { status: 204, statusText: 'No Content' });
  });

  it('updates an employee using the integration DTO', () => {
    const service = TestBed.inject(EmployeesService);
    const body = { name: 'María', last_Name: 'Gómez', phone: '8095558899', address: '', cedula: '', rol_Id: 2, is_Inactive: false };

    service.updateEmployee(8, body).subscribe();

    const request = http.expectOne(`${environment.apiUrl}Liqor/UpdateEmployee/8`);
    expect(request.request.method).toBe('PUT');
    expect(request.request.body).toEqual(body);
    request.flush(null, { status: 204, statusText: 'No Content' });
  });

  it('maps and updates a supplier', () => {
    const service = TestBed.inject(SupplierService);
    const body = { supplier_Name: 'Distribuidora', address: '', phone: '', rnc: '', is_Inactive: false };

    service.updateSupplier(4, body).subscribe();

    const request = http.expectOne(`${environment.apiUrl}Liqor/UpdateSupplier/4`);
    expect(request.request.method).toBe('PUT');
    expect(request.request.body).toEqual(body);
    request.flush(null, { status: 204, statusText: 'No Content' });
  });

  it('updates a complete product without sending its id in the body', () => {
    const service = TestBed.inject(InventoryServices);
    const body = {
      productName: 'Ron Reserva', coste: 450, price: 650, profit_Margins: 200,
      amount: 25, expired_Date: null, description: '750 ml', categoria_Id: 2,
      is_Inactive: false,
    };

    service.updateProduct(10, body).subscribe();

    const request = http.expectOne(`${environment.apiUrl}Liqor/UpdateProduct/10`);
    expect(request.request.method).toBe('PUT');
    expect(request.request.body).toEqual(body);
    expect(request.request.body.id).toBeUndefined();
    request.flush(null, { status: 204, statusText: 'No Content' });
  });
});
