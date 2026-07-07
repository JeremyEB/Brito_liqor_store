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
import { InvoiceItem } from '../../core/models/invoice.model';
import { ClientService } from '../../core/services/cliente.service';
import { EmployeesService } from '../../core/services/employees.service';
import { ProductService } from '../../core/services/product.service';
import { InvoiceService } from '../../core/services/invoice.service';


@Component({
  selector: 'app-create-facturacion',
  standalone: true,
  imports: [CommonModule, FormsModule, LucideAngularModule],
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
  clientId: number | null = null;
  employeeId: number | null = null;
  selectedProductId: number | null = null;
  selectedQuantity = 1;
  discount = 0;
  loading = false;

  constructor(private clientServices: ClientService,     
    private router: Router,
    private toastr: ToastrService,
    private employeesService: EmployeesService,
    private productServices: ProductService,
    private invoiceServices: InvoiceService
  ) {}

  ngOnInit(): void {
    this.loadClient();
    this.loadEmployees();
    this.loadProducts();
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

  total = computed(() => { const discountValue = Number(this.discount) || 0; 
    return Math.max(this.subtotal() - discountValue, 0);
  });

  goBack() {
    this.router.navigate(['/facturacion']);
  }

  addSelectedProduct() {
    if (!this.selectedProductId) {
      this.toastr.warning('Debe seleccionar un producto.');
      return;
    }

    if (this.selectedQuantity <= 0) {
      this.toastr.warning('La cantidad debe ser mayor a cero.');
      return;
    }

    const product = this.products.find(
      (p) => p.id === Number(this.selectedProductId),
    );

    if (!product) {
      this.toastr.error('Producto no encontrado.');
      return;
    }

    if (this.selectedQuantity > product.amount) {
      this.toastr.warning('La cantidad supera el inventario disponible.');
      return;
    }

    const currentItems = this.items();
    const existingItem = currentItems.find((i) => i.productId === product.id);

    if (existingItem) {
      const newQuantity = existingItem.quantity + this.selectedQuantity;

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
          quantity: this.selectedQuantity,
          unitPrice: product.price,
          lineTotal: this.selectedQuantity * product.price,
        },
      ]);
    }

    this.selectedProductId = null;
    this.selectedQuantity = 1;
  }

  updateLineTotal(item: InvoiceItem) {
    if (item.quantity <= 0) {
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
    this.discount = 0;
    this.items.set([]);
  }

  saveInvoice() {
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

    if(this.discount == null) {
      this.discount = 0
    }

    const request = {
      cliente_Id: this.clientId,
      empleado_Id: this.employeeId,
      subtotal: this.subtotal(),
      descuento: this.discount,
      total_Factura: this.total(),
      detalles: this.items().map((item) => ({
        producto_Id: item.productId,
        cantidad: item.quantity,
        precio_Unitario: item.unitPrice,
        total_Linea: item.lineTotal,
      })),
    };

    console.log('Factura a enviar:', request);
    this.invoiceServices.createInvoice(request).subscribe({
      next: ()=> {
        this.toastr.success('Factura creada correctamente.');
        this.router.navigate(['/facturacion']);
      },
      error: (error) => {
      console.error(error);
      this.toastr.error('Error al crear la factura.');
    }
    })
  }
}
