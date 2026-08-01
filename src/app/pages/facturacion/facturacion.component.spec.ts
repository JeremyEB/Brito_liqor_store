import { ComponentFixture, TestBed } from '@angular/core/testing';

import { FacturacionComponent } from './facturacion.component';
import { testProviders } from '../../testing/test-providers';

describe('FacturacionComponent', () => {
  let component: FacturacionComponent;
  let fixture: ComponentFixture<FacturacionComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [FacturacionComponent],
      providers: testProviders,
    })
    .compileComponents();
    
    fixture = TestBed.createComponent(FacturacionComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('filters invoices by client without distinguishing accents or uppercase', () => {
    component.allInvoices = [
      { factura_Id: 1, cliente: 'José Pérez', empleado: 'Ana', subtotal: 100, descuento: 0, total_Factura: 100, fecha_Creacion: '2026-07-01' },
      { factura_Id: 2, cliente: 'Carlos Brito', empleado: 'Luis', subtotal: 200, descuento: 0, total_Factura: 200, fecha_Creacion: '2026-07-02' },
    ];
    component.searchTerm = 'JOSE';

    component.applyFilters();

    expect(component.invoices.map((invoice) => invoice.factura_Id)).toEqual([1]);
    expect(component.totalCount).toBe(1);
  });

  it('sorts invoice totals numerically in both directions', () => {
    component.allInvoices = [
      { factura_Id: 1, cliente: 'A', empleado: 'A', subtotal: 90, descuento: 0, total_Factura: 90, fecha_Creacion: '2026-07-01' },
      { factura_Id: 2, cliente: 'B', empleado: 'B', subtotal: 1000, descuento: 0, total_Factura: 1000, fecha_Creacion: '2026-07-02' },
    ];

    component.sortBy('total_Factura');
    expect(component.invoices.map((invoice) => invoice.total_Factura)).toEqual([90, 1000]);

    component.sortBy('total_Factura');
    expect(component.invoices.map((invoice) => invoice.total_Factura)).toEqual([1000, 90]);
  });

  it('supports either backend inactive property name', () => {
    component.allInvoices = [
      { factura_Id: 1, cliente: 'A', empleado: 'A', subtotal: 100, descuento: 0, total_Factura: 100, fecha_Creacion: '2026-07-01', is_Inactive: true },
      { factura_Id: 2, cliente: 'B', empleado: 'B', subtotal: 100, descuento: 0, total_Factura: 100, fecha_Creacion: '2026-07-02', isInactive: false },
    ];
    component.statusFilter = 'inactive';

    component.applyFilters();

    expect(component.invoices.map((invoice) => invoice.factura_Id)).toEqual([1]);
  });
});
