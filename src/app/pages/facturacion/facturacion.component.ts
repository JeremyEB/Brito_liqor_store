import { Component, OnInit } from '@angular/core';
import { InvoiceService } from '../../core/services/invoice.service';
import { ToastrService } from 'ngx-toastr';
import { CommonModule, NgIf, NgClass, NgForOf } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { InventoryServices } from '../../core/services/inventory.service';
import { Invoice, InvoiceDetails } from '../../core/models/invoice.model';
import { LucideAngularModule, Eye } from 'lucide-angular';
import { Router } from '@angular/router';

@Component({
  selector: 'app-facturacion',
  standalone: true,
  imports: [CommonModule, FormsModule, LucideAngularModule],
  templateUrl: './facturacion.component.html',
  styleUrl: './facturacion.component.scss'
})
export class FacturacionComponent {
  invoiceItems: any[] = [];
  selectedProductId = 0;
  selectedClientId: number | null = null;
  selectedEmployeeId = 1;
  discount = 0;
  clientes = [];
  empleados = [];
  productos = [];
  loading = false;
  invoices: Invoice[] = [];
  errorMessage = '';
  details: InvoiceDetails[] = [];
  isDetailModalOpen = false;
  icons = {
    eye: Eye
  };

  constructor(private invoiceServices: InvoiceService,
    private toastr: ToastrService,
    private productsServices: InventoryServices,
    private router: Router
  ) {}

  ngOnInit(): void {
    this.loadInvoice();
  }

  loadInvoice(): void {
    this.loading = true;
    this.invoiceServices.getAll().subscribe({
      next:(data) => {
        this.invoices = data;
        this.loading = false;
      },
      error:(error) => {
        console.error(error);
        this.errorMessage = 'Error cargando facturas';
        this.loading = false;
      }
    })
  }

  viewInvoiceDetails(invoiceId: number): void {
    console.log(invoiceId);
    this.invoiceServices.getInvoiceDetails(invoiceId).subscribe({
      next: (data) => {
        console.log(data);
        this.details = data;
        this.isDetailModalOpen = true;
        // Aquí después abriremos el modal
      },
      error: (error) => {
        console.error(error);
        this.toastr.error('No fue posible obtener el detalle de la factura','Error');
      }
    });
  }

  closeDetailModal(): void {
    this.isDetailModalOpen = false;
  }

  goToCreateInvoice() {
    this.router.navigate(['/crear/factura']);
  }
}