import { Component, HostListener, OnInit } from '@angular/core';
import { InvoiceService } from '../../core/services/invoice.service';
import { ToastrService } from 'ngx-toastr';
import { CommonModule } from '@angular/common';
import { Invoice, InvoiceDetails } from '../../core/models/invoice.model';
import { LucideAngularModule, Eye, ReceiptText, X } from 'lucide-angular';
import { Router } from '@angular/router';
import { finalize } from 'rxjs';
import { getApiErrorMessage } from '../../core/utils/api-error.util';
import { FormsModule } from '@angular/forms';
import {
  compareTableValues,
  matchesStatus,
  normalizeTableText,
  SortDirection,
  StatusFilter,
} from '../../core/utils/table-filter.util';

type InvoiceSortKey =
  | 'factura_Id'
  | 'cliente'
  | 'empleado'
  | 'subtotal'
  | 'descuento'
  | 'total_Factura'
  | 'fecha_Creacion'
  | 'status';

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
  allInvoices: Invoice[] = [];
  errorMessage = '';
  searchTerm = '';
  statusFilter: StatusFilter = 'all';
  sortKey: InvoiceSortKey = 'fecha_Creacion';
  sortDirection: SortDirection = 'desc';
  pageNumber = 1;
  pageSize = 10;
  totalCount = 0;
  totalPages = 0;
  details: InvoiceDetails[] = [];
  isDetailModalOpen = false;
  detailLoading = false;
  detailError = '';
  selectedInvoice: Invoice | null = null;
  icons = {
    eye: Eye,
    receipt: ReceiptText,
    close: X,
  };

  constructor(private invoiceServices: InvoiceService,
    private toastr: ToastrService,
    private router: Router
  ) {}

  ngOnInit(): void {
    this.loadInvoice();
  }

  loadInvoice(): void {
    this.loading = true;
    this.errorMessage = '';
    this.invoiceServices.getAll().subscribe({
      next:(data) => {
        this.allInvoices = data;
        this.applyFilters(false);
        this.loading = false;
      },
      error:(error) => {
        console.error(error);
        this.errorMessage = 'Error cargando facturas';
        this.loading = false;
      }
    })
  }

  applyFilters(resetPage = true): void {
    if (resetPage) this.pageNumber = 1;
    const search = normalizeTableText(this.searchTerm);
    const filtered = this.allInvoices.filter((invoice) =>
      matchesStatus(this.isInvoiceInactive(invoice), this.statusFilter) &&
      (!search || [invoice.factura_Id, invoice.cliente, invoice.empleado]
        .some((value) => normalizeTableText(value).includes(search))),
    );

    filtered.sort((first, second) => {
      if (this.sortKey === 'fecha_Creacion') {
        const firstTime = new Date(first.fecha_Creacion).getTime();
        const secondTime = new Date(second.fecha_Creacion).getTime();
        return this.sortDirection === 'asc' ? firstTime - secondTime : secondTime - firstTime;
      }

      const firstValue = this.sortKey === 'status'
        ? (this.isInvoiceInactive(first) ? 'Inactivo' : 'Activo')
        : first[this.sortKey];
      const secondValue = this.sortKey === 'status'
        ? (this.isInvoiceInactive(second) ? 'Inactivo' : 'Activo')
        : second[this.sortKey];
      return compareTableValues(firstValue, secondValue, this.sortDirection);
    });

    this.totalCount = filtered.length;
    this.totalPages = Math.ceil(this.totalCount / this.pageSize);
    this.pageNumber = this.totalPages ? Math.min(this.pageNumber, this.totalPages) : 1;
    const start = (this.pageNumber - 1) * this.pageSize;
    this.invoices = filtered.slice(start, start + this.pageSize);
  }

  sortBy(key: InvoiceSortKey): void {
    if (this.sortKey === key) {
      this.sortDirection = this.sortDirection === 'asc' ? 'desc' : 'asc';
    } else {
      this.sortKey = key;
      this.sortDirection = key === 'fecha_Creacion' || key === 'factura_Id' ? 'desc' : 'asc';
    }
    this.applyFilters();
  }

  sortIndicator(key: InvoiceSortKey): string {
    return this.sortKey !== key ? '↕' : this.sortDirection === 'asc' ? '↑' : '↓';
  }

  ariaSort(key: InvoiceSortKey): 'ascending' | 'descending' | 'none' {
    return this.sortKey !== key ? 'none' : this.sortDirection === 'asc' ? 'ascending' : 'descending';
  }

  clearFilters(): void {
    this.searchTerm = '';
    this.statusFilter = 'all';
    this.applyFilters();
  }

  previousPage(): void {
    if (this.pageNumber <= 1) return;
    this.pageNumber--;
    this.applyFilters(false);
  }

  nextPage(): void {
    if (this.pageNumber >= this.totalPages) return;
    this.pageNumber++;
    this.applyFilters(false);
  }

  changePageSize(): void {
    this.pageNumber = 1;
    this.applyFilters(false);
  }

  isInvoiceInactive(invoice: Invoice): boolean {
    return Boolean(invoice.is_Inactive ?? invoice.isInactive ?? false);
  }

  viewInvoiceDetails(invoice: Invoice): void {
    this.selectedInvoice = invoice;
    this.details = [];
    this.detailError = '';
    this.detailLoading = true;
    this.isDetailModalOpen = true;

    this.invoiceServices.getInvoiceDetails(invoice.factura_Id)
      .pipe(finalize(() => (this.detailLoading = false)))
      .subscribe({
      next: (data) => {
        this.details = data;
      },
      error: (error) => {
        this.detailError = getApiErrorMessage(error);
        this.toastr.error(this.detailError, 'Error');
      }
    });
  }

  closeDetailModal(): void {
    this.isDetailModalOpen = false;
    this.selectedInvoice = null;
    this.details = [];
    this.detailError = '';
  }

  @HostListener('document:keydown.escape')
  closeDetailOnEscape(): void {
    if (this.isDetailModalOpen) this.closeDetailModal();
  }

  goToCreateInvoice() {
    this.router.navigate(['/crear/factura']);
  }
}
