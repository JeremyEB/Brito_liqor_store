import { ComponentFixture, TestBed } from '@angular/core/testing';

import { CreateFacturacionComponent } from './create-facturacion.component';
import { testProviders } from '../../testing/test-providers';

describe('CreateFacturacionComponent', () => {
  let component: CreateFacturacionComponent;
  let fixture: ComponentFixture<CreateFacturacionComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [CreateFacturacionComponent],
      providers: testProviders,
    })
    .compileComponents();
    
    fixture = TestBed.createComponent(CreateFacturacionComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should apply a percentage discount to the invoice total', () => {
    component.items.set([
      { productId: 1, productName: 'Ron', quantity: 2, unitPrice: 500, lineTotal: 1000 },
    ]);

    component.discountPercent = 5;

    expect(component.subtotal()).toBe(1000);
    expect(component.discountAmount()).toBe(50);
    expect(component.total()).toBe(950);
  });

  it('should calculate the available discount percentages', () => {
    component.items.set([
      { productId: 1, productName: 'Ron', quantity: 1, unitPrice: 500, lineTotal: 500 },
    ]);
    component.discountPercent = 15;

    expect(component.discountAmount()).toBe(75);
    expect(component.total()).toBe(425);
  });

  it('uses the payment method ids returned by the API for cash', () => {
    component.paymentMethods = [
      { id: 7, nombre_Metodo: 'Efectivo', inactivo: false, fecha_Creacion: '', fecha_Modificacion: null },
      { id: 9, nombre_Metodo: 'Tarjeta', inactivo: false, fecha_Creacion: '', fecha_Modificacion: null },
    ];
    component.items.set([
      { productId: 1, productName: 'Ron', quantity: 1, unitPrice: 1000, lineTotal: 1000 },
    ]);
    component.paymentMode = 'cash';
    component.cashReceived = 1000;

    expect(component.buildPayments()).toEqual([
      { metodo_Pago_Id: 7, monto: 1000 },
    ]);
  });

  it('calculates cash change without sending the received amount as payment', () => {
    component.paymentMethods = [
      { id: 7, nombre_Metodo: 'Efectivo', inactivo: false, fecha_Creacion: '', fecha_Modificacion: null },
      { id: 9, nombre_Metodo: 'Tarjeta', inactivo: false, fecha_Creacion: '', fecha_Modificacion: null },
    ];
    component.items.set([
      { productId: 1, productName: 'Ron', quantity: 1, unitPrice: 4000, lineTotal: 4000 },
    ]);
    component.paymentMode = 'cash';
    component.cashReceived = 5000;

    expect(component.cashChange()).toBe(1000);
    expect(component.cashShortfall()).toBe(0);
    expect(component.buildPayments()).toEqual([{ metodo_Pago_Id: 7, monto: 4000 }]);
  });

  it('builds a card payment with its required metadata', () => {
    component.paymentMethods = [
      { id: 7, nombre_Metodo: 'Efectivo', inactivo: false, fecha_Creacion: '', fecha_Modificacion: null },
      { id: 9, nombre_Metodo: 'Tarjeta', inactivo: false, fecha_Creacion: '', fecha_Modificacion: null },
    ];
    component.items.set([
      { productId: 1, productName: 'Ron', quantity: 1, unitPrice: 950, lineTotal: 950 },
    ]);
    component.paymentMode = 'card';
    component.cardReference = ' AP-123 ';
    component.cardLastDigits = '4567';

    expect(component.buildPayments()).toEqual([
      {
        metodo_Pago_Id: 9,
        monto: 950,
        referencia: 'AP-123',
        ultimos_Digitos_Tarjeta: '4567',
      },
    ]);
  });

  it('splits a mixed payment into cash and the exact card remainder', () => {
    component.paymentMethods = [
      { id: 7, nombre_Metodo: 'Efectivo', inactivo: false, fecha_Creacion: '', fecha_Modificacion: null },
      { id: 9, nombre_Metodo: 'Tarjeta', inactivo: false, fecha_Creacion: '', fecha_Modificacion: null },
    ];
    component.items.set([
      { productId: 1, productName: 'Ron', quantity: 1, unitPrice: 1000, lineTotal: 1000 },
    ]);
    component.paymentMode = 'mixed';
    component.mixedCashAmount = 400;
    component.cardReference = 'AP-456';
    component.cardLastDigits = '9876';

    expect(component.buildPayments()).toEqual([
      { metodo_Pago_Id: 7, monto: 400 },
      {
        metodo_Pago_Id: 9,
        monto: 600,
        referencia: 'AP-456',
        ultimos_Digitos_Tarjeta: '9876',
      },
    ]);
  });

  it('keeps mixed payment totals exact after currency rounding', () => {
    component.paymentMethods = [
      { id: 7, nombre_Metodo: 'Efectivo', inactivo: false, fecha_Creacion: '', fecha_Modificacion: null },
      { id: 9, nombre_Metodo: 'Tarjeta', inactivo: false, fecha_Creacion: '', fecha_Modificacion: null },
    ];
    component.items.set([
      { productId: 1, productName: 'Ron', quantity: 1, unitPrice: 1000, lineTotal: 1000 },
    ]);
    component.paymentMode = 'mixed';
    component.mixedCashAmount = 333.335;
    component.cardReference = 'AP-789';
    component.cardLastDigits = '1234';

    const payments = component.buildPayments()!;
    expect(payments[0].monto).toBe(333.34);
    expect(payments[1].monto).toBe(666.66);
    expect(payments.reduce((sum, payment) => sum + payment.monto, 0)).toBe(1000);
  });
});
