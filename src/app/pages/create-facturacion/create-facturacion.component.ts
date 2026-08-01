import { CommonModule } from '@angular/common';
import { Component, computed, signal, OnInit } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import {
  LucideAngularModule,
  ArrowLeft,
  Save,
  Trash2,
  Plus,
  ReceiptText,
} from 'lucide-angular';
import { ToastrService } from 'ngx-toastr';
import { Client } from '../../core/models/clients.model';
import { Employee } from '../../core/models/employees.model';
import { Product } from '../../core/models/product.model';
import { CreateInvoicePayment, InvoiceItem, PaymentMethod } from '../../core/models/invoice.model';
import { CreateInvoice } from '../../core/models/invoice.model';
import { ClientService } from '../../core/services/cliente.service';
import { EmployeesService } from '../../core/services/employees.service';
import { ProductService } from '../../core/services/product.service';
import { InvoiceService } from '../../core/services/invoice.service';
import { forkJoin, finalize } from 'rxjs';
import { getApiErrorMessage } from '../../core/utils/api-error.util';
import {
  SearchableSelectComponent,
  SearchableSelectOption,
} from '../../shared/searchable-select/searchable-select.component';


@Component({
  selector: 'app-create-facturacion',
  standalone: true,
  imports: [CommonModule, FormsModule, LucideAngularModule, SearchableSelectComponent],
  templateUrl: './create-facturacion.component.html',
  styleUrl: './create-facturacion.component.scss',
})

export class CreateFacturacionComponent implements OnInit {
  icons = {
    arrowLeft: ArrowLeft,
    save: Save,
    trash: Trash2,
    plus: Plus,
    receipt: ReceiptText,
  };
  clients: Client[] = []
  employees: Employee[] = []
  products: Product[] = []
  clientOptions: SearchableSelectOption[] = [];
  employeeOptions: SearchableSelectOption[] = [];
  productOptions: SearchableSelectOption[] = [];
  paymentMethods: PaymentMethod[] = [];
  clientId: number | null = null;
  employeeId: number | null = null;
  selectedProductId: number | null = null;
  selectedQuantity = 1;
  readonly discountOptions = [0, 5, 8, 10, 15];
  discountPercent = 0;
  paymentMode: 'cash' | 'card' | 'mixed' = 'cash';
  cashReceived = 0;
  mixedCashAmount = 0;
  cardReference = '';
  cardLastDigits = '';
  loading = false;
  saving = false;
  loadError = '';

  constructor(private clientServices: ClientService,     
    private router: Router,
    private toastr: ToastrService,
    private employeesService: EmployeesService,
    private productServices: ProductService,
    private invoiceServices: InvoiceService
  ) {}

  ngOnInit(): void {
    this.loadFormData();
  }

  loadFormData(): void {
    this.loading = true;
    this.loadError = '';

    forkJoin({
      clients: this.clientServices.getAll(),
      products: this.productServices.getAll(),
      paymentMethods: this.invoiceServices.getPaymentMethods(),
      employees: this.employeesService.getAllData(),
    })
      .pipe(finalize(() => (this.loading = false)))
      .subscribe({
        next: ({ clients, employees, products, paymentMethods }) => {
          this.clients = clients;
          this.employees = employees;
          this.products = products;
          this.clientOptions = clients
            .map((client) => ({
              id: client.id,
              label: `${client.name} ${client.last_Name}`.trim(),
            }))
            .sort((first, second) => first.label.localeCompare(second.label, 'es', { sensitivity: 'base' }));
          this.employeeOptions = employees
            .map((employee) => ({
              id: employee.id,
              label: `${employee.name} ${employee.last_Name}`.trim(),
            }))
            .sort((first, second) => first.label.localeCompare(second.label, 'es', { sensitivity: 'base' }));
          this.productOptions = products
            .map((product) => ({
              id: product.id,
              label: product.name_Product,
              description: `${this.formatCurrency(product.price)} · Stock: ${product.amount}`,
              disabled: product.amount <= 0,
            }))
            .sort((first, second) => first.label.localeCompare(second.label, 'es', { sensitivity: 'base' }));
          this.paymentMethods = paymentMethods.filter((method) => !method.inactivo);
          if (!this.cashMethod || !this.cardMethod) {
            this.loadError = 'No están configurados los métodos Efectivo y Tarjeta.';
          }
        },
        error: (error) => {
          console.error(error);
          this.loadError = 'No fue posible cargar los datos de la factura.';
          this.toastr.error(this.loadError);
        },
      });
  }

  loadClient(): void {
    this.loading = true;
    this.clientServices.getAll().subscribe({
      next:(data) => {
        this.clients = data;
      },
      error:(error) => {
        console.error(error);
      }
    })
  }

  loadEmployees(): void {
    this.loading = true;
    this.employeesService.getAll().subscribe({
      next:(data) => {
        this.employees = data;
      },
      error:(error) => {
        console.error(error);
      }
    })
  }

  loadProducts(): void {
    this.loading = true;
    this.productServices.getAll().subscribe({
      next:(data) => {
        this.products = data;
      },
      error:(error) => {
        console.error(error);
      }
    })
  }

  items = signal<InvoiceItem[]>([]);

  subtotal = computed(() =>
    this.items().reduce((total, item) => total + item.lineTotal, 0),
  );

  total(): number {
    return Math.max(this.subtotal() - this.discountAmount(), 0);
  }

  discountAmount(): number {
    const percentage = Number(this.discountPercent) || 0;
    return this.roundCurrency(this.subtotal() * percentage / 100);
  }

  private roundCurrency(value: number): number {
    return Math.round((value + Number.EPSILON) * 100) / 100;
  }

  private formatCurrency(value: number): string {
    return new Intl.NumberFormat('es-DO', {
      style: 'currency',
      currency: 'DOP',
      minimumFractionDigits: 2,
    }).format(value);
  }

  get cashMethod(): PaymentMethod | undefined {
    return this.findPaymentMethod('efectivo');
  }

  get cardMethod(): PaymentMethod | undefined {
    return this.findPaymentMethod('tarjeta');
  }

  mixedCardAmount(): number {
    const cashAmount = this.roundCurrency(Number(this.mixedCashAmount || 0));
    return this.roundCurrency(Math.max(this.total() - cashAmount, 0));
  }

  cashChange(): number {
    const received = this.roundCurrency(Number(this.cashReceived || 0));
    return this.roundCurrency(Math.max(received - this.total(), 0));
  }

  cashShortfall(): number {
    const received = this.roundCurrency(Number(this.cashReceived || 0));
    return this.roundCurrency(Math.max(this.total() - received, 0));
  }

  onPaymentModeChange(): void {
    this.cashReceived = 0;
    this.mixedCashAmount = 0;
    this.cardReference = '';
    this.cardLastDigits = '';
  }

  private findPaymentMethod(name: string): PaymentMethod | undefined {
    return this.paymentMethods.find(
      (method) => method.nombre_Metodo.trim().toLocaleLowerCase() === name,
    );
  }

  goBack() {
    this.router.navigate(['/facturacion']);
  }

  addSelectedProduct() {
    if (!this.selectedProductId) {
      this.toastr.warning('Debe seleccionar un producto.');
      return;
    }

    const quantity = Number(this.selectedQuantity);
    if (!Number.isInteger(quantity) || quantity <= 0) {
      this.toastr.warning('La cantidad debe ser un número entero mayor a cero.');
      return;
    }

    const product = this.products.find(
      (p) => p.id === Number(this.selectedProductId),
    );

    if (!product) {
      this.toastr.error('Producto no encontrado.');
      return;
    }

    if (quantity > product.amount) {
      this.toastr.warning('La cantidad supera el inventario disponible.');
      return;
    }

    const currentItems = this.items();
    const existingItem = currentItems.find((i) => i.productId === product.id);

    if (existingItem) {
      const newQuantity = existingItem.quantity + quantity;

      if (newQuantity > product.amount) {
        this.toastr.warning(
          'La cantidad total supera el inventario disponible.',
        );
        return;
      }

      this.items.set(
        currentItems.map((item) =>
          item.productId === product.id
            ? {
                ...item,
                quantity: newQuantity,
                lineTotal: newQuantity * item.unitPrice,
              }
            : item,
        ),
      );
    } else {
      this.items.set([
        ...currentItems,
        {
          productId: product.id,
          productName: product.name_Product,
          quantity,
          unitPrice: product.price,
          lineTotal: quantity * product.price,
        },
      ]);
    }

    this.selectedProductId = null;
    this.selectedQuantity = 1;
  }

  updateLineTotal(item: InvoiceItem) {
    item.quantity = Number(item.quantity);
    if (!Number.isInteger(item.quantity) || item.quantity <= 0) {
      item.quantity = 1;
    }

    const product = this.products.find((p) => p.id === item.productId);

    if (product && item.quantity > product.amount) {
      item.quantity = product.amount;
      this.toastr.warning('Cantidad ajustada al stock disponible.');
    }

    item.lineTotal = item.quantity * item.unitPrice;
    this.items.set([...this.items()]);
  }

  removeItem(productId: number) {
    this.items.set(this.items().filter((item) => item.productId !== productId));
  }

  resetInvoice() {
    this.clientId = null;
    this.employeeId = null;
    this.selectedProductId = null;
    this.selectedQuantity = 1;
    this.discountPercent = 0;
    this.paymentMode = 'cash';
    this.cashReceived = 0;
    this.mixedCashAmount = 0;
    this.cardReference = '';
    this.cardLastDigits = '';
    this.items.set([]);
  }

  saveInvoice() {
    if (this.saving) return;

    if (!this.clientId) {
      this.toastr.warning('Debe seleccionar un cliente.');
      return;
    }

    if (!this.employeeId) {
      this.toastr.warning('Debe seleccionar un empleado.');
      return;
    }

    if (this.items().length === 0) {
      this.toastr.warning('Debe agregar al menos un producto.');
      return;
    }

    const discountPercent = Number(this.discountPercent);
    if (!this.discountOptions.includes(discountPercent)) {
      this.toastr.warning('Seleccione un porcentaje de descuento válido.');
      return;
    }

    const discount = this.discountAmount();
    const payments = this.buildPayments();
    if (!payments) return;

    const request: CreateInvoice = {
      cliente_Id: this.clientId,
      empleado_Id: this.employeeId,
      descuento: discount,
      detalles: this.items().map((item) => ({
        producto_Id: item.productId,
        cantidad: item.quantity,
      })),
      pagos: payments,
    };

    this.saving = true;
    this.invoiceServices.createInvoice(request)
      .pipe(finalize(() => (this.saving = false)))
      .subscribe({
      next: ()=> {
        this.toastr.success('Factura creada correctamente.');
        this.router.navigate(['/facturacion']);
      },
      error: (error) => {
      console.error(error);
      this.toastr.error(getApiErrorMessage(error));
    }
      });
  }

  buildPayments(): CreateInvoicePayment[] | null {
    const cashMethodId = this.cashMethod?.id;
    const cardMethodId = this.cardMethod?.id;
    const invoiceTotal = this.total();

    if (!cashMethodId || !cardMethodId) {
      this.toastr.error('No están disponibles los métodos Efectivo y Tarjeta.');
      return null;
    }
    if (invoiceTotal <= 0) {
      this.toastr.warning('El total debe ser mayor a cero para registrar el pago.');
      return null;
    }

    if (this.paymentMode === 'cash') {
      const received = this.roundCurrency(Number(this.cashReceived));
      if (!Number.isFinite(received) || received < invoiceTotal) {
        this.toastr.warning('El efectivo recibido debe cubrir el total de la factura.');
        return null;
      }
      return [{ metodo_Pago_Id: cashMethodId, monto: invoiceTotal }];
    }

    const reference = this.cardReference.trim();
    const lastDigits = this.cardLastDigits.trim();
    if (!reference || !/^\d{4}$/.test(lastDigits)) {
      this.toastr.warning('El pago con tarjeta requiere referencia y los últimos 4 dígitos.');
      return null;
    }

    const cardPayment = (amount: number): CreateInvoicePayment => ({
      metodo_Pago_Id: cardMethodId,
      monto: amount,
      referencia: reference,
      ultimos_Digitos_Tarjeta: lastDigits,
    });

    if (this.paymentMode === 'card') {
      return [cardPayment(invoiceTotal)];
    }

    const cashAmount = this.roundCurrency(Number(this.mixedCashAmount));
    const cardAmount = this.mixedCardAmount();
    if (
      !Number.isFinite(cashAmount) ||
      !Number.isFinite(cardAmount) ||
      cashAmount <= 0 ||
      cashAmount >= invoiceTotal ||
      cardAmount <= 0
    ) {
      this.toastr.warning('En pago mixto, efectivo y tarjeta deben tener montos mayores a cero.');
      return null;
    }

    return [
      { metodo_Pago_Id: cashMethodId, monto: cashAmount },
      cardPayment(cardAmount),
    ];
  }
}
